# Indiana voting rule verification record

Status: **verified and published** for the encoded SOS subset  
Jurisdiction: `us-in`  
Purpose: `voting`  
Rule slug: `us-in-voting-photo-id-rule`  
Source slug: `us-in-sos-photo-id-law` (accepted documents); `us-in-sos-obtaining-photo-id` (fee and obtain guidance)

- Preparer: IDRoute research transcription from official SOS pages, 2026-08-25
- Independent reviewer: Luma Luma, 2026-08-25
- Proposed `review_due_date`: 2026-11-02
- Rationale: the encoded last-general-election date is November 5, 2024. The next U.S. general election is November 3, 2026; after that date the SOS expiration rule will cite a new election.

- Source inventory: [`docs/indiana/source-inventory.md`](../indiana/source-inventory.md)
- Coverage completeness: [`docs/indiana/coverage-completeness.md`](../indiana/coverage-completeness.md)
- Publication readiness: [`docs/indiana/publication-readiness.md`](../indiana/publication-readiness.md)

## Authoritative sources

- URL: https://www.in.gov/sos/elections/voter-information/photo-id-law/
- Title: Indiana Secretary of State — Photo ID Law
- Issuing authority: Indiana Secretary of State
- Effective date, if stated: educational-institution IDs may not be used as of July 1, 2025
- Accessed on: 2026-08-25 (re-checked the same day as publication)
- Relevant sections: proof-of-identification criteria; “in most cases” examples; military/veteran/tribal expiration exception; educational-institution exclusion; provisional-ballot and exemption notices (not encoded)

- URL: https://www.in.gov/sos/elections/voter-information/photo-id-law/obtaining-a-photo-id/
- Title: Indiana Secretary of State — Obtaining a Photo ID
- Issuing authority: Indiana Secretary of State
- Accessed on: 2026-08-25
- Relevant sections: Public Law 109-2005 free state ID; temporary cards acceptable for voting; BMV documentation pointer; non-SecureID cards also described as acceptable for voting (not encoded as a separate document)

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
- Non-SecureID as a separate document type (still an Indiana license or photo ID)

## Scenario fixture IDs

- `us-in-voting-no-documents`
- `us-in-voting-passport`
- `us-in-voting-driver-license`
- `us-in-voting-photo-id`
- `us-in-voting-military-id`
- `us-in-voting-unsure-passport`
- `us-in-voting-expired-license`

## Verification checklist status

- [x] Official SOS URLs recorded and re-opened on 2026-08-25
- [x] Independent reviewer identified: Luma Luma
- [x] Source verification date 2026-08-25 and review due date 2026-11-02 recorded
- [x] BMV application documents explicitly left unpublished
- [x] Exemptions explicitly left unpublished after review of the SOS notice
- [x] Production publication approved by the reviewer for the encoded subset

Publication decision: **verified; publish the encoded SOS subset**. Gaps above stay unpublished rather than guessed.
