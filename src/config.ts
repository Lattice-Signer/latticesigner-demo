import { Networks } from "@stellar/stellar-sdk";

export interface NetworkConfig {
  name: "testnet" | "futurenet" | "local";
  rpcUrl: string;
  networkPassphrase: string;
  friendbotUrl: string;
}

const NETWORKS: Record<NetworkConfig["name"], NetworkConfig> = {
  testnet: {
    name: "testnet",
    rpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: Networks.TESTNET,
    friendbotUrl: "https://friendbot.stellar.org",
  },
  futurenet: {
    name: "futurenet",
    rpcUrl: "https://rpc-futurenet.stellar.org",
    networkPassphrase: Networks.FUTURENET,
    friendbotUrl: "https://friendbot-futurenet.stellar.org",
  },
  local: {
    name: "local",
    rpcUrl: "http://localhost:8000/rpc",
    networkPassphrase: Networks.STANDALONE,
    friendbotUrl: "http://localhost:8000/friendbot",
  },
};

/**
 * Picks a test network. There is deliberately no mainnet entry, and the
 * passphrase cannot be overridden.
 */
export function networkConfig(env: Record<string, string | undefined> = {}): NetworkConfig {
  const name = env.NETWORK || "testnet";
  if (name !== "testnet" && name !== "futurenet" && name !== "local") {
    throw new Error(`unsupported NETWORK "${name}": use testnet, futurenet or local`);
  }
  const base = NETWORKS[name];
  return { ...base, rpcUrl: env.RPC_URL || base.rpcUrl };
}
