/**
 * Progress of the command line demo, kept in `.demo-state.json`. It holds
 * throwaway test network secrets, is git-ignored, and can be deleted any time.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { Keypair } from "@stellar/stellar-sdk";
import { generateSeed } from "latticesigner-sdk";
import { networkConfig } from "./config.js";
import { createContext, type Context } from "./flow.js";

export interface State {
  network: string;
  feePayerSecret: string;
  ownerSeed: string;
  secondSeed: string;
  wasmHash?: string;
  account?: string;
  secondSignerId?: number;
}

const FILE = new URL("../.demo-state.json", import.meta.url);

export const toHex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");
export const fromHex = (hex: string) => Uint8Array.from(Buffer.from(hex, "hex"));

export function saveState(state: State): void {
  writeFileSync(FILE, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
}

export function newState(): State {
  return {
    network: networkConfig(process.env).name,
    feePayerSecret: Keypair.random().secret(),
    ownerSeed: toHex(generateSeed()),
    secondSeed: toHex(generateSeed()),
  };
}

/** Loads the saved state and a context for the network it was created on. */
export function load(): { state: State; ctx: Context } {
  let state: State;
  try {
    state = JSON.parse(readFileSync(FILE, "utf8")) as State;
  } catch {
    throw new Error("no demo state: run `npm run setup` first");
  }
  const network = networkConfig(process.env);
  if (state.network !== network.name) {
    throw new Error(`state belongs to ${state.network}; set NETWORK or run setup again`);
  }
  const ctx = createContext(network, Keypair.fromSecret(state.feePayerSecret), console.log);
  return { state, ctx };
}

export function required<T>(value: T | undefined, step: string): T {
  if (value === undefined) throw new Error(`run \`npm run ${step}\` first`);
  return value;
}
