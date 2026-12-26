# Level 25.9 · Release decision

Commit e7acc10f390ab2eedc893308418a2d2c979e565a. [Evidence and 157-ID ledger](25-9-FINAL-REVERIFICATION.md) · [Findings](25-9-FINDINGS-STATUS.md)

| Decision | Verdict | Basis |
|---|---|---|
| Local implementation readiness | BLOCKED | Build and core checks passed. T066 corrupts text and 23A bypasses controlled activation. F4 remains open. |
| Isolated Cloudflare preview readiness | BLOCKED | 25A and the original review require disposition of open P0/P1 risks. No owner exception, preview access controls or authorization established. |
| Production merge readiness | BLOCKED | Close or explicitly disposition applicable P0/P1 items and complete hosted checks. |
| Public production deployment | BLOCKED | Requires merge readiness, rehearsed rollback, live safety checks and separate owner approval. |
| AdSense application readiness | BLOCKED | Editorial and authority review remains incomplete. Verify ownership, trust pages and disclosures against the intended deployment before submission. Application approval itself is not a prerequisite to apply. |
| Advertising activation readiness | BLOCKED | No approved publisher configuration, consent adapter or owner activation permission. |

## Blockers and ownership

| Priority and gate | Why and minimum next action | Code | Hosted verification | Owner input |
|---|---|---|---|---|
| P0 25A | No waiver or rollback evidence. Document risk disposition and rehearse restoring the previous build and cache state. | Only for failed checks | Yes | Required |
| P0 21B and P1 21C, advertising only | Local preferences cannot certify publisher consent. Keep ads disabled. Before activation verify seller, authorized units, applicable certified CMP, withdrawal and placement. | Yes for activation | Yes | Account approval and authorization |
| P1 F4 / 09A | Potential applicant rejection. Verify each affected slot against official cycle-specific material or withhold disputed presets. | Yes for containment if evidence unavailable | No for source review, yes for final smoke | Acceptance required for unresolved risk |
| P1 T066 | Broken Tamil and Hindi output. Reproduce with the mixed DOCX in the findings report. Correct rendering or block unsupported conversions before download. | Yes | Local retest first | Only for changed scope or disposition |
| P1 23A | Open sessions can switch workers without consent. Align worker installation and the update control, then repeat the two-build test with active work. | Yes | Yes | Preview approval |
| P1 13B, 19B, 19C | Only the edge establishes MIME, OCR policy, effective robots headers, slash behavior and real 404s. | Only if edge fails | Yes | Preview approval |
| Other open P1 criteria | Apply the ledger per ID. Calendar-client opening, physical print scaling, IME, native language and low-memory checks require appropriate environments. Remaining local formula, document and recovery fixtures need evidence. These are not all defects. | If a defect is confirmed | Mixed | 25A disposition |
| P2 F8 and F9 | Repair accessible naming and focus, finish localized tasks and arrange native review. | Yes | Local plus device checks | Review resources |
| P3 F11 | Monitor payload cost. Field CWV requires real traffic and an observation period. No demonstrated release regression. | Optional | Field data | Access to measurements |

No remaining demonstrated P0 customer exposure. The two P0 holds are authorization gates. Disabled advertising does not by itself prevent an ad-free release. Field metrics cannot be manufactured in a preview.

**Next action:** keep the branch isolated. Obtain a scoped decision on F4 containment and arrange T066 and 23A remediation, then rerun those fixtures. If the owner explicitly authorizes a verification-only exception before full closure, use an authenticated separate preview origin with enforced noindex, synthetic data, no ad or analytics configuration and no production traffic. Verify that protection before sharing. Record effective edge responses and rollback results. Preview permission never implies public release approval.
