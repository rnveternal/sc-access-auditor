# Risk Scoring Methodology (v1)

This document explains how `sc-access-auditor` turns raw on-chain findings
into a 0–100 risk score. This is a heuristic model, not a formal audit
methodology — treat the output as a fast triage signal, not a certification.

## Why access control, not code bugs?

Public incident data consistently shows that **access-control failures**
(compromised keys, single-signer admin wallets, missing timelocks) cause far
more losses in Web3 than smart contract code bugs like reentrancy or integer
overflow. Most existing open-source audit tools (Slither, Mythril, etc.)
focus on code-level vulnerabilities and don't check *who controls the
contract* or *how easily that control can be abused*. This tool fills that
specific gap.

## Rules and weights (v1 defaults)

| Rule | Weight | Trigger |
|---|---|---|
| `OWNER_IS_EOA` | 50 | Owner is a single private-key wallet |
| `OWNER_IS_CONTRACT_UNKNOWN` | 20 | Owner is a contract but not a recognized multisig/timelock |
| `MULTISIG_LOW_THRESHOLD` | 15 | Multisig threshold/owner ratio is below ~34% |
| `NO_OWNER_DETECTED` | 10 | No known owner selector responded |
| `NO_TIMELOCK` | 10 | No timelock in front of admin actions |
| `TIMELOCK_DELAY_TOO_SHORT` | 5 | Timelock delay is under 24 hours |

Score buckets:
- **0** → MINIMAL
- **1–29** → LOW
- **30–59** → MEDIUM
- **60–100** → HIGH

## Known limitations (v1)

- Only detects OpenZeppelin-style `Ownable` / `admin()` patterns and
  role-based access via common selectors — custom access-control code will
  show as "no owner detected", which is a weak signal, not a clean bill of
  health.
- Multisig detection is limited to Gnosis Safe-compatible interfaces.
  Custom multisig implementations won't be recognized yet.
- Does not (yet) analyze verified source code — this is a pure bytecode /
  on-chain call heuristic. Source-aware analysis is planned for v2.
- Does not detect proxy upgradability risk (e.g. an unprotected
  `upgradeTo()`) — see ROADMAP.md.

Contributions that improve detection accuracy are very welcome — see
CONTRIBUTING guidelines in the main README.
