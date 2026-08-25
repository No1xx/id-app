# Indiana publication readiness

Decision: **NOT READY — publication is blocked**  
Report date: 2026-08-25  
Indiana coverage remains: inactive `research`

## Readiness gates

| Gate | Status | Evidence |
| --- | --- | --- |
| Package validation | Passes for the unpublished research draft | `npm run validate:data` |
| Indiana public result scenarios | Blocked | Only the safe unsupported fixture is production-facing |
| Draft engine scenarios | Research-only | Unpublished catalog conversion tests; not a production catalog |
| Database | Scaffold only | Inactive jurisdiction; zero purpose rules |
| Source freshness | Blocked | No verification date or review due date |
| Independent reviewer | Missing | Verification record `reviewedBy` is null |

Publication must not occur until an independent reviewer completes `docs/verifications/us-in-voting.md` and a separate, explicitly approved migration publishes eligible records.
