import { Keypair } from "@stellar/stellar-sdk";
import { generateSeed } from "latticesigner-sdk";
import { networkConfig } from "../src/config.js";
import {
  addSecondSigner,
  createContext,
  deployAccount,
  fundAccount,
  fundFeePayer,
  payFromAccount,
  uploadWasm,
  XLM,
} from "../src/flow.js";

const button = document.querySelector<HTMLButtonElement>("#run")!;
const output = document.querySelector<HTMLPreElement>("#log")!;
const log = (message: string) => {
  output.textContent += `${message}\n`;
};

async function run(): Promise<void> {
  const network = networkConfig({
    NETWORK: new URLSearchParams(location.search).get("network") ?? undefined,
  });
  const ctx = createContext(network, Keypair.random(), log);
  const response = await fetch("./dist/pq_account.wasm");
  if (!response.ok) throw new Error("pq_account.wasm missing: run `npm run build:web`");
  const wasm = new Uint8Array(await response.arrayBuffer());

  const ownerSeed = generateSeed();
  const secondSeed = generateSeed();
  log(`network: ${network.name}`);
  await fundFeePayer(ctx);
  const account = await deployAccount(ctx, await uploadWasm(ctx, wasm), ownerSeed);
  await fundAccount(ctx, account, 20n * XLM);
  const id = await addSecondSigner(ctx, account, ownerSeed, secondSeed);
  await payFromAccount(ctx, account, id, secondSeed, 5n * XLM);
  log("done");
}

button.addEventListener("click", () => {
  button.disabled = true;
  output.textContent = "";
  run()
    .catch((error: unknown) => log(`error: ${error instanceof Error ? error.message : String(error)}`))
    .finally(() => {
      button.disabled = false;
    });
});
