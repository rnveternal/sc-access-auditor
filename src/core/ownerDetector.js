import { ethers } from "ethers";

// Common admin/owner-exposing function selectors across popular patterns
// (OpenZeppelin Ownable, AccessControl DEFAULT_ADMIN_ROLE, custom admin()).
const OWNER_SELECTORS = [
  { name: "owner()", sig: "function owner() view returns (address)" },
  { name: "getOwner()", sig: "function getOwner() view returns (address)" },
  { name: "admin()", sig: "function admin() view returns (address)" },
];

/**
 * Attempts to read the owner/admin address using common function selectors.
 * Returns null if none of the known patterns respond (contract may use a
 * non-standard or role-based access pattern — flagged separately).
 */
export async function detectOwner(provider, address) {
  for (const { name, sig } of OWNER_SELECTORS) {
    try {
      const iface = new ethers.Interface([sig]);
      const fnName = name.split("(")[0];
      const data = iface.encodeFunctionData(fnName, []);
      const result = await provider.call({ to: address, data });
      const [ownerAddress] = iface.decodeFunctionResult(fnName, result);

      if (ownerAddress === ethers.ZeroAddress) {
        // The contract HAS an owner pattern, but ownership was renounced
        // (owner() responded with the zero address). This is a distinct,
        // low-risk state — not the same as "no owner function found".
        return { pattern: name, ownerAddress: null, renounced: true };
      }

      if (ownerAddress) {
        return { pattern: name, ownerAddress, renounced: false };
      }
    } catch {
      // selector not implemented on this contract — try the next one
      continue;
    }
  }

  return { pattern: null, ownerAddress: null, renounced: false };
}

/**
 * Determines whether the owner address is an EOA (single private key —
 * high risk) or a contract (could be a multisig/DAO — needs further check).
 */
export async function classifyOwnerType(provider, ownerAddress) {
  if (!ownerAddress) return "unknown";
  const code = await provider.getCode(ownerAddress);
  return code === "0x" ? "EOA" : "contract";
}
