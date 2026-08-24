# Published-rule verification checklist

Complete a copy of [the verification template](templates/rule-verification.md) for every jurisdiction-and-purpose rule. Every box is required for a production publication.

## Scope and authority

- [ ] Jurisdiction and purpose identifiers match the intended coverage.
- [ ] The source is controlled by the responsible government authority.
- [ ] The HTTPS URL opens directly and the title and issuing authority are recorded accurately.
- [ ] Effective dates, election-specific dates, exceptions, and superseding notices were checked.
- [ ] Any conflict with another official source is resolved and documented.

## Rule transcription

- [ ] Every accepted identity document is present; no unsupported document was added.
- [ ] State-specific documents belong to the selected jurisdiction, while applicable national documents are scoped to an ancestor jurisdiction.
- [ ] The recommended document is supported by the source and selected by rule priority, without claiming objective shortest or easiest status.
- [ ] Every requirement group uses the correct `and`, `or`, or `one_of_n` operator and minimum.
- [ ] Every group and requirement has explicit, deterministic `sort_order` values.
- [ ] Fees and dependencies are omitted unless an official source supports them.

## Verification state

- [ ] The source is `is_demo = false` and the rule is `is_demo = false`.
- [ ] The source is marked `verified` only after independent review.
- [ ] `last_verified_date` is the actual review date.
- [ ] `review_due_date` is present, not expired, and its chosen interval is explained.
- [ ] The source is published before the rule is published.
- [ ] Draft, needs-review, stale, or demo sources are not used by a production rule.

## Scenario coverage

- [ ] A no-documents case produces the expected recommendation and missing requirements.
- [ ] Each accepted identity document produces the expected already-qualified result.
- [ ] AND, OR, and one-of-N boundaries are covered when used.
- [ ] A national ID is included when applicable and another jurisdiction’s state ID is excluded.
- [ ] Expected source, recommendation, missing requirements, and step statuses are asserted.

## Privacy, safety, and release

- [ ] Fixtures contain synthetic yes/no possession states only.
- [ ] No document numbers, uploads, questionnaire persistence, auth, payments, or assistance features were added.
- [ ] Supabase remains SELECT-only for `anon` and `authenticated`; all public tables retain RLS.
- [ ] No secret or `service_role` key is tracked or exposed to browser code.
- [ ] Tests, lint, build, hosted CI, publishable-role queries, and Supabase advisors pass.
- [ ] Preparer and independent reviewer have signed the verification record.
