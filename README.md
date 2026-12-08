# latticesigner-demo

A runnable walk-through of a **post-quantum Stellar smart account** on testnet:
deploy a `pq-account`, fund it, add an ML-DSA signer and pay from the account
using only that signature. Available as command line scripts and as a small web
page.

> Test networks only. Not audited. Keys created here are throwaway.

## Why it matters for Stellar

Protocol 30 added ML-DSA verification for contract accounts. This repository
shows the whole path a wallet has to implement, including the authorization tree
and the resources a post-quantum signature costs.

## Status and current limitations

- Type check, lint, unit tests and the web bundle pass.
- **The end-to-end flow has not been run**, neither from the command line nor in a
  browser. It needs the `pq-account` Wasm, which only `stellar-cli` 30 can build,
  and that was not available on the development machine. No account has been
  deployed and no payment submitted.
- The opt-in `testnet` CI job (run the `ci` workflow manually with `testnet`
  ticked) builds the Wasm with `stellar/stellar-cli@v30.0.1` and runs
  `npm run demo`. It has not been run yet.
- Native XLM only, one account type (`pq-account`).

## Install

Needs Node 22+, and `latticesigner-sdk` and `latticesigner-contract` cloned next
to this directory.

```sh
# 1. contract Wasm (needs stellar-cli 30+, see the contract README)
(cd ../latticesigner-contract && bash scripts/build-wasm.sh)
# 2. SDK
(cd ../latticesigner-sdk && npm ci)
# 3. this repository
npm ci
```

`.npmrc` sets `install-links=true`, so the SDK is copied into `node_modules` and
shares this project's `@stellar/stellar-sdk`. After changing the SDK, rebuild it
and run `npm install` here again.

## Quick start

```sh
npm run demo
```

or step by step:

| Command | What it does |
|---|---|
| `npm run setup` | Creates a fee payer and two ML-DSA seeds, funds the fee payer with Friendbot |
| `npm run deploy` | Uploads the Wasm and deploys the account with an ML-DSA-65 signer (id 0) |
| `npm run fund` | Sends 20 test XLM to the account through the native SAC |
| `npm run add-signer` | Adds an ML-DSA-44 signer, authorized by signer 0 |
| `npm run transfer` | Pays 5 XLM out of the account with the new signer; prints the auth tree and cost |

Progress and the throwaway secrets are kept in `.demo-state.json` (git-ignored).

## Web page

```sh
npm run build:web
npm run serve:web      # http://localhost:4173
```

Press **Run demo**. Keys are generated in the page and never stored. Add
`?network=futurenet` to switch network.

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `NETWORK` | `testnet` | `testnet`, `futurenet` or `local` (mainnet is not supported) |
| `RPC_URL` | network default | Another RPC endpoint |
| `PQ_ACCOUNT_WASM` | `../latticesigner-contract/tests/wasm/pq_account.wasm` | Contract to deploy |
| `PORT` | `4173` | Web server port |

## Compatibility

Stellar protocol 30+, `@stellar/stellar-sdk` 17.5.0, `latticesigner-sdk` 0.1.x,
`pq-account` 0.1.x. Testnet is reset periodically; run `npm run setup` again
afterwards.

## Security

The fee payer is a classic Ed25519 account: only the smart account's own
authorization is post-quantum. See [SECURITY.md](SECURITY.md).

## Contributing and license

[CONTRIBUTING.md](CONTRIBUTING.md), backlog in [docs/wave-issues.md](docs/wave-issues.md).
Apache-2.0.
