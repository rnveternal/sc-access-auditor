<div align="center">

# 🛡️ sc-access-auditor

**Who actually controls your smart contract — and how easily can that control be stolen?**

_Powered by **RNVETERNAL**_

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](package.json)
[![Status](https://img.shields.io/badge/status-v1%20active-blue)]()

</div>

---

## The problem this solves

Most audit tools scan your contract's *code* for bugs — reentrancy, overflow,
unchecked calls. That matters. But the numbers tell a different story:
year after year, the biggest Web3 losses don't come from clever exploits —
they come from **who holds the keys**. A single compromised owner wallet.
A "multisig" that's really 1-of-3. An upgradeable proxy with an admin
nobody reviewed. No timelock, so a malicious change goes live instantly
with zero warning.

Slither, Mythril, and Foundry's built-in checks mostly don't look at this
layer at all. **sc-access-auditor does — and only this.** Small scope,
one job, done properly.

## Why use this

- ⚡ **30-second triage, not a 3-week audit.** Point it at any deployed
  address and get a risk score in seconds — before you deposit funds,
  before you integrate, before you invest.
- 🔍 **Checks the layer that actually causes losses.** Ownership pattern,
  multisig threshold, timelock presence, proxy upgradability — the exact
  categories behind the majority of real-world Web3 incidents.
- 🧩 **Works on any deployed contract, verified or not.** Proxy detection
  reads raw EIP-1967 storage slots directly — no ABI required. Verified
  source (via Etherscan) is a bonus, not a dependency.
- 🌐 **One tool, 60+ chains.** Etherscan's unified V2 API means Ethereum,
  BSC, Polygon, Arbitrum, and dozens more are supported through a single
  API key.
- 📦 **Zero lock-in.** Free, open source, MIT licensed. Use it as a CLI,
  or `import` it as a library in your own tooling/CI pipeline.
- 📤 **CI/CD-friendly output.** Export straight to JSON or CSV for
  dashboards, monitoring pipelines, or a paper trail before a deal closes.

If you're a **dev deploying a contract**, an **investor doing due
diligence**, or a **DAO reviewing a protocol before integrating it** — this
is the first thing you should run, before the deep-dive audit.

## Install

```bash
git clone https://github.com/rnveternal/sc-access-auditor.git
cd sc-access-auditor
npm install
cp .env.example .env   # fill in at least one RPC URL
```

## Usage

```bash
node src/cli.js scan 0xYourContractAddress --chain ethereum

# Export the result instead of (or alongside) the terminal report
node src/cli.js scan 0xYourContractAddress --chain ethereum --format json --out report.json
node src/cli.js scan 0xYourContractAddress --chain ethereum --format csv --out report.csv
```

Or as a library:

```js
import { auditContract } from "./src/index.js";

const result = await auditContract("0xYourContractAddress", "ethereum");
console.log(result.risk.level, result.risk.score);
```

See `examples/scan-example.js` for a full example.

## What it checks (v1)

- **Ownership pattern** — does the contract expose `owner()`, `admin()`, or
  similar, and is that address a single wallet (EOA) or a contract?
- **Multisig setup** — if the owner is a contract, is it a recognized
  Gnosis Safe, and what's its signer threshold?
- **Timelock** — is there a delay (and public visibility window) before
  admin actions take effect?
- **Proxy upgradability (EIP-1967)** — is the contract an upgradeable
  proxy, and if so, is the account allowed to swap in new logic an EOA, a
  multisig, or an unrecognized contract?
- **Verified source (optional)** — if `ETHERSCAN_API_KEY` is set, checks
  whether the contract's source is verified on the relevant block
  explorer (via Etherscan's unified V2 API — one key covers Ethereum, BSC,
  Polygon, Arbitrum, and 60+ other chains).
- **Composite risk score (0–100)** with a HIGH/MEDIUM/LOW/MINIMAL rating and
  a list of specific findings.

Full methodology: [`docs/RISK_SCORING.md`](docs/RISK_SCORING.md)
Known limitations are documented there too — this is a fast triage tool,
not a substitute for a full manual audit.

## Roadmap

v1 is free and open source (this repo). A v2 premium tier is planned for
continuous monitoring and real-time alerts — see
[`docs/ROADMAP.md`](docs/ROADMAP.md) for details.

## Contributing

Issues and PRs welcome, especially:
- support for additional multisig implementations beyond Gnosis Safe
- more chains
- role-based access control (AccessControl.sol) detection beyond simple owner()/admin()

## License

MIT

---

<p align="center"><sub>RNVETERNAL</sub></p>