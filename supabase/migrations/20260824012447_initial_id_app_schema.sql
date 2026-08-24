-- ID App MVP reference-data schema.
-- The seed rows below are intentionally fictional and unverified demo data.
-- No user questionnaire answers or identity document images are stored.

create table public.jurisdictions (
  id bigint generated always as identity primary key,
  slug text not null unique,
  parent_id bigint references public.jurisdictions(id) on delete restrict,
  level text not null check (level in ('country', 'state', 'county', 'city')),
  code text not null,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint jurisdictions_not_own_parent check (parent_id is null or parent_id <> id)
);

create table public.purposes (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.issuing_agencies (
  id bigint generated always as identity primary key,
  slug text not null unique,
  jurisdiction_id bigint references public.jurisdictions(id) on delete restrict,
  name text not null,
  short_name text not null,
  website_url text not null check (website_url ~ '^https://'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.identity_documents (
  id bigint generated always as identity primary key,
  slug text not null unique,
  jurisdiction_id bigint references public.jurisdictions(id) on delete restrict,
  issuing_agency_id bigint references public.issuing_agencies(id) on delete restrict,
  name text not null,
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.supporting_documents (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  estimated_fee_cents bigint check (estimated_fee_cents is null or estimated_fee_cents >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.official_sources (
  id bigint generated always as identity primary key,
  slug text not null unique,
  issuing_agency_id bigint references public.issuing_agencies(id) on delete restrict,
  title text not null,
  url text not null check (url ~ '^https://'),
  issuing_authority text not null,
  effective_date date,
  last_verified_date date,
  verification_status text not null check (verification_status in ('verified', 'needs_review', 'demo_unverified')),
  is_demo boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint verified_sources_have_date check (verification_status <> 'verified' or last_verified_date is not null),
  constraint demo_sources_are_unverified check (not is_demo or verification_status = 'demo_unverified')
);

create table public.purpose_rules (
  id bigint generated always as identity primary key,
  slug text not null unique,
  jurisdiction_id bigint not null references public.jurisdictions(id) on delete restrict,
  purpose_id bigint not null references public.purposes(id) on delete restrict,
  recommended_identity_document_id bigint not null references public.identity_documents(id) on delete restrict,
  official_source_id bigint not null references public.official_sources(id) on delete restrict,
  priority bigint not null default 100 check (priority >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (jurisdiction_id, purpose_id, recommended_identity_document_id)
);

create table public.purpose_rule_accepted_documents (
  purpose_rule_id bigint not null references public.purpose_rules(id) on delete cascade,
  identity_document_id bigint not null references public.identity_documents(id) on delete restrict,
  primary key (purpose_rule_id, identity_document_id)
);

create table public.requirement_groups (
  id bigint generated always as identity primary key,
  slug text not null unique,
  target_identity_document_id bigint not null references public.identity_documents(id) on delete cascade,
  label text not null,
  operator text not null check (operator in ('and', 'or', 'one_of_n')),
  minimum_required bigint not null default 1 check (minimum_required > 0),
  sort_order bigint not null default 0,
  condition_json jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.document_requirements (
  id bigint generated always as identity primary key,
  slug text not null unique,
  requirement_group_id bigint not null references public.requirement_groups(id) on delete cascade,
  required_document_kind text not null check (required_document_kind in ('identity', 'supporting')),
  required_identity_document_id bigint references public.identity_documents(id) on delete restrict,
  required_supporting_document_id bigint references public.supporting_documents(id) on delete restrict,
  label text not null,
  is_optional boolean not null default false,
  sort_order bigint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint requirement_document_matches_kind check (
    (required_document_kind = 'identity' and required_identity_document_id is not null and required_supporting_document_id is null)
    or
    (required_document_kind = 'supporting' and required_supporting_document_id is not null and required_identity_document_id is null)
  )
);

create table public.document_dependencies (
  id bigint generated always as identity primary key,
  dependent_document_kind text not null check (dependent_document_kind in ('identity', 'supporting')),
  dependent_identity_document_id bigint references public.identity_documents(id) on delete cascade,
  dependent_supporting_document_id bigint references public.supporting_documents(id) on delete cascade,
  prerequisite_document_kind text not null check (prerequisite_document_kind in ('identity', 'supporting')),
  prerequisite_identity_document_id bigint references public.identity_documents(id) on delete restrict,
  prerequisite_supporting_document_id bigint references public.supporting_documents(id) on delete restrict,
  official_source_id bigint references public.official_sources(id) on delete restrict,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint dependency_dependent_matches_kind check (
    (dependent_document_kind = 'identity' and dependent_identity_document_id is not null and dependent_supporting_document_id is null)
    or
    (dependent_document_kind = 'supporting' and dependent_supporting_document_id is not null and dependent_identity_document_id is null)
  ),
  constraint dependency_prerequisite_matches_kind check (
    (prerequisite_document_kind = 'identity' and prerequisite_identity_document_id is not null and prerequisite_supporting_document_id is null)
    or
    (prerequisite_document_kind = 'supporting' and prerequisite_supporting_document_id is not null and prerequisite_identity_document_id is null)
  )
);

create table public.fees (
  id bigint generated always as identity primary key,
  document_kind text not null check (document_kind in ('identity', 'supporting')),
  identity_document_id bigint references public.identity_documents(id) on delete cascade,
  supporting_document_id bigint references public.supporting_documents(id) on delete cascade,
  jurisdiction_id bigint references public.jurisdictions(id) on delete restrict,
  amount_cents bigint not null check (amount_cents >= 0),
  currency_code text not null default 'USD' check (char_length(currency_code) = 3),
  description text not null,
  effective_date date,
  official_source_id bigint references public.official_sources(id) on delete restrict,
  is_current boolean not null default true,
  created_at timestamptz not null default now(),
  constraint fee_document_matches_kind check (
    (document_kind = 'identity' and identity_document_id is not null and supporting_document_id is null)
    or
    (document_kind = 'supporting' and supporting_document_id is not null and identity_document_id is null)
  )
);

-- Foreign keys are not automatically indexed by Postgres.
create index jurisdictions_parent_id_idx on public.jurisdictions(parent_id);
create index issuing_agencies_jurisdiction_id_idx on public.issuing_agencies(jurisdiction_id);
create index identity_documents_jurisdiction_id_idx on public.identity_documents(jurisdiction_id);
create index identity_documents_issuing_agency_id_idx on public.identity_documents(issuing_agency_id);
create index official_sources_issuing_agency_id_idx on public.official_sources(issuing_agency_id);
create index purpose_rules_lookup_idx on public.purpose_rules(jurisdiction_id, purpose_id, is_published, priority);
create index purpose_rules_purpose_id_idx on public.purpose_rules(purpose_id);
create index purpose_rules_recommended_document_id_idx on public.purpose_rules(recommended_identity_document_id);
create index purpose_rules_source_id_idx on public.purpose_rules(official_source_id);
create index accepted_documents_document_id_idx on public.purpose_rule_accepted_documents(identity_document_id);
create index requirement_groups_target_id_idx on public.requirement_groups(target_identity_document_id, is_active, sort_order);
create index document_requirements_group_id_idx on public.document_requirements(requirement_group_id, is_active, sort_order);
create index document_requirements_identity_id_idx on public.document_requirements(required_identity_document_id);
create index document_requirements_supporting_id_idx on public.document_requirements(required_supporting_document_id);
create index dependencies_dependent_identity_idx on public.document_dependencies(dependent_identity_document_id);
create index dependencies_dependent_supporting_idx on public.document_dependencies(dependent_supporting_document_id);
create index dependencies_prerequisite_identity_idx on public.document_dependencies(prerequisite_identity_document_id);
create index dependencies_prerequisite_supporting_idx on public.document_dependencies(prerequisite_supporting_document_id);
create index dependencies_source_id_idx on public.document_dependencies(official_source_id);
create index fees_identity_document_id_idx on public.fees(identity_document_id);
create index fees_supporting_document_id_idx on public.fees(supporting_document_id);
create index fees_jurisdiction_id_idx on public.fees(jurisdiction_id);
create index fees_source_id_idx on public.fees(official_source_id);

-- All public tables are intentionally reference data. RLS is still mandatory on
-- every exposed table, and frontend roles receive SELECT only.
alter table public.jurisdictions enable row level security;
alter table public.purposes enable row level security;
alter table public.issuing_agencies enable row level security;
alter table public.identity_documents enable row level security;
alter table public.supporting_documents enable row level security;
alter table public.official_sources enable row level security;
alter table public.purpose_rules enable row level security;
alter table public.purpose_rule_accepted_documents enable row level security;
alter table public.requirement_groups enable row level security;
alter table public.document_requirements enable row level security;
alter table public.document_dependencies enable row level security;
alter table public.fees enable row level security;

create policy "Reference jurisdictions are publicly readable" on public.jurisdictions for select to anon, authenticated using (is_active);
create policy "Reference purposes are publicly readable" on public.purposes for select to anon, authenticated using (is_active);
create policy "Reference agencies are publicly readable" on public.issuing_agencies for select to anon, authenticated using (is_active);
create policy "Reference identity documents are publicly readable" on public.identity_documents for select to anon, authenticated using (is_active);
create policy "Reference supporting documents are publicly readable" on public.supporting_documents for select to anon, authenticated using (is_active);
create policy "Published sources are publicly readable" on public.official_sources for select to anon, authenticated using (is_published);
create policy "Published purpose rules are publicly readable" on public.purpose_rules for select to anon, authenticated using (is_published);
create policy "Accepted documents are publicly readable" on public.purpose_rule_accepted_documents for select to anon, authenticated using (true);
create policy "Active requirement groups are publicly readable" on public.requirement_groups for select to anon, authenticated using (is_active);
create policy "Active requirements are publicly readable" on public.document_requirements for select to anon, authenticated using (is_active);
create policy "Active dependencies are publicly readable" on public.document_dependencies for select to anon, authenticated using (is_active);
create policy "Current fees are publicly readable" on public.fees for select to anon, authenticated using (is_current);

revoke all on table public.jurisdictions, public.purposes, public.issuing_agencies,
  public.identity_documents, public.supporting_documents, public.official_sources,
  public.purpose_rules, public.purpose_rule_accepted_documents,
  public.requirement_groups, public.document_requirements,
  public.document_dependencies, public.fees from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.jurisdictions, public.purposes, public.issuing_agencies,
  public.identity_documents, public.supporting_documents, public.official_sources,
  public.purpose_rules, public.purpose_rule_accepted_documents,
  public.requirement_groups, public.document_requirements,
  public.document_dependencies, public.fees to anon, authenticated;

-- Fictional pilot seed. Every rule and cost is labeled demo_unverified.
insert into public.jurisdictions (slug, level, code, name)
values ('us', 'country', 'US', 'United States');

insert into public.jurisdictions (slug, parent_id, level, code, name)
select 'us-demo', id, 'state', 'DS', 'Demo State'
from public.jurisdictions where slug = 'us';

insert into public.purposes (slug, name, description)
values ('voting', 'Voting', 'Identification guidance for voting-related requirements.');

insert into public.issuing_agencies (slug, jurisdiction_id, name, short_name, website_url)
select 'demo-dmv', id, 'Demo State Motor Vehicle Agency', 'Demo DMV', 'https://www.usa.gov/state-motor-vehicle-services'
from public.jurisdictions where slug = 'us-demo';

insert into public.identity_documents (slug, jurisdiction_id, issuing_agency_id, name, description)
select seed.slug, jurisdiction.id, agency.id, seed.name, seed.description
from (values
  ('driver-license', 'Driver license', 'A current driver license issued by an accepted authority.'),
  ('state-id', 'State identification card', 'A non-driver photo identification card.'),
  ('election-id', 'Election identification card', 'An election-specific identification document.')
) as seed(slug, name, description)
cross join public.jurisdictions jurisdiction
cross join public.issuing_agencies agency
where jurisdiction.slug = 'us-demo' and agency.slug = 'demo-dmv';

insert into public.identity_documents (slug, jurisdiction_id, name, description)
select 'passport', id, 'U.S. passport', 'A current passport book or card.'
from public.jurisdictions where slug = 'us';

insert into public.supporting_documents (slug, name, description)
values
  ('birth-certificate', 'Birth certificate', 'A certified copy of a birth record.'),
  ('social-security-document', 'Social Security document', 'A document showing a Social Security number.'),
  ('proof-of-residence', 'Proof of residence', 'A document showing a current residential address.'),
  ('citizenship-documentation', 'Citizenship documentation', 'A document that demonstrates citizenship status.');

insert into public.official_sources (slug, issuing_agency_id, title, url, issuing_authority, verification_status, is_demo, is_published)
select 'demo-voting-source', id, 'Sample rule data — replace with a verified state source', 'https://www.usa.gov/voter-id', 'Demo State (sample only)', 'demo_unverified', true, true
from public.issuing_agencies where slug = 'demo-dmv';

insert into public.purpose_rules (slug, jurisdiction_id, purpose_id, recommended_identity_document_id, official_source_id, priority, is_published)
select 'demo-voting-rule', jurisdiction.id, purpose.id, document.id, source.id, 1, true
from public.jurisdictions jurisdiction
cross join public.purposes purpose
cross join public.identity_documents document
cross join public.official_sources source
where jurisdiction.slug = 'us-demo' and purpose.slug = 'voting'
  and document.slug = 'state-id' and source.slug = 'demo-voting-source';

insert into public.purpose_rule_accepted_documents (purpose_rule_id, identity_document_id)
select rule.id, document.id
from public.purpose_rules rule
cross join public.identity_documents document
where rule.slug = 'demo-voting-rule'
  and document.slug in ('driver-license', 'state-id', 'passport', 'election-id');

insert into public.requirement_groups (slug, target_identity_document_id, label, operator, minimum_required, sort_order)
select 'state-id-core-documents', id, 'Sample core documents', 'and', 3, 1
from public.identity_documents where slug = 'state-id';

insert into public.document_requirements (slug, requirement_group_id, required_document_kind, required_supporting_document_id, label, sort_order)
select seed.requirement_slug, requirement_group.id, 'supporting', document.id, document.name, seed.sort_order
from (values
  ('req-birth-certificate', 'birth-certificate', 1),
  ('req-social-security', 'social-security-document', 2),
  ('req-residence', 'proof-of-residence', 3)
) as seed(requirement_slug, document_slug, sort_order)
cross join public.requirement_groups requirement_group
join public.supporting_documents document on document.slug = seed.document_slug
where requirement_group.slug = 'state-id-core-documents';

insert into public.document_dependencies (dependent_document_kind, dependent_identity_document_id, prerequisite_document_kind, prerequisite_supporting_document_id, official_source_id)
select 'identity', dependent.id, 'supporting', prerequisite.id, source.id
from public.identity_documents dependent
cross join public.supporting_documents prerequisite
cross join public.official_sources source
where dependent.slug = 'state-id'
  and prerequisite.slug in ('birth-certificate', 'social-security-document', 'proof-of-residence')
  and source.slug = 'demo-voting-source';

insert into public.fees (document_kind, identity_document_id, jurisdiction_id, amount_cents, description, official_source_id)
select 'identity', document.id, jurisdiction.id, 1000, 'Sample estimated government fee', source.id
from public.identity_documents document
cross join public.jurisdictions jurisdiction
cross join public.official_sources source
where document.slug = 'state-id' and jurisdiction.slug = 'us-demo' and source.slug = 'demo-voting-source';
