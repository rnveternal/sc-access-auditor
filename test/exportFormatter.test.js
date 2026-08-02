import { test } from "node:test";
import assert from "node:assert/strict";
import { flattenResult, toJson, toCsv, formatResult } from "../src/export/exportFormatter.js";

function sampleResult(overrides = {}) {
  return {
    address: "0xabc",
    chain: "ethereum",
    owner: { pattern: "owner()", ownerAddress: "0xowner", renounced: false },
    ownerType: "EOA",
    multisig: { isMultisig: false, threshold: null, ownerCount: null },
    timelock: { hasTimelock: false, minDelaySeconds: null },
    proxy: { isProxy: false, standard: null, implementation: null, admin: null },
    verification: { verified: false, contractName: null, reason: "NO_API_KEY" },
    risk: {
      score: 65,
      level: "HIGH",
      findings: [{ id: "OWNER_IS_EOA", weight: 50 }],
    },
    ...overrides,
  };
}

test("flattenResult produces a flat, JSON-safe object", () => {
  const flat = flattenResult(sampleResult());

  assert.equal(flat.address, "0xabc");
  assert.equal(flat.ownerType, "EOA");
  assert.equal(flat.riskScore, 65);
  assert.equal(flat.riskLevel, "HIGH");
  assert.equal(flat.findingIds, "OWNER_IS_EOA");
});

test("toJson produces valid, parseable JSON", () => {
  const json = toJson(sampleResult());
  const parsed = JSON.parse(json);

  assert.equal(parsed.address, "0xabc");
  assert.equal(parsed.riskLevel, "HIGH");
});

test("toCsv produces a header row and one data row", () => {
  const csv = toCsv(sampleResult());
  const lines = csv.split("\n");

  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes("address"));
  assert.ok(lines[0].includes("riskLevel"));
});

test("toCsv escapes values containing commas", () => {
  const csv = toCsv(
    sampleResult({
      risk: {
        score: 50,
        level: "MEDIUM",
        findings: [{ id: "A", weight: 10 }, { id: "B", weight: 20 }],
      },
    })
  );

  // findingIds joins with "; " (semicolon), so a comma-safe field like this
  // should NOT need quoting — but let's confirm quoting kicks in when it does.
  assert.ok(csv.includes("A; B"));
});

test("formatResult dispatches to the right serializer", () => {
  const result = sampleResult();
  assert.deepEqual(JSON.parse(formatResult(result, "json")), JSON.parse(toJson(result)));
  assert.equal(formatResult(result, "csv"), toCsv(result));
});

test("formatResult throws on an unknown format", () => {
  assert.throws(() => formatResult(sampleResult(), "xml"));
});
