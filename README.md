# ID App MVP

ID App is a mobile-first guided questionnaire that maps:

**Location → required ID → documents on hand → missing requirements → recommended path → official source**

The MVP is nonpartisan, does not assess legal voting eligibility, and never asks for document numbers or uploads. Questionnaire answers stay in the browser’s in-memory flow state and are not written to Supabase.

## Run locally

```bash
npm install
npm run dev
```

Without Supabase environment variables, the app uses an in-repository fictional “Demo State” catalog. Every demo rule and fee is visibly labeled as unverified sample data.

## Connect Supabase

1. Copy `.env.example` to `.env.local` and add the project URL and a **publishable** key.
2. Apply the migrations in `supabase/migrations` to the project in filename order.
3. Restart the Next.js server.

The migration explicitly grants read-only Data API access to `anon` and `authenticated`, enables RLS on every public table, and adds SELECT policies for active/published reference rows. Do not use a secret or `service_role` key in the frontend.

## Commands

```bash
npm test
npm run lint
npm run build
```

## Architecture

- `src/lib/domain/rules-engine.ts` contains the UI-independent rules/path engine.
- `src/lib/data/catalog.ts` maps normalized Supabase tables into the domain catalog.
- `src/lib/data/demo-catalog.ts` is the matching local fallback dataset.
- `src/app/(flow)` contains the questionnaire routes and shared state boundary.
- `supabase/migrations` contains the normalized PostgreSQL schema, indexes, RLS, grants, and demo seed.

The schema supports hierarchical jurisdictions, reusable purposes, identity and supporting documents, AND/OR/one-of-N requirement groups, document dependencies, issuing agencies, official-source verification metadata, and fees.
