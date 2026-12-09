/** The demo steps, shared by the command line scripts and the web page. */
import {
  Address,
  Asset,
  Keypair,
  Operation,
  rpc,
  scValToNative,
  TimeoutInfinite,
  TransactionBuilder,
  type Transaction,
  type xdr,
} from "@stellar/stellar-sdk";
import {
  addSignerOperation,
  createSigner,
  deployAccountOperation,
  keypairFromSeed,
  prepareWithPqAuth,
  transferOperation,
  type AccountSigner,
} from "latticesigner-sdk";
import type { NetworkConfig } from "./config.js";
import { describeEntry, describeEstimate } from "./describe.js";

export type Log = (message: string) => void;

export interface Context {
  network: NetworkConfig;
  server: rpc.Server;
  feePayer: Keypair;
  log: Log;
}

/** 1 XLM in stroops. */
export const XLM = 10_000_000n;

export function createContext(network: NetworkConfig, feePayer: Keypair, log: Log): Context {
  const server = new rpc.Server(network.rpcUrl, { allowHttp: network.name === "local" });
  return { network, server, feePayer, log };
}

/** Funds the fee payer with Friendbot unless it already exists. */
export async function fundFeePayer(ctx: Context): Promise<void> {
  const address = ctx.feePayer.publicKey();
  try {
    await ctx.server.getAccount(address);
    ctx.log(`fee payer ${address} already funded`);
    return;
  } catch {
    // Account not found: ask Friendbot below.
  }
  const response = await fetch(`${ctx.network.friendbotUrl}?addr=${encodeURIComponent(address)}`);
  if (!response.ok) {
    throw new Error(`friendbot failed with HTTP ${response.status}`);
  }
  ctx.log(`friendbot funded fee payer ${address}`);
}

async function submit(ctx: Context, transaction: Transaction) {
  transaction.sign(ctx.feePayer);
  const sent = await ctx.server.sendTransaction(transaction);
  if (sent.status !== "PENDING") {
    throw new Error(`submission ${sent.status}: ${sent.errorResult?.toXdr("base64") ?? ""}`);
  }
  const result = await ctx.server.pollTransaction(sent.hash, { attempts: 40 });
  if (result.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`transaction ${sent.hash} ${result.status}`);
  }
  ctx.log(`transaction ${sent.hash} succeeded`);
  return result;
}

/** Sends an operation that needs only the fee payer's authorization. */
async function sendAsFeePayer(ctx: Context, operation: xdr.Operation) {
  const source = await ctx.server.getAccount(ctx.feePayer.publicKey());
  const { sequence } = await ctx.server.getLatestLedger();
  // Bounded by ledger number, not by this computer's clock, which may be behind.
  const transaction = new TransactionBuilder(source, {
    fee: "100000",
    networkPassphrase: ctx.network.networkPassphrase,
  })
    .addOperation(operation)
    .setTimeout(TimeoutInfinite)
    .setLedgerbounds(0, sequence + 60)
    .build();
  return submit(ctx, await ctx.server.prepareTransaction(transaction));
}

/** Uploads the pq-account Wasm and returns its hash. */
export async function uploadWasm(ctx: Context, wasm: Uint8Array): Promise<Uint8Array> {
  const result = await sendAsFeePayer(
    ctx,
    Operation.uploadContractWasm({ wasm: wasm as Parameters<typeof Operation.uploadContractWasm>[0]["wasm"] }),
  );
  return Uint8Array.from(scValToNative(result.returnValue!) as Uint8Array);
}

/** Deploys a pq-account whose only signer is the ML-DSA-65 key from `seed`. */
export async function deployAccount(
  ctx: Context,
  wasmHash: Uint8Array,
  seed: Uint8Array,
): Promise<string> {
  const { publicKey } = keypairFromSeed("ml-dsa-65", seed);
  const result = await sendAsFeePayer(
    ctx,
    deployAccountOperation({
      deployer: ctx.feePayer.publicKey(),
      wasmHash,
      level: "ml-dsa-65",
      publicKey,
    }),
  );
  const account = Address.fromScVal(result.returnValue!).toString();
  ctx.log(`pq-account deployed at ${account}`);
  return account;
}

const nativeToken = (ctx: Context) => Asset.native().contractId(ctx.network.networkPassphrase);

/** Moves XLM from the fee payer to the account through the native SAC. */
export async function fundAccount(ctx: Context, account: string, stroops: bigint): Promise<void> {
  await sendAsFeePayer(
    ctx,
    transferOperation(nativeToken(ctx), ctx.feePayer.publicKey(), account, stroops),
  );
  ctx.log(`sent ${stroops} stroops of XLM to the account`);
}

async function sendAsAccount(
  ctx: Context,
  account: string,
  signers: AccountSigner[],
  operation: xdr.Operation,
) {
  const prepared = await prepareWithPqAuth({
    server: ctx.server,
    source: await ctx.server.getAccount(ctx.feePayer.publicKey()),
    operation,
    account,
    signers,
    networkPassphrase: ctx.network.networkPassphrase,
    fee: "100000",
  });
  for (const entry of prepared.authEntries) ctx.log(describeEntry(entry));
  ctx.log(describeEstimate(prepared.estimate));
  await submit(ctx, prepared.transaction);
  return prepared;
}

/** Adds an ML-DSA-44 signer, authorized by the existing signer 0. */
export async function addSecondSigner(
  ctx: Context,
  account: string,
  ownerSeed: Uint8Array,
  newSeed: Uint8Array,
): Promise<number> {
  const owner = createSigner(keypairFromSeed("ml-dsa-65", ownerSeed));
  const { publicKey } = keypairFromSeed("ml-dsa-44", newSeed);
  const prepared = await sendAsAccount(
    ctx,
    account,
    [{ signerId: 0, signer: owner }],
    addSignerOperation(account, "ml-dsa-44", publicKey),
  );
  const id = Number(prepared.returnValue);
  ctx.log(`added ML-DSA-44 signer with id ${id}`);
  return id;
}

/** Pays XLM out of the account using only the post-quantum signature. */
export async function payFromAccount(
  ctx: Context,
  account: string,
  signerId: number,
  seed: Uint8Array,
  stroops: bigint,
): Promise<void> {
  const signer = createSigner(keypairFromSeed("ml-dsa-44", seed));
  await sendAsAccount(
    ctx,
    account,
    [{ signerId, signer }],
    transferOperation(nativeToken(ctx), account, ctx.feePayer.publicKey(), stroops),
  );
  ctx.log(`account paid ${stroops} stroops with ML-DSA signer ${signerId}`);
}
