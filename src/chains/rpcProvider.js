import { ethers } from "ethers";
import { CHAINS } from "./chains.config.js";

/**
 * Returns an ethers provider for the given chain key.
 * Reads RPC URL from environment variables (see .env.example).
 */
export function getProvider(chainKey) {
  const chain = CHAINS[chainKey];
  if (!chain) {
    throw new Error(
      `Unknown chain "${chainKey}". Supported: ${Object.keys(CHAINS).join(", ")}`
    );
  }

  const rpcUrl = process.env[chain.envVar];
  if (!rpcUrl) {
    throw new Error(
      `Missing RPC URL for ${chainKey}. Set ${chain.envVar} in your .env file.`
    );
  }

  return new ethers.JsonRpcProvider(rpcUrl, chain.id);
}
