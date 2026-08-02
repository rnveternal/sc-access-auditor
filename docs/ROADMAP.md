# Roadmap

## v1 — Free, open source (current)
- [x] Ownership pattern detection (`owner()`, `admin()`, `getOwner()`)
- [x] EOA vs contract owner classification
- [x] Gnosis Safe multisig detection + threshold analysis
- [x] OpenZeppelin TimelockController detection
- [x] CLI (`sc-audit scan <address> --chain <chain>`)
- [x] Programmatic library API
- [ ] Verified-source-aware analysis (pull ABI/source from block explorers)
- [ ] Proxy upgradability risk detection (unprotected `upgradeTo`, admin
      slot analysis for EIP-1967 proxies)
- [ ] Custom multisig pattern support beyond Gnosis Safe
- [ ] JSON/CSV export for CI pipelines

## v2 — Premium (planned)
The free CLI is a point-in-time scan. The premium tier is about what
happens *after* the scan — continuous monitoring, because ownership and
admin configuration can change at any time after a "clean" audit:

- Continuous monitoring: re-check tracked contracts on a schedule
- Real-time alerts (Discord/Slack/webhook) when:
  - ownership/admin address changes
  - a sensitive admin function is called on-chain
  - multisig owners or threshold change
  - a timelocked proposal is scheduled (early warning before execution)
- Historical risk-score timeline per contract
- Team/protocol dashboards covering multiple contracts across chains
- Deeper threat-intel feed (known malicious deployer addresses, drainer
  contract fingerprints)

Feedback and feature requests are welcome via GitHub issues once the repo
is public.
