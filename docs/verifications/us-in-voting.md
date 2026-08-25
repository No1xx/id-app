# Indiana voting rule verification record

Status: review draft — **not reviewed, not published**  
Jurisdiction: `us-in`  
Purpose: `voting`

- Source inventory: [`docs/indiana/source-inventory.md`](../indiana/source-inventory.md)
- Coverage completeness: [`docs/indiana/coverage-completeness.md`](../indiana/coverage-completeness.md)
- Publication readiness: [`docs/indiana/publication-readiness.md`](../indiana/publication-readiness.md)

This record transcribes official Indiana Secretary of State pages into an unpublished package and matching SQL draft. It is not an independent review and must not be used to activate production coverage.

## Encoded only when the SOS page states it

- Proof of identification must display a photo; a name that conforms (not identical) to the voter registration record; an expiration date that is current or expired after the last General Election (November 5, 2024), with stated military/veteran/tribal exceptions; and issuance by the State of Indiana or the U.S. government.
- In most cases an Indiana driver's license, Indiana photo ID card, military ID, or U.S. passport is sufficient.
- Effective July 1, 2025, a document issued by an educational institution may not be used as proof of identification.
- Public Law 109-2005 requires the BMV to issue an Indiana state ID card free for voting purposes.
- Temporary ID cards issued while a permanent card is mailed are acceptable for voting.
- Obtain-path guidance: go to any Indiana BMV license branch and say the ID is needed for voting. The BMV list of documents to bring is not encoded.

## Intentionally not encoded

- Name-conformity examples as engine logic
- Indigent, religious-objection, and care-facility exemptions
- Provisional ballot follow-up deadlines
- The BMV's list of documents required to apply for an ID card (the SOS page points to the BMV and does not present that list as complete on the elections page)
- Whether a specific expired date is after November 5, 2024 (the engine asks the user to confirm)

## Verification checklist status

- [x] Official SOS URLs recorded
- [ ] Independent reviewer identified
- [ ] Source verification date and review due date recorded
- [ ] BMV application documents independently mapped or explicitly left unpublished
- [ ] Exemptions independently reviewed
- [ ] Production publication approved

Publication decision: **blocked; remain `review` and inactive**.
