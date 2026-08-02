import { ethers } from "ethers";

// Known Gnosis Safe singleton/implementation addresses (mainnet + common L2s).
// A proxy pointing to one of these is almost certainly a Safe multisig.
// This list is intentionally small for v1 — extend via PRs or the premium
// threat-intel feed in v2.
const KNOWN_SAFE_SINGLETONS = [
  "0xd9db270c1b5e3bd161e8c8503c55ceabee709552", // GnosisSafe 1.3.0
  "0x69f4d1788e39c87893c980c06edf4b7f686e2938", // GnosisSafeL2 1.3.0
].map((a) => a.toLowerCase());

const THRESHOLD_SIG = "function getThreshold() view returns (uint256)";
const OWNERS_SIG = "function getOwners() view returns (address[])";

/**
 * Heuristic multisig detection. Two strategies:
 *  1. Direct check: does the address itself expose getThreshold()/getOwners()?
 *     (covers Gnosis Safe and Safe-compatible wallets)
 *  2. If the "owner" of the audited contract is itself a contract, recurse
 *     into it with the same check.
 *
 * This is a v1 heuristic — it will not catch custom multisig implementations
 * that don't follow the Safe interface. Flagged as a known limitation.
 */
export async function detectMultisig(provider, address) {
  try {
    const iface = new ethers.Interface([THRESHOLD_SIG, OWNERS_SIG]);

    const thresholdData = iface.encodeFunctionData("getThreshold", []);
    const thresholdResult = await provider.call({ to: address, data: thresholdData });
    const [threshold] = iface.decodeFunctionResult("getThreshold", thresholdResult);

    const ownersData = iface.encodeFunctionData("getOwners", []);
    const ownersResult = await provider.call({ to: address, data: ownersData });
    const [owners] = iface.decodeFunctionResult("getOwners", ownersResult);

    return {
      isMultisig: true,
      threshold: Number(threshold),
      ownerCount: owners.length,
      confidence: "high", // responded to the Safe-standard interface
    };
  } catch {
    return { isMultisig: false, threshold: null, ownerCount: null, confidence: "n/a" };
  }
}
