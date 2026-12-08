# Contributing

1. Pick an issue (see `docs/wave-issues.md`) and ask to be assigned.
2. Keep the change focused; use Conventional Commits.
3. Before opening a pull request:

```sh
(cd ../latticesigner-sdk && npm ci)
npm ci
npm run typecheck && npm run lint && npm test && npm run build:web
```

4. If you touched the flow, also run `npm run demo` against testnet and paste the
   transaction hashes in the pull request.
5. Write `Closes #<issue>` in the description.

Never commit `.demo-state.json` or any key. No mainnet support.
