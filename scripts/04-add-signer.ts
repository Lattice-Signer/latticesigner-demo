import { addSecondSigner } from "../src/flow.js";
import { fromHex, load, required, saveState } from "../src/state.js";

const { state, ctx } = load();
state.secondSignerId = await addSecondSigner(
  ctx,
  required(state.account, "deploy"),
  fromHex(state.ownerSeed),
  fromHex(state.secondSeed),
);
saveState(state);
