import { getProvider } from "./chains/rpcProvider.js";
import { inspectContract } from "./core/contractInspector.js";
import { detectOwner, classifyOwnerType } from "./core/ownerDetector.js";
import { detectMultisig } from "./core/multisigDetector.js";
import { detectTimelock } from "./core/timelockDetector.js";
import { detectProxy } from "./core/proxyDetector.js";
import { scoreRisk } from "./core/riskScorer.js";
import { fetchContractInfo } from "./utils/abiFetcher.js";

/**
 * Programmatic API — run a full access-control audit on a contract address.
 * This is what the CLI calls under the hood, and what you'd import if using
 * sc-access-auditor as a library in your own tooling.
 *
 * @param {string} address - contract address to audit
 * @param {string} chain - chain key from src/chains/chains.config.js
 * @returns {Promise<object>} full audit result
 */
export async function auditContract(address, chain = "ethereum") {
  const provider = getProvider(chain);

  const contract = await inspectContract(provider, address);
  if (!contract.isContract) {
    throw new Error(`${address} is not a contract on ${chain} (no bytecode found).`);
  }

  const owner = await detectOwner(provider, address);
  const ownerType = await classifyOwnerType(provider, owner.ownerAddress);

  // Only probe multisig/timelock on the owner address if it's a contract.
  const multisig = ownerType === "contract"
    ? await detectMultisig(provider, owner.ownerAddress)
    : { isMultisig: false, threshold: null, ownerCount: null, confidence: "n/a" };

  const timelock = ownerType === "contract"
    ? await detectTimelock(provider, owner.ownerAddress)
    : { hasTimelock: false, minDelaySeconds: null, minDelayHuman: null };

  // Proxy check reads fixed EIP-1967 storage slots directly, so it's
  // independent of the owner()/admin() detection above and works even if
  // no owner pattern was found.
  const proxy = await detectProxy(provider, address);
  const proxyAdminType = proxy.isProxy ? await classifyOwnerType(provider, proxy.admin) : "n/a";

  // Verified source/ABI lookup is optional (skipped gracefully with no
  // ETHERSCAN_API_KEY set) and never blocks the rest of the audit.
  const verification = await fetchContractInfo(chain, address);

  const risk = scoreRisk({ owner, ownerType, multisig, timelock, proxy, proxyAdminType });

  return { address, chain, contract, owner, ownerType, multisig, timelock, proxy, verification, risk };
}

export {
  getProvider,
  inspectContract,
  detectOwner,
  detectMultisig,
  detectTimelock,
  detectProxy,
  scoreRisk,
  fetchContractInfo,
};
