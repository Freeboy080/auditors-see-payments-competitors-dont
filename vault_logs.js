const EXP = 'https://testnet-explorer.rayls.com/api/v2';
const VAULT = '0x9C5Ad5e5Ea5b5910E7fD1E1CC7b70ce0e4bF06c2';
(async () => {
  console.log('step 1/2 reading recent logs of the shared vault');
  let items = [], params = null;
  for (let n = 1; n <= 4; n++) {
    const q = new URLSearchParams();
    if (params) for (const [k, v] of Object.entries(params)) if (v !== null && v !== undefined) q.set(k, String(v));
    const j = await (await fetch(`${EXP}/addresses/${VAULT}/logs?${q}`)).json();
    items = items.concat(j.items || []);
    console.log(`  page ${n}: ${items.length} logs`);
    if (!j.next_page_params) break;
    params = j.next_page_params;
  }
  console.log('step 2/2 grouping by transaction');
  const tx = {};
  for (const l of items) {
    const h = l.transaction_hash || l.tx_hash;
    const name = l.decoded ? l.decoded.method_call.split('(')[0] : (l.topics && l.topics[0] ? l.topics[0].slice(0, 10) : 'none');
    (tx[h] = tx[h] || { block: l.block_number, names: [] }).names.push(name);
  }
  for (const [h, v] of Object.entries(tx)) console.log(`  block ${v.block}  ${h}  ${v.names.join(', ')}`);
  console.log('done');
})().catch(e => console.log('ERROR', e.message));
