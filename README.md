# ID App MVP

ID App is a mobile-first guided questionnaire that maps:

**Location → required ID → documents on hand → missing requirements → recommended path → official source**

The MVP is nonpartisan, does not assess legal voting eligibility, and never asks for document numbers or uploads. Questionnaire answers stay in the browser’s in-memory flow state and are not written to Supabase.

## Run locally

```bash
npm install
npm run dev
```

In local development only, the app uses an in-repository fictional “Demo State” catalog when Supabase environment variables are absent. Demo mode is visibly labeled. Production never falls back to sample data, and a configured Supabase load failure shows a safe temporary-unavailability state.

## Connect Supabase

1. Copy `.env.example` to `.env.local` and add the project URL and a **publishable** key.
2. Apply the migrations in `supabase/migrations` to the project in filename order.
3. Restart the Next.js server.

The migration explicitly grants read-only Data API access to `anon` and `authenticated`, enables RLS on every public table, and adds SELECT policies for active/published reference rows. Do not use a secret or `service_role` key in the frontend.

## Commands

```bash
npm test
npm run validate:data
npm run test:db
npm run lint
npm run build
```

## Architecture

- `src/lib/domain/rules-engine.ts` contains the UI-independent rules/path engine.
- `src/lib/data/catalog.ts` maps normalized Supabase tables into the domain catalog.
- `src/lib/data/demo-catalog.ts` is the local-development-only fallback dataset.
- `src/lib/data/jurisdictions/packages` contains complete, reviewable production jurisdiction packages.
- `src/app/(flow)` contains the questionnaire routes and shared state boundary.
- `supabase/migrations` contains the normalized PostgreSQL schema, indexes, RLS, grants, and demo seed.

The schema supports hierarchical jurisdictions, reusable purposes, identity and supporting documents, AND/OR/one-of-N requirement groups, document dependencies, issuing agencies, official-source verification metadata, and fees.

## Pilot State v1 data governance

- [Jurisdiction data-entry procedure](docs/jurisdiction-data-entry.md)
- [Published-rule verification checklist](docs/rule-verification-checklist.md)
- [Scenario fixture format](docs/scenario-testing.md)
- [Rule verification record template](docs/templates/rule-verification.md)
- [Jurisdiction package review](docs/jurisdiction-package-review.md)
- [Coverage promotion and withdrawal](docs/coverage-lifecycle.md)
- [Texas source inventory](docs/texas/source-inventory.md)
- [Texas coverage completeness](docs/texas/coverage-completeness.md)
- [Texas publication readiness](docs/texas/publication-readiness.md)

Texas is present only as an inactive research scaffold. No real voter-identification rules are included yet. Production rules cannot be published unless their official source is published, verified, non-demo, and within its review window. Demo rules and sources remain explicitly labeled and isolated from production validation.
