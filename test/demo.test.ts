import { Address, Keypair, xdr } from "@stellar/stellar-sdk";
import { transferOperation } from "latticesigner-sdk";
import { describe, expect, it } from "vitest";
import { networkConfig } from "../src/config.js";
import { describeEntry, describeEstimate } from "../src/describe.js";

describe("networkConfig", () => {
  it("defaults to testnet and allows an RPC override", () => {
    expect(networkConfig({}).name).toBe("testnet");
    expect(networkConfig({ NETWORK: "futurenet", RPC_URL: "https://rpc.example" })).toMatchObject({
      name: "futurenet",
      rpcUrl: "https://rpc.example",
    });
  });

  it("has no mainnet", () => {
    expect(() => networkConfig({ NETWORK: "mainnet" })).toThrow(/unsupported NETWORK/);
    expect(() => networkConfig({ NETWORK: "public" })).toThrow(/unsupported NETWORK/);
  });
});

describe("output", () => {
  it("prints the authorization tree", () => {
    const account = Address.contract(Buffer.alloc(32, 1)).toString();
    const token = Address.contract(Buffer.alloc(32, 2)).toString();
    const to = Keypair.random().publicKey();
    const body = transferOperation(token, account, to, 7n).body;
    if (body.type !== "invokeHostFunction") throw new Error("operation");
    const fn = body.invokeHostFunctionOp.hostFunction;
    if (fn.type !== "hostFunctionTypeInvokeContract") throw new Error("function");
    const entry = new xdr.SorobanAuthorizationEntry({
      credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
      rootInvocation: new xdr.SorobanAuthorizedInvocation({
        function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
          fn.invokeContract,
        ),
        subInvocations: [],
      }),
    });
    expect(describeEntry(entry)).toBe(
      `authorized by the source account\n  ${token}.transfer(${account}, ${to}, 7)`,
    );
  });

  it("shortens long byte arguments", () => {
    const account = Address.contract(Buffer.alloc(32, 1));
    const entry = new xdr.SorobanAuthorizationEntry({
      credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
      rootInvocation: new xdr.SorobanAuthorizedInvocation({
        function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
          new xdr.InvokeContractArgs({
            contractAddress: account.toScAddress(),
            functionName: "add_signer",
            args: [xdr.ScVal.scvU32(0), xdr.ScVal.scvBytes(Buffer.alloc(1312, 0xab))],
          }),
        ),
        subInvocations: [],
      }),
    });
    expect(describeEntry(entry)).toBe(
      `authorized by the source account
  ${account}.add_signer(0, <1312 bytes abababab…>)`,
    );
  });

  it("prints every resource", () => {
    const text = describeEstimate({
      instructions: 1,
      diskReadBytes: 2,
      writeBytes: 3,
      readOnlyEntries: 4,
      readWriteEntries: 5,
      resourceFee: 6n,
      transactionBytes: 7,
    });
    expect(text.split("\n")).toHaveLength(6);
  });
});
