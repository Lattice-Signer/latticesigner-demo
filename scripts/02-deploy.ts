import { readFileSync } from "node:fs";
import { deployAccount, uploadWasm } from "../src/flow.js";
import { fromHex, load, saveState, toHex } from "../src/state.js";

const path =
  process.env.PQ_ACCOUNT_WASM || "../latticesigner-contract/tests/wasm/pq_account.wasm";
const { state, ctx } = load();
const wasmHash = await uploadWasm(ctx, readFileSync(path));
state.wasmHash = toHex(wasmHash);
state.account = await deployAccount(ctx, wasmHash, fromHex(state.ownerSeed));
saveState(state);
