// Bundles the web page and copies the contract Wasm next to it.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("web/dist", { recursive: true });
await build({
  entryPoints: ["web/main.ts"],
  outfile: "web/dist/main.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
});

const wasm = process.env.PQ_ACCOUNT_WASM || "../latticesigner-contract/tests/wasm/pq_account.wasm";
if (existsSync(wasm)) {
  copyFileSync(wasm, "web/dist/pq_account.wasm");
} else {
  console.warn(`warning: ${wasm} not found; the page needs it to deploy`);
}
