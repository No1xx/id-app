# Jurisdiction scenario fixtures

Scenario fixtures make each supported jurisdiction’s rule behavior reviewable as documented input → expected-result examples. They are source-controlled test data, not user records.

## File layout

```text
src/lib/domain/scenarios/
├── types.ts
├── scenario-fixtures.test.ts
└── fixtures/
    ├── us-demo.ts
    └── <jurisdiction-slug>.ts
```

One fixture file represents one jurisdiction. Scenario IDs use `<jurisdiction>-<purpose>-<case>`.

## Fixture contract

Each fixture contains:

- a stable ID and plain-language description;
- `RuleInput`: jurisdiction, purpose, possessed identity-document slugs, and possessed supporting-document slugs;
- expected qualification status;
- expected recommended-document slug;
- ordered possessed and missing requirement IDs;
- ordered step statuses;
- expected official-source slug.

The shared test passes every fixture through `evaluateIdPath`. A change to rules, ordering, or scoping must therefore update an explicit reviewed expectation.

## Minimum cases for a real pilot

Add at least:

1. no identity or supporting documents;
2. one case for every accepted identity document;
3. prerequisites complete for the recommended document;
4. one below and one at each OR or one-of-N threshold;
5. applicable national identification present;
6. an irrelevant state-specific document absent from available choices;
7. any documented exception that the current engine can represent safely.

Do not encode an exception the engine cannot model. Leave the rule unpublished and document the gap instead.
