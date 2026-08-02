/**
 * Flattens a full audit result into a plain object suitable for JSON/CSV
 * export — machine-readable, no ANSI colors, no nested chalk formatting.
 */
export function flattenResult(result) {
  const { address, chain, owner, ownerType, multisig, timelock, proxy, verification, risk } = result;

  return {
    address,
    chain,
    ownerPattern: owner?.pattern ?? null,
    ownerAddress: owner?.renounced ? null : owner?.ownerAddress ?? null,
    ownerRenounced: !!owner?.renounced,
    ownerType: owner?.renounced ? "none (renounced)" : ownerType ?? null,
    isMultisig: !!multisig?.isMultisig,
    multisigThreshold: multisig?.threshold ?? null,
    multisigOwnerCount: multisig?.ownerCount ?? null,
    hasTimelock: !!timelock?.hasTimelock,
    timelockDelaySeconds: timelock?.minDelaySeconds ?? null,
    isProxy: !!proxy?.isProxy,
    proxyStandard: proxy?.standard ?? null,
    proxyImplementation: proxy?.implementation ?? null,
    proxyAdmin: proxy?.admin ?? null,
    verified: !!verification?.verified,
    contractName: verification?.contractName ?? null,
    riskScore: risk?.score ?? null,
    riskLevel: risk?.level ?? null,
    findingIds: (risk?.findings ?? []).map((f) => f.id).join("; "),
  };
}

/**
 * Serializes an audit result to a formatted JSON string.
 */
export function toJson(result) {
  return JSON.stringify(flattenResult(result), null, 2);
}

/**
 * Serializes an audit result to a single-row CSV (header + one data row).
 * Values are quoted/escaped per RFC 4180 so commas/quotes in descriptions
 * or findings don't break the row.
 */
export function toCsv(result) {
  const flat = flattenResult(result);
  const headers = Object.keys(flat);
  const values = headers.map((h) => escapeCsvValue(flat[h]));
  return headers.join(",") + "\n" + values.join(",");
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Dispatches to the right serializer based on a "json" | "csv" format string.
 */
export function formatResult(result, format = "json") {
  if (format === "csv") return toCsv(result);
  if (format === "json") return toJson(result);
  throw new Error(`Unknown export format "${format}" (expected "json" or "csv")`);
}
