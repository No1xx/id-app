# Jurisdiction data-entry procedure

Use this procedure for each Pilot State v1 jurisdiction. Do not add a second real jurisdiction until the first pilot has completed verification, scenario testing, and a production review.

All reference-data changes start as a complete, reviewable TypeScript package under `src/lib/data/jurisdictions/packages/`. A reviewed Supabase migration is generated only after `npm run validate:data` passes. The browser remains read-only and must never receive a secret or `service_role` key.

The package is the review boundary. It contains jurisdiction metadata, agencies, identity and supporting documents, official sources, purpose rules, accepted documents, requirement groups, ordered requirements, fees, verification metadata, and scenarios—even when some arrays are intentionally empty.

## Reference-data lifecycle

| State | Meaning | Publicly eligible? |
| --- | --- | --- |
| `draft` | Research or data entry is incomplete. | No |
| `needs_review` | Entry is ready for, or has failed, independent review. | No |
| `verified` | A reviewer confirmed the rule and its source, and review dates are current. | Yes, after explicit publication |
| `stale` | The review window expired or the authority changed the source. | No |
| `demo_unverified` | Fictional sample data only. Requires `is_demo = true`. | Demo mode only |

A verified production source also needs `last_verified_date`, `review_due_date`, and `is_published = true`. A production rule needs `is_demo = false`. Demo and production records cannot be mixed.

The official source is the lifecycle anchor for its dependent rules; rules do not duplicate the verification status. An unpublished rule backed by a `draft`, `needs_review`, or `stale` source shares that state.

When production coverage is activated, the catalog suppresses Demo State even if the production jurisdiction has no eligible rule. That state produces a safe unavailable result and never falls back to fictional data.

## 1. Open a jurisdiction change

1. Create a branch named `codex/pilot-<jurisdiction-slug>`.
2. Copy [the verification template](templates/rule-verification.md) into `docs/verifications/<jurisdiction-slug>-<purpose-slug>.md`.
3. Record the jurisdiction, purpose, researcher, reviewer, and proposed review window before entering data.
4. Use lowercase, globally unique slugs. State slugs use `us-<postal-code-lowercase>`; subordinate and document slugs must remain unambiguous across the catalog.

## 2. Research only authoritative sources

1. Use a page or document controlled by the government authority responsible for the requirement.
2. Record the exact HTTPS URL, page title, issuing authority, effective date when stated, and access date.
3. Capture ambiguity, exceptions, alternative paths, and conflicts in the verification document. Do not resolve ambiguity by guessing.
4. If the authoritative source is unavailable, contradictory, or unclear, keep the source `needs_review` and the rule unpublished.

## 3. Enter and validate the review package

1. Copy `src/lib/data/jurisdictions/packages/texas.ts` to a new state package.
2. Fill every package section explicitly. Use empty arrays instead of omitting categories.
3. Keep `coverageStatus` at `research` or `review`, with `isActive: false`.
4. Add verification metadata to every rule, including drafts.
5. Add at least one scenario with an explicit expected `result` or `unsupported` outcome.
6. Run `npm run validate:data` before writing SQL.

The validator rejects missing source references, duplicate slugs, invalid jurisdictions, production rules backed by demo sources, missing rule verification, incomplete requirement groups, invalid accepted-document relationships, and scenarios without expected results.

Texas remains an empty research scaffold. Indiana contains an unpublished SOS transcription in review and must stay inactive until independent review.


## 4. Create draft migration data

Create a migration with `supabase migration new pilot_<jurisdiction>_<purpose>`. Enter records in dependency order:

1. jurisdiction and issuing agencies;
2. identity and supporting document definitions;
3. official sources;
4. requirement groups and ordered requirements;
5. purpose rules and accepted documents;
6. optional fees or dependencies only when the same verification process supports them.

During drafting:

- keep new jurisdictions, agencies, documents, requirement groups, and requirements inactive;
- set the official source to `verification_status = 'draft'` and `is_published = false`;
- set the purpose rule to `is_published = false` and `is_demo = false`;
- assign every group and requirement an explicit `sort_order`;
- use `and`, `or`, and `one_of_n` literally—priority chooses a recommended rule and is not a shortest-path calculation;
- do not add personal data, questionnaire answers, document numbers, images, or uploads.

## 5. Add scenario fixtures

Create `src/lib/domain/scenarios/fixtures/<jurisdiction-slug>.ts` using the documented [scenario fixture format](scenario-testing.md). Include boundary cases for each accepted document and each requirement operator. Fixtures must use synthetic yes/no inputs only.

## 6. Verify the rule

Complete every item in [the rule verification checklist](rule-verification-checklist.md). A production rule must have a preparer and an independent reviewer. Any unresolved item leaves the source `needs_review` and the rule unpublished.

Set a review window appropriate to the source and election calendar. `review_due_date` is mandatory; document the reason for the chosen date. The system will hide an expired production source and its rules even if a stale-status update was missed.

## 7. Publish atomically

In one reviewed migration transaction:

1. activate the jurisdiction, agencies, documents, groups, and requirements;
2. update the source to `verified`, set `last_verified_date` and `review_due_date`, and publish it;
3. ensure accepted-document rows and scenario fixtures are complete;
4. publish the production rule last.

Database triggers reject a published rule whose source is unpublished, demo, unverified, or outside its review window.

## 8. Verify after migration

1. Run `npm run validate:data`, `npm test`, `npm run test:db`, `npm run lint`, and `npm run build`.
2. Query the new rule and source with the Supabase publishable role and confirm only intended published rows are readable.
3. Run Supabase security and performance advisors.
4. Exercise every scenario fixture and manually check the generated source link.
5. Confirm no secret or `service_role` key appears in tracked files or browser code.
6. Obtain reviewer approval before merging.

## Changes, review failures, and staleness

Unpublish dependent rules before changing a source away from an eligible state. In one transaction, set `purpose_rules.is_published = false`, then set the source to `needs_review` or `stale` and `is_published = false`. Re-run the full procedure before republishing.
