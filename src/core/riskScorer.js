import { RULES } from "../rules/accessControlRules.js";

const LOW_THRESHOLD_RATIO = 0.34; // threshold/ownerCount below this = flagged
const SHORT_DELAY_SECONDS = 24 * 3600;

/**
 * Combines findings from ownerDetector, multisigDetector, and
 * timelockDetector into a single risk report with a 0-100 score and a
 * human-readable level.
 */
export function scoreRisk({ owner, ownerType, multisig, timelock, proxy, proxyAdminType }) {
  const findings = [];
  let score = 0;

  if (owner.renounced) {
    findings.push(RULES.OWNERSHIP_RENOUNCED);
    // No admin left at all — timelock is irrelevant, don't penalize for its absence.
  } else if (!owner.pattern) {
    findings.push(RULES.NO_OWNER_DETECTED);
    score += RULES.NO_OWNER_DETECTED.weight;
  } else if (ownerType === "EOA") {
    findings.push(RULES.OWNER_IS_EOA);
    score += RULES.OWNER_IS_EOA.weight;
  } else if (ownerType === "contract") {
    if (multisig.isMultisig) {
      const ratio = multisig.threshold / multisig.ownerCount;
      if (ratio < LOW_THRESHOLD_RATIO) {
        findings.push(RULES.MULTISIG_LOW_THRESHOLD);
        score += RULES.MULTISIG_LOW_THRESHOLD.weight;
      }
    } else if (!timelock.hasTimelock) {
      findings.push(RULES.OWNER_IS_CONTRACT_UNKNOWN);
      score += RULES.OWNER_IS_CONTRACT_UNKNOWN.weight;
    }
  }

  if (!owner.renounced) {
    if (!timelock.hasTimelock) {
      findings.push(RULES.NO_TIMELOCK);
      score += RULES.NO_TIMELOCK.weight;
    } else if (timelock.minDelaySeconds < SHORT_DELAY_SECONDS) {
      findings.push(RULES.TIMELOCK_DELAY_TOO_SHORT);
      score += RULES.TIMELOCK_DELAY_TOO_SHORT.weight;
    }
  }

  if (proxy?.isProxy) {
    findings.push(RULES.PROXY_DETECTED);
    if (proxy.admin) {
      if (proxyAdminType === "EOA") {
        findings.push(RULES.PROXY_ADMIN_IS_EOA);
        score += RULES.PROXY_ADMIN_IS_EOA.weight;
      } else if (proxyAdminType === "contract") {
        findings.push(RULES.PROXY_ADMIN_UNKNOWN);
        score += RULES.PROXY_ADMIN_UNKNOWN.weight;
      }
    }
  }

  score = Math.min(score, 100);

  return {
    score,
    level: levelFromScore(score),
    findings,
  };
}

function levelFromScore(score) {
  if (score >= 60) return "HIGH";
  if (score >= 30) return "MEDIUM";
  if (score > 0) return "LOW";
  return "MINIMAL";
}
