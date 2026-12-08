import { fundAccount, XLM } from "../src/flow.js";
import { load, required } from "../src/state.js";

const { state, ctx } = load();
await fundAccount(ctx, required(state.account, "deploy"), 20n * XLM);
