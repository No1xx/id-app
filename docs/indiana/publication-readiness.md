# Indiana publication readiness

Decision: **NOT READY — publication is blocked**  
Report date: 2026-08-25  
Indiana coverage remains: inactive `review`

## Readiness gates

| Gate | Status | Evidence |
| --- | --- | --- |
| Package validation | Passes for the unpublished review draft | `npm run validate:data` |
| Indiana public result scenarios | Blocked | The production-facing fixture remains `unsupported` |
| Draft engine scenarios | Review-only | Unpublished catalog conversion tests cover each accepted ID; not a production catalog |
| Database | Unpublished draft rows | Inactive jurisdiction; unpublished sources and rule; `is_current = false` fee; zero published rules |
| Source freshness | Blocked | No verification date or review due date |
| Independent reviewer | Missing | Verification record `reviewedBy` is null |

Publication must not occur until an independent reviewer completes `docs/verifications/us-in-voting.md` and a separate, explicitly approved migration publishes eligible records.
