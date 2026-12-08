import { payFromAccount, XLM } from "../src/flow.js";
import { fromHex, load, required } from "../src/state.js";

const { state, ctx } = load();
await payFromAccount(
  ctx,
  required(state.account, "deploy"),
  required(state.secondSignerId, "add-signer"),
  fromHex(state.secondSeed),
  5n * XLM,
);
