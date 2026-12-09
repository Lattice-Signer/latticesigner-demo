import { Address, scValToNative, type xdr } from "@stellar/stellar-sdk";
import { entryAddress, type ResourceEstimate } from "latticesigner-sdk";

/** Byte arguments such as a 1952-byte public key are shortened to their size and first bytes. */
function describeArg(arg: xdr.ScVal): string {
  if (arg.type === "scvBytes") {
    // No Node `Buffer` here: this also runs in the web page.
    const bytes = arg.bytes.toBytes();
    const hex = (part: Uint8Array) => Array.from(part, (b) => b.toString(16).padStart(2, "0")).join("");
    return bytes.length > 8 ? `<${bytes.length} bytes ${hex(bytes.subarray(0, 4))}…>` : `0x${hex(bytes)}`;
  }
  return String(scValToNative(arg));
}

function invocationLines(invocation: xdr.SorobanAuthorizedInvocation, depth: number): string[] {
  const fn = invocation.function;
  let line = fn.type as string;
  if (fn.type === "sorobanAuthorizedFunctionTypeContractFn") {
    const call = fn.contractFn;
    const args = call.args.map(describeArg).join(", ");
    line = `${Address.fromScAddress(call.contractAddress)}.${call.functionName}(${args})`;
  }
  return [
    `${"  ".repeat(depth)}${line}`,
    ...invocation.subInvocations.flatMap((sub) => invocationLines(sub, depth + 1)),
  ];
}

/** Human readable authorization tree of one entry. */
export function describeEntry(entry: xdr.SorobanAuthorizationEntry): string {
  return [
    `authorized by ${entryAddress(entry) ?? "the source account"}`,
    ...invocationLines(entry.rootInvocation, 1),
  ].join("\n");
}

/** One line per resource of a simulated transaction. */
export function describeEstimate(estimate: ResourceEstimate): string {
  return [
    `instructions:      ${estimate.instructions}`,
    `disk read bytes:   ${estimate.diskReadBytes}`,
    `write bytes:       ${estimate.writeBytes}`,
    `footprint entries: ${estimate.readOnlyEntries} read-only, ${estimate.readWriteEntries} read-write`,
    `transaction bytes: ${estimate.transactionBytes} (unsigned envelope)`,
    `resource fee:      ${estimate.resourceFee} stroops`,
  ].join("\n");
}
