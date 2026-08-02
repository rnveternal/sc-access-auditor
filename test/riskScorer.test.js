import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreRisk } from "../src/core/riskScorer.js";

test("owner is EOA with no timelock scores HIGH", () => {
  const result = scoreRisk({
    owner: { pattern: "owner()", ownerAddress: "0xabc" },
    ownerType: "EOA",
    multisig: { isMultisig: false, threshold: null, ownerCount: null },
    timelock: { hasTimelock: false, minDelaySeconds: null },
  });

  assert.equal(result.level, "HIGH");
  assert.ok(result.score >= 60);
});

test("multisig with healthy threshold and timelock scores MINIMAL/LOW", () => {
  const result = scoreRisk({
    owner: { pattern: "owner()", ownerAddress: "0xsafe" },
    ownerType: "contract",
    multisig: { isMultisig: true, threshold: 5, ownerCount: 9 },
    timelock: { hasTimelock: true, minDelaySeconds: 48 * 3600 },
  });

  assert.ok(["MINIMAL", "LOW"].includes(result.level));
});

test("renounced ownership scores MINIMAL, not flagged as unknown risk", () => {
  const result = scoreRisk({
    owner: { pattern: "owner()", ownerAddress: null, renounced: true },
    ownerType: "none",
    multisig: { isMultisig: false, threshold: null, ownerCount: null },
    timelock: { hasTimelock: false, minDelaySeconds: null },
  });

  assert.equal(result.level, "MINIMAL");
  assert.equal(result.score, 0);
});
test("no owner detected still contributes some risk", () => {
  const result = scoreRisk({
    owner: { pattern: null, ownerAddress: null },
    ownerType: "unknown",
    multisig: { isMultisig: false, threshold: null, ownerCount: null },
    timelock: { hasTimelock: false, minDelaySeconds: null },
  });

  assert.ok(result.score > 0);
});
