import { ethers } from "ethers";

// EIP-1967 standard storage slots — bytes32(uint256(keccak256("eip1967.proxy.<x>")) - 1).
// These are fixed, well-known slots so we don't need the contract's ABI to
// find them; any proxy following the standard (OpenZeppelin TransparentUpgradeableProxy,
// UUPS, most beacon proxies) stores its pointers here regardless of custom logic.
const IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bb";
const ADMIN_SLOT =
  "0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d610";
const BEACON_SLOT =
  "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d5";

/**
 * Reads a storage slot and, if it encodes an address (right-aligned 20
 * bytes, standard Solidity storage packing), returns the checksummed
 * address. Returns null for empty/zero slots.
 */
export function slotToAddress(slotValue) {
  if (!slotValue) return null;
  const hex = slotValue.toLowerCase();
  if (/^0x0*$/.test(hex)) return null;
  const last40 = hex.slice(-40).padStart(40, "0");
  try {
    return ethers.getAddress("0x" + last40);
  } catch {
    return null;
  }
}

/**
 * Detects whether an address is an EIP-1967 upgradeable proxy by reading
 * its implementation/admin/beacon storage slots directly — this works
 * without needing the proxy's ABI or source code.
 *
 * Returns isProxy: false if none of the three slots are populated (most
 * likely a plain, non-upgradeable contract).
 */
export async function detectProxy(provider, address) {
  const [implRaw, adminRaw, beaconRaw] = await Promise.all([
    safeGetStorage(provider, address, IMPLEMENTATION_SLOT),
    safeGetStorage(provider, address, ADMIN_SLOT),
    safeGetStorage(provider, address, BEACON_SLOT),
  ]);

  const implementation = slotToAddress(implRaw);
  const admin = slotToAddress(adminRaw);
  const beacon = slotToAddress(beaconRaw);

  if (!implementation && !beacon) {
    return {
      isProxy: false,
      standard: null,
      implementation: null,
      admin: null,
      beacon: null,
    };
  }

  return {
    isProxy: true,
    standard: beacon ? "EIP-1967 (Beacon)" : "EIP-1967 (Transparent/UUPS)",
    implementation,
    admin,
    beacon,
  };
}

async function safeGetStorage(provider, address, slot) {
  try {
    return await provider.getStorage(address, slot);
  } catch {
    // RPC doesn't support eth_getStorageAt, or address isn't a contract —
    // treat as "no proxy pattern found" rather than throwing.
    return null;
  }
}
