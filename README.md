# IDRoute MVP

IDRoute is independent navigation software that maps:

**Location → listed identification → documents on hand → missing requirements → sourced route → official source**

The MVP is nonpartisan, does not assess legal voting eligibility, and never asks for document numbers or uploads. Questionnaire answers stay in the browser’s in-memory flow state and are not written to Supabase.

IDRoute is not a government agency. If a fact is not backed by a published, reviewed official source, the product shows an unavailable state instead of guessing.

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

The migration explicitly grants read-only Data API access to `anon` and `authenticated`, enables RLS on every public table, and adds SELECT policies for published reference rows. Rule-adjacent tables (requirement groups, requirements, dependencies, and fees) are readable only when they belong to a published, currently eligible purpose rule. Do not use a secret or `service_role` key in the frontend.

## Commands

```bash
npm test
npm run validate:data
npm run test:db
npm run lint
npm run build
```

## Architecture

- `src/lib/domain/rules-engine.ts` contains the UI-independent rules/path engine, including ranked routes and document status (current / expired / not sure).
- `src/lib/data/catalog.ts` maps normalized Supabase tables into the domain catalog.
- `src/lib/data/demo-catalog.ts` is the local-development-only fallback dataset.
- `src/lib/data/jurisdictions/packages` contains complete, reviewable jurisdiction packages.
- `src/app/(flow)` contains the questionnaire routes and shared state boundary.
- `src/app/privacy/page.tsx` states what IDRoute does not collect.
- `supabase/migrations` contains the normalized PostgreSQL schema, indexes, RLS, grants, and demo seed.

## Pilot data governance

- [Jurisdiction data-entry procedure](docs/jurisdiction-data-entry.md)
- [Published-rule verification checklist](docs/rule-verification-checklist.md)
- [Coverage promotion and withdrawal](docs/coverage-lifecycle.md)
- [Indiana source inventory](docs/indiana/source-inventory.md)
- [Indiana publication readiness](docs/indiana/publication-readiness.md)
- [Texas source inventory](docs/texas/source-inventory.md)

Indiana and Texas are not mixed with Demo State in production. Indiana is published, owner-reviewed voting coverage from official SOS pages; remaining gaps (BMV application lists, exemptions, provisional-ballot cure) stay unpublished. Texas remains empty `research`. Production rules cannot be published unless their official source is published, verified, non-demo, and within its review window.
