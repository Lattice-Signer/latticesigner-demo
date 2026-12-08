import { fundFeePayer } from "../src/flow.js";
import { load, newState, saveState } from "../src/state.js";

saveState(newState());
await fundFeePayer(load().ctx);
console.log("keys written to .demo-state.json (test network only)");
