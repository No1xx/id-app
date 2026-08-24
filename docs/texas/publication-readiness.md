# Texas Verified Data v1 publication readiness

Decision: **NOT READY — publication migration is blocked**  
Report date: 2026-08-24  
Texas coverage remains: inactive `research`

## Readiness gates

| Gate | Status | Evidence |
| --- | --- | --- |
| Package validation | Passes for the empty research scaffold | `npm run validate:data` |
| Texas result scenarios | Blocked | Only the safe unsupported fixture is sourceable |
| Generic scenario tests | Pass | Synthetic/demo tests cover path, scoping, stale, withdrawal, incomplete-data, and answer-reset behavior |
| Database invariants | Pass | pgTAP verifies publication/source lifecycle and inactive Texas RLS behavior |
| Source freshness | Blocked | No reviewed source, verification date, or review due date supplied |
| Verification checklist | Incomplete | No preparer, independent reviewer, or eligible source mapping |
| Unresolved research items | Blocking | See `coverage-completeness.md` |

## Exact records that would become publicly readable

**None.** This phase does not create a data-entry migration or a publication migration. Texas remains hidden by RLS because `is_active = false` and `coverage_status = 'research'`.

## Requirements before a separate promotion migration

1. Supply the reviewed Texas source packet and completed verification record.
2. Complete every applicable source-inventory row.
3. Enter only mapped records in the Texas TypeScript package.
4. Add Texas-specific expected-result scenarios for every encoded path.
5. Pass package, application, and database tests with current source dates.
6. Review the exact draft-data migration and public-readable record list.
7. Create a separate, explicitly approved migration to activate `published` coverage and publish eligible records.
