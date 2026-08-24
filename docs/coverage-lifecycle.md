# Jurisdiction coverage lifecycle

Coverage status is internal workflow metadata. End users see only a usable published result or a safe unavailable state.

| Status | Required database state | Public behavior |
| --- | --- | --- |
| `unsupported` | Inactive; no commitment to coverage. | Not listed. |
| `research` | Inactive; package may be incomplete. | Not listed. |
| `review` | Inactive; complete package under independent review. | Not listed. |
| `published` | Active; eligible rules must pass source and verification invariants. | Listed; valid rules may produce results. |
| `stale` | May remain active to preserve a safe location choice; affected rules/sources are unpublished or hidden. | Listed with a safe unavailable result. |

## Promote research → review

1. Complete every package section and scenario expectation.
2. Set package and jurisdiction coverage statuses to `review`; keep the jurisdiction inactive.
3. Run package, application, and database tests.
4. Obtain an independent review of the package and its verification records.

## Promote review → published

1. Confirm every rule intended for publication has a published, current, verified, non-demo official source.
2. Record preparer/reviewer names, dates, checklist path, and review due date.
3. Apply one reviewed transaction that activates referenced data, publishes sources, publishes rules last, and sets the jurisdiction to active `published` coverage.
4. Verify through the publishable role, run advisors, and run hosted CI.

Publication is allowed to expose a state with no rule only as a deliberate safe-unavailable rollout. It must never cause Demo State to reappear.

## Withdraw stale coverage or a stale rule

In one transaction, unpublish dependent rules first. Then unpublish the source and mark it `stale`. Mark the jurisdiction `stale` if no current rule remains. Keep it active only when the product should show a safe unavailable state; otherwise set it inactive and `unsupported`.

Do not delete historical reference rows. Re-publication requires a new review, current dates, package validation, database tests, and hosted CI.
