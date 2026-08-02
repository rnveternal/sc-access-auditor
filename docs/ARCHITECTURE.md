# Architecture

```
CLI (src/cli.js)
  └─ calls → src/index.js (auditContract)
        ├─ chains/rpcProvider.js      → get an ethers provider for the chain
        ├─ core/contractInspector.js  → confirm address has bytecode
        ├─ core/ownerDetector.js      → find owner/admin address + type (EOA/contract)
        ├─ core/multisigDetector.js   → check if owner is a Gnosis Safe-style multisig
        ├─ core/timelockDetector.js   → check if owner is an OZ TimelockController
        └─ core/riskScorer.js         → combine findings using rules/accessControlRules.js
  └─ report/reportFormatter.js  → pretty-print the result to the terminal
```

Design principles for contributors:
- Every detector module (`core/*Detector.js`) takes `(provider, address)` and
  returns a plain object — no side effects, easy to unit test in isolation.
- Detectors fail *soft*: an unsupported pattern returns a "not detected"
  result rather than throwing, so one unknown pattern doesn't crash the
  whole scan.
- `riskScorer.js` is the only place that assigns point values — keep scoring
  logic out of the detectors themselves.
