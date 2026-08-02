/**
 * Access-control risk rules and their score weights.
 * Higher score = higher risk. Final score is bucketed into a risk level
 * by riskScorer.js.
 *
 * These weights are v1 defaults based on public incident data (access
 * control failures accounted for the majority of 2025 Web3 losses — see
 * README for sources). Tune freely; this is meant to be a starting point,
 * not gospel.
 */
export const RULES = {
  OWNERSHIP_RENOUNCED: {
    id: "OWNERSHIP_RENOUNCED",
    weight: 0,
    description:
      "Ownership was explicitly renounced (owner() returns the zero address). No account can call admin-only functions anymore — this is one of the safest possible states for access control.",
  },
  NO_OWNER_DETECTED: {
    id: "NO_OWNER_DETECTED",
    weight: 10,
    description:
      "Could not detect an owner/admin pattern using known selectors. Either the contract has no admin functions (good) or uses a non-standard pattern this tool doesn't recognize yet (unknown risk).",
  },
  OWNER_IS_EOA: {
    id: "OWNER_IS_EOA",
    weight: 50,
    description:
      "The contract's owner is a single externally-owned account (one private key). A single compromised key means total loss of funds/control — this is the #1 cause of Web3 losses.",
  },
  OWNER_IS_CONTRACT_UNKNOWN: {
    id: "OWNER_IS_CONTRACT_UNKNOWN",
    weight: 20,
    description:
      "Owner is a contract, but it doesn't match known multisig (Gnosis Safe) or timelock interfaces. Could be a custom multisig, a DAO, or something else — needs manual review.",
  },
  MULTISIG_LOW_THRESHOLD: {
    id: "MULTISIG_LOW_THRESHOLD",
    weight: 15,
    description:
      "Multisig threshold is low relative to owner count (e.g. 1-of-N or 2-of-N with many owners). Low thresholds reduce the collusion/compromise bar for attackers.",
  },
  NO_TIMELOCK: {
    id: "NO_TIMELOCK",
    weight: 10,
    description:
      "No timelock detected in front of admin actions. Changes to critical parameters can take effect instantly with no public warning window.",
  },
  TIMELOCK_DELAY_TOO_SHORT: {
    id: "TIMELOCK_DELAY_TOO_SHORT",
    weight: 5,
    description:
      "Timelock delay is under 24 hours — better than nothing, but leaves little time for the community to react to a malicious proposal.",
  },
  PROXY_DETECTED: {
    id: "PROXY_DETECTED",
    weight: 0,
    description:
      "Contract is an upgradeable proxy (EIP-1967). Whoever controls the proxy admin can replace the underlying logic entirely — this matters as much as, or more than, the checks above.",
  },
  PROXY_ADMIN_IS_EOA: {
    id: "PROXY_ADMIN_IS_EOA",
    weight: 45,
    description:
      "The proxy admin (the account allowed to upgrade contract logic) is a single externally-owned account. A single compromised key can swap in arbitrary new code — a more severe version of the single-signer risk above.",
  },
  PROXY_ADMIN_UNKNOWN: {
    id: "PROXY_ADMIN_UNKNOWN",
    weight: 15,
    description:
      "The proxy admin is a contract that doesn't match known multisig or timelock interfaces. Upgrade governance needs manual review.",
  },
};

export function getRule(id) {
  return RULES[id];
}
