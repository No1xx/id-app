# Indiana source inventory

Inventory status: **verified — encoded SOS subset published**  
Jurisdiction: `us-in`  
Purpose: `voting`  
Access date: 2026-08-25  
Last verified: 2026-08-25  
Review due: 2026-11-02  
Verification record: [`docs/verifications/us-in-voting.md`](../verifications/us-in-voting.md)

Only Indiana Secretary of State election pages were used as canonical sources. Ballotpedia and county pages were not treated as rule sources.

| Planned production datum | Official source | URL | Issuing authority | Verification state | Entry decision |
| --- | --- | --- | --- | --- | --- |
| Photo ID criteria (photo, name, expiration, issuer) | Photo ID Law | https://www.in.gov/sos/elections/voter-information/photo-id-law/ | Indiana Secretary of State | `verified` | Published |
| Examples of sufficient IDs | Photo ID Law | https://www.in.gov/sos/elections/voter-information/photo-id-law/ | Indiana Secretary of State | `verified` | Published accepted documents |
| Educational-institution IDs not accepted after 2025-07-01 | Photo ID Law | https://www.in.gov/sos/elections/voter-information/photo-id-law/ | Indiana Secretary of State | `verified` | Omitted from accepted list |
| Military / veteran / tribal expiration exception | Photo ID Law | https://www.in.gov/sos/elections/voter-information/photo-id-law/ | Indiana Secretary of State | `verified` | Published `expirationRequired: false` |
| Free state ID card for voting | Obtaining a Photo ID | https://www.in.gov/sos/elections/voter-information/photo-id-law/obtaining-a-photo-id/ | Indiana Secretary of State | `verified` | Published $0 fee |
| BMV documents to bring | Obtaining a Photo ID points to https://www.in.gov/bmv/ | Indiana BMV | `verified` | Do not encode as complete requirements |
| Exemptions and provisional ballots | Photo ID Law | https://www.in.gov/sos/elections/voter-information/photo-id-law/ | Indiana Secretary of State | `verified` | Do not encode |

## Source acceptance checklist

- [x] Each encoded source is controlled by the Indiana Secretary of State.
- [x] Exact HTTPS URLs are recorded.
- [x] Verification and review-due dates are recorded.
- [x] An independent reviewer is identified: Luma Luma.
- [x] Ambiguities are left unpublished rather than inferred.
