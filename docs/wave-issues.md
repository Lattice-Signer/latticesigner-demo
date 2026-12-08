# Starter Wave backlog

Test command unless stated otherwise:
`npm run typecheck && npm run lint && npm test && npm run build:web`

## 1. USDC (or any SAC asset) transfer (Medium, 150)

- **Context:** the demo only moves XLM.
- **Affected files:** src/flow.ts, scripts/05-transfer.ts, README.md
- **Scope:** `src/flow.ts`, `scripts/05-transfer.ts`: an `ASSET=CODE:ISSUER`
  option, with the trustline setup for the recipient.
- **Hints:** `new Asset(code, issuer).contractId(passphrase)`; issue your own
  test asset so no third-party faucet is needed.
- **Done:** a testnet run with a non-native asset, hashes in the pull request.

## 2. Step-by-step web UI (Medium, 150)

- **Context:** the page runs everything behind one button.
- **Affected files:** web/index.html, web/main.ts, src/flow.ts
- **Scope:** `web/`: one button per step, explorer links for each transaction,
  auth tree shown separately from logs.
- **Hints:** keep it framework-free and keys in memory.
- **Done:** each step can be run in order and errors are readable.

## 3. Rotation walk-through (Medium, 150)

- **Context:** wallets need to see how to replace a key.
- **Affected files:** scripts/ (new step), src/flow.ts, package.json
- **Scope:** a script that adds a new signer, removes the old one and shows the
  old key being rejected.
- **Hints:** `removeSignerOperation`; the failure appears in the enforcing
  simulation.
- **Done:** script plus README row.

## 4. OpenZeppelin smart account scenario (High, 200)

- **Context:** show `mldsa-verifier` live.
- **Affected files:** src/flow.ts, scripts/ (new)
- **Scope:** deploy the verifier and an OZ account, pay with an ML-DSA signer.
- **Hints:** depends on the SDK `AuthPayload` helper issue.
- **Done:** testnet run documented.

## 5. Cost comparison report (Trivial, 100)

- **Context:** readers want ML-DSA-44 vs 65 side by side.
- **Affected files:** scripts/ (new), src/describe.ts
- **Scope:** a script that simulates the same transfer with each signer and
  prints a table without submitting.
- **Hints:** `prepareWithPqAuth(...).estimate`.
- **Done:** table output; sample added to the README with the date and network.
