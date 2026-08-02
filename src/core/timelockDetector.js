import { ethers } from "ethers";

// Function selectors from OpenZeppelin's TimelockController — the de facto
// standard for timelocked admin actions. If an address exposes these, it's
// almost certainly a timelock contract.
const TIMELOCK_SIG = [
  "function getMinDelay() view returns (uint256)",
  "function PROPOSER_ROLE() view returns (bytes32)",
  "function EXECUTOR_ROLE() view returns (bytes32)",
];

/**
 * Checks whether a given address (typically the contract's "owner") is
 * itself a TimelockController. A timelock in front of admin actions means
 * any dangerous change is delayed and publicly visible before it executes —
 * a major risk reducer even if the underlying signer is a single EOA.
 */
export async function detectTimelock(provider, address) {
  try {
    const iface = new ethers.Interface(TIMELOCK_SIG);
    const data = iface.encodeFunctionData("getMinDelay", []);
    const result = await provider.call({ to: address, data });
    const [minDelaySeconds] = iface.decodeFunctionResult("getMinDelay", result);

    return {
      hasTimelock: true,
      minDelaySeconds: Number(minDelaySeconds),
      minDelayHuman: formatDuration(Number(minDelaySeconds)),
    };
  } catch {
    return { hasTimelock: false, minDelaySeconds: null, minDelayHuman: null };
  }
}

function formatDuration(seconds) {
  if (seconds === 0) return "0s (no real delay — red flag)";
  const hours = seconds / 3600;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}
