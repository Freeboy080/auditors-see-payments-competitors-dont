const { ethers } = require(process.env.HOME + '/rayls-fee-test/node_modules/ethers');
const EXP = 'https://testnet-explorer.rayls.com/api/v2';
const ADDRS = [
  '0x57029f958917C80Db8cce0ab02d380fE9778B6c3',
  '0xA473291FFb33e2276F364fAE169f03c4406719e9',
  '0x9C5Ad5e5Ea5b5910E7fD1E1CC7b70ce0e4bF06c2',
  '0xEb3AA5e1E20E29c73148909D8582A41A32D68046',
  '0x2F91e71ea5636E96F7b78807BEb3135A82eB690c'
];
const hashes = process.argv.slice(2);
const map = {};
async function load(a, label) {
  const j = await (await fetch(`${EXP}/smart-contracts/${a}`)).json();
  let n = 0;
  for (const f of (j.abi || [])) {
    if (f.type !== 'function') continue;
    const sel = ethers.FunctionFragment.from(f).selector;
    (map[sel] = map[sel] || []).push(`${f.name} @ ${a.slice(0, 8)}`);
    n++;
  }
  console.log(`  ${label} ${a.slice(0, 10)}... ${j.name || 'no name'}: ${n} functions`);
  if (!n) for (const im of (j.implementations || [])) await load(im.address_hash, 'impl of ' + a.slice(0, 8));
}
(async () => {
  console.log('step 1/2 loading function lists of the Enygma contracts');
  for (const a of ADDRS) await load(a, 'abi');
  console.log('step 2/2 naming the call inside each transaction');
  let i = 0;
  for (const h of hashes) {
    i++;
    const t = await (await fetch(`${EXP}/transactions/${h}`)).json();
    console.log(`[${i}/${hashes.length}] block ${t.block_number} ${t.method} ${h.slice(0, 12)}...`);
    const ps = (t.decoded_input && t.decoded_input.parameters) || [];
    for (const p of ps) {
      let v = p.value;
      if (p.name === 'forwarderCall' && typeof v === 'string') {
        const sel = v.slice(0, 10);
        console.log(`  forwarderCall selector ${sel}: ${(map[sel] || ['unknown']).join(' | ')}`);
      }
      if (p.name === 'calls') {
        if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = []; } }
        for (const c of v) {
          const addr = Array.isArray(c) ? c[0] : c.target || c[0];
          const data = Array.isArray(c) ? c[1] : c.data || c[1];
          const sel = String(data).slice(0, 10);
          console.log(`  call to ${String(addr).slice(0, 10)}... selector ${sel}: ${(map[sel] || ['unknown']).join(' | ')}`);
        }
      }
    }
  }
  console.log('done');
})().catch(e => console.log('ERROR', e.message));
