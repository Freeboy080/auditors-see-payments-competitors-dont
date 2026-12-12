# How can a company let auditors see its on-chain payments but hide them from competitors?

A company that pays suppliers onchain needs its auditor to see every payment and its competitors to see none. It can get there by keeping payment data out of public view and giving the auditor a defined way in, such as an observer role, selective disclosure or a view key. Canton, ZKsync Prividium and Rayls Enygma each do this differently, and this page compares them.

All onchain data below comes from the Rayls Public Chain testnet and was read on Dec 12, 2026. Enygma Public is a testnet pilot, and its test tokens have no value.

## The options side by side

| | Who sees the payments | How an auditor gets visibility | Source |
|---|---|---|---|
| Canton | Signatories, plus observers declared on a contract. Transactions are split into views, so each party sees only its part. | Add the auditor or regulator as an observer. It sees without being able to act. | Canton docs (no date shown) |
| ZKsync Prividium | Authenticated users, with access set per contract function. Operators have full RPC and explorer access. | Selective Disclosure for auditors and regulators. | ZKsync docs (no date shown) |
| Rayls Enygma Sovereign | Members see who took part in a transfer, not amounts or receivers. The network operator sees every transfer decrypted. | The operator view, or anyone the network's rules allow. The docs say there are no scoped view keys. | Rayls docs, updated 2026-11-25 |
| Rayls Enygma Public (testnet pilot) | The public sees that a shielded payment happened, the relayer and the fee, but not who paid whom or how much. | One auditor per deployment holds a view key and can read every payment, but cannot freeze or move funds. | Rayls docs, updated 2026-11-11 |

## Canton

Canton's privacy model gives each contract signatories and optional observers. The docs say each party sees only the parts of a transaction it is entitled to, and that the synchronizer sees only encrypted messages. For auditing, the page suggests adding the auditor or regulator as an observer, which gives visibility without the ability to act, and it puts it as "Auditor sees everything but cannot act" ([Canton docs](https://docs.canton.network/overview/learn/privacy-model), accessed Dec 12, 2026).

## ZKsync Prividium

Prividium is described as a private, permissioned chain that runs in an institution's own infrastructure or cloud, with each batch anchored to Ethereum. The docs say "Sensitive data stays entirely off the public chain", with only state roots and zero-knowledge proofs posted to Ethereum. Users sign in through Okta SSO or Sign-In With Ethereum, a proxy checks their permissions before any call runs, and auditors and regulators get approved data through Selective Disclosure ([ZKsync docs](https://docs.zksync.io/zk-stack/prividium), accessed Dec 12, 2026).

## Where Rayls fits

Rayls has two Enygma editions, and they are not the same product.

Enygma Sovereign is the institutional edition. It runs inside a Rayls Private Network, where several Rayls Sovereign chains connect through a central Hyperledger Besu chain, and the docs say it is aimed at banks and central banks. Members do not see amounts or receivers, while the network operator sees every transfer decrypted, and it can read but cannot spend ([introduction](https://docs.rayls.com/docs/a-warm-introduction-to-rayls-enygma?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), updated 2026-11-11, and [who sees what](https://docs.rayls.com/docs/enygma-privacy-and-auditing?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), updated 2026-11-25). The docs do not state a launch status for it, and they say it is not available on the Rayls Public Chain.

Enygma Public is a testnet pilot on the Rayls Public Chain. The docs say it is live on testnet with test tokens that have no value. Its model is shielded from the public, not from the auditor: the public cannot see who paid whom or how much, and the auditor can read every payment but cannot freeze or move funds. Each deployment has one auditor, and on the testnet site that auditor is Rayls ([overview](https://docs.rayls.com/docs/enygma-public?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), [who sees what](https://docs.rayls.com/docs/enygma-public-who-sees-what?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), both updated 2026-11-11). View-key scope is as the docs describe it, so check docs.rayls.com for the current version.

## What I checked myself

I used the [Enygma Public testnet app](https://enygma-testnet.rayls.com/?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080) to register an account and shield tokens, then read five transactions on the [testnet explorer](https://testnet-explorer.rayls.com/?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080) to see what a public observer can see. Two transactions are mine. Three belong to other testnet users, found in the shared vault's logs, and I name each owner below.

| Action | Whose | Block, time (UTC) | What a public observer sees | What is not visible |
|---|---|---|---|---|
| Register | mine | 28,134,768, Dec 12 08:40:08 | My address, username, public keys, and an encrypted copy for the auditor | n/a |
| Shield | mine | 28,135,250, Dec 12 08:44:32 | My address, the token, 575.022 RLS going in, a new note commitment | What the note holds |
| Shielded transfer | another user | 28,050,350, Dec 11 19:50:29 | The relayer, one nullifier, two new commitments with encrypted notes, a fee of 82.8 RLS | Sender, recipient and amount |
| Public send | another user | 27,672,454, Dec 9 10:17:15 | Both addresses and the amount, 17 RLS | Nothing; it is a public transfer |
| Unshield | another user | 28,083,617, Dec 12 00:54:04 | The recipient and the amount, 3.1529 USDr, two nullifiers, one change commitment | Which notes were spent |

How I named each transaction: `enygma_selector.js` reads the first four bytes of each call and matches them to function names in the contracts' own verified ABIs. The shielded transfer is a `transferV2` call on the shared vault. The names come from the contracts, and what each call does is my reading of the logs.

The public send also carries a `transferV2` that created one note and paid the fee. My reading is that the fee is paid from shielded RLS, which matches the wallet's own note that every send pays its gas from shielded RLS.

The sender of every transaction is the relayer, not the user. A user's address appears only inside the logs, and for the shielded transfer it does not appear at all.

Transactions: [register](https://testnet-explorer.rayls.com/tx/0xc3c6336636a3b2de715d05cef4a1ba9a615f70d61b9b29e882024c778aee8f52?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), [shield](https://testnet-explorer.rayls.com/tx/0x35979c3dbf792b7b1fb9e0af0e0a2437976607a8224cb66cdd78595ea484a121?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), [shielded transfer](https://testnet-explorer.rayls.com/tx/0xb1bddd10eb636cd4611833494212a6bada188bb805e50b190c6516ad5e86cf4f?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), [public send](https://testnet-explorer.rayls.com/tx/0x4d0536c55a8469ad0ef472a74345f298187d9e7c5710df75d04b1080e9220d27?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080), [unshield](https://testnet-explorer.rayls.com/tx/0x9d18afd5bda48ef60eac7b451b41f58d13f688df0bac2443ebbc57ec97f5c11f?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080).

## What this does not show

I did not test the auditor's view. Rayls is the auditor on the testnet, so that column rests on the docs. I did not make a shielded transfer of my own, so the transfer example is another user's transaction, and I read it from public logs only. This is a testnet with test tokens, and it says nothing about mainnet use or about the other options beyond what their docs state. The explorer and RPC I used belong to Rayls, and I did not check against an independent source.

## Reproduce

You need Node. The scripts read the public testnet explorer API at https://testnet-explorer.rayls.com/api/v2. No keys are used. Run these in the folder, with the hashes from the links above:

    node enygma_tx_view.js <tx hash> <tx hash>
    node vault_logs.js
    node enygma_selector.js <tx hash> <tx hash>

The first prints what the explorer shows for each transaction, the second lists recent events of the shared vault, and the third names the call inside each transaction. The saved outputs are the `*_output.txt` files.

## What I found

On the Rayls testnet, a public observer saw a shielded transfer as a relayer, a nullifier, new commitments with encrypted notes and a fee, and saw no sender, recipient or amount. A public send, a shield and an unshield showed their addresses and amounts, as the docs say. Which of these a company uses decides what its competitors can see, and the auditor's access is a separate design choice in each option above.

## Sources

Accessed Dec 12, 2026.

- [Canton privacy model](https://docs.canton.network/overview/learn/privacy-model)
- [ZKsync Prividium](https://docs.zksync.io/zk-stack/prividium)
- [Rayls docs: Enygma introduction](https://docs.rayls.com/docs/a-warm-introduction-to-rayls-enygma?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
- [Rayls docs: Enygma Sovereign privacy and oversight](https://docs.rayls.com/docs/enygma-privacy-and-auditing?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
- [Rayls docs: Enygma Public](https://docs.rayls.com/docs/enygma-public?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
- [Rayls docs: who sees what](https://docs.rayls.com/docs/enygma-public-who-sees-what?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
- [Rayls Enygma Public testnet app](https://enygma-testnet.rayls.com/?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
- [Rayls testnet explorer](https://testnet-explorer.rayls.com/?utm_source=github&utm_medium=community&utm_campaign=the_rail&utm_content=freeboy080)
