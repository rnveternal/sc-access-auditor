import { CHAINS } from "../chains/chains.config.js";

const ETHERSCAN_V2_BASE = "https://api.etherscan.io/v2/api";

/**
 * Fetches verified source/ABI info for a contract using Etherscan's unified
 * V2 API (one API key works across all 60+ supported chains via chainid).
 * https://docs.etherscan.io/v2-migration
 *
 * Returns { verified, abi, contractName, sourceCode } — verified is false
 * (with abi: null) if the contract isn't verified or the request fails,
 * so callers can degrade gracefully rather than throwing.
 */
export async function fetchContractInfo(chainKey, address) {
  const apiKey = process.env.ETHERSCAN_API_KEY;
  if (!apiKey) {
    return { verified: false, abi: null, contractName: null, sourceCode: null, reason: "NO_API_KEY" };
  }

  const chain = CHAINS[chainKey];
  if (!chain) {
    throw new Error(`Unknown chain "${chainKey}"`);
  }

  const url = `${ETHERSCAN_V2_BASE}?chainid=${chain.id}&module=contract&action=getsourcecode&address=${address}&apikey=${apiKey}`;

  let json;
  try {
    const res = await fetch(url);
    json = await res.json();
  } catch {
    return { verified: false, abi: null, contractName: null, sourceCode: null, reason: "NETWORK_ERROR" };
  }

  return parseSourceCodeResponse(json);
}

/**
 * Pure parser, separated from the network call so it can be unit tested
 * without hitting the real API. Takes the raw JSON body Etherscan returns
 * for module=contract&action=getsourcecode.
 */
export function parseSourceCodeResponse(json) {
  const entry = json?.result?.[0];

  if (json?.status !== "1" || !entry || entry.ABI === "Contract source code not verified") {
    return { verified: false, abi: null, contractName: null, sourceCode: null, reason: "NOT_VERIFIED" };
  }

  let abi = null;
  try {
    abi = JSON.parse(entry.ABI);
  } catch {
    return { verified: false, abi: null, contractName: entry.ContractName ?? null, sourceCode: null, reason: "MALFORMED_ABI" };
  }

  return {
    verified: true,
    abi,
    contractName: entry.ContractName || null,
    sourceCode: entry.SourceCode || null,
    reason: null,
  };
}
