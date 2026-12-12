const EXP = 'https://testnet-explorer.rayls.com/api/v2';
const hashes = process.argv.slice(2);
if (!hashes.length) { console.log('usage: node enygma_tx_view.js <txhash> [<txhash> ...]'); process.exit(1); }
const short = v => {
  if (v === null || v === undefined) return 'null';
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  return s.length > 30 ? s.slice(0, 14) + '...' + s.slice(-6) + ' (' + s.length + ' chars)' : s;
};
(async () => {
  let i = 0;
  for (const h of hashes) {
    i++;
    console.log(`[${i}/${hashes.length}] ${h}`);
    const t = await (await fetch(`${EXP}/transactions/${h}`)).json();
    if (!t.hash) { console.log('  not found:', JSON.stringify(t).slice(0, 120)); continue; }
    console.log(`  block ${t.block_number}  time ${t.timestamp}  status ${t.status}`);
    console.log(`  method ${t.method}  value ${t.value}`);
    console.log(`  from ${t.from && t.from.hash}`);
    console.log(`  to   ${t.to && t.to.hash}`);
    console.log(`  fee  ${t.fee && t.fee.value}`);
    const di = t.decoded_input;
    if (di) {
      console.log('  decoded call:', di.method_call.slice(0, 100));
      for (const p of di.parameters) console.log(`    ${p.name} (${p.type}) = ${short(p.value)}`);
    } else {
      console.log('  decoded call: none (explorer could not decode)');
    }
    const l = await (await fetch(`${EXP}/transactions/${h}/logs`)).json();
    const items = l.items || [];
    console.log(`  logs: ${items.length}`);
    for (const x of items) {
      const name = x.decoded ? x.decoded.method_call.split('(')[0] : (x.topics && x.topics[0] ? x.topics[0].slice(0, 12) : 'none');
      console.log(`    ${name} at ${x.address && x.address.hash}`);
      if (x.decoded) for (const p of x.decoded.parameters) console.log(`      ${p.name} = ${short(p.value)}`);
    }
  }
  console.log('done');
})().catch(e => console.log('ERROR', e.message));
