begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(14);

select has_column(
  'public',
  'official_sources',
  'review_due_date',
  'official sources track a review due date'
);

select has_column(
  'public',
  'purpose_rules',
  'is_demo',
  'purpose rules distinguish demo and production data'
);

select results_eq(
  $$select is_demo from public.purpose_rules where slug = 'demo-voting-rule'$$,
  array[true],
  'the existing fictional rule is explicitly classified as demo'
);

select throws_ok(
  $$update public.purpose_rules set is_demo = false where slug = 'demo-voting-rule'$$,
  'P0001',
  'Published production rules require a verified, non-demo source.',
  'a demo source cannot back a production rule'
);

select throws_ok(
  $$update public.official_sources set is_published = false where slug = 'demo-voting-source'$$,
  'P0001',
  'Unpublish dependent purpose rules before changing their source publication or verification state.',
  'a source cannot be unpublished while a published rule depends on it'
);

select lives_ok(
  $$
    insert into public.official_sources (
      slug, issuing_agency_id, title, url, issuing_authority,
      verification_status, is_demo, is_published
    )
    select
      'pgtap-needs-review-source', id, 'pgTAP needs-review source',
      'https://example.gov/pgtap-needs-review-source', 'pgTAP Authority',
      'needs_review', false, false
    from public.issuing_agencies
    where slug = 'demo-dmv'
  $$,
  'a needs-review source can be retained as an unpublished draft'
);

select throws_ok(
  $$
    insert into public.purpose_rules (
      slug, jurisdiction_id, purpose_id, recommended_identity_document_id,
      official_source_id, priority, is_demo, is_published
    )
    select
      'pgtap-unverified-rule', jurisdiction.id, purpose.id, document.id,
      source.id, 50, false, true
    from public.jurisdictions jurisdiction
    cross join public.purposes purpose
    cross join public.identity_documents document
    cross join public.official_sources source
    where jurisdiction.slug = 'us-demo'
      and purpose.slug = 'voting'
      and document.slug = 'driver-license'
      and source.slug = 'pgtap-needs-review-source'
  $$,
  'P0001',
  'Published purpose rules require a published official source.',
  'a needs-review source cannot back a published production rule'
);

select lives_ok(
  $$
    insert into public.official_sources (
      slug, issuing_agency_id, title, url, issuing_authority,
      last_verified_date, review_due_date, verification_status, is_demo, is_published
    )
    select
      'pgtap-current-source', id, 'pgTAP current source',
      'https://example.gov/pgtap-current-source', 'pgTAP Authority',
      current_date, current_date + 30, 'verified', false, true
    from public.issuing_agencies
    where slug = 'demo-dmv'
  $$,
  'a current verified production source can be published'
);

select lives_ok(
  $$
    insert into public.purpose_rules (
      slug, jurisdiction_id, purpose_id, recommended_identity_document_id,
      official_source_id, priority, is_demo, is_published
    )
    select
      'pgtap-verified-rule', jurisdiction.id, purpose.id, document.id,
      source.id, 50, false, true
    from public.jurisdictions jurisdiction
    cross join public.purposes purpose
    cross join public.identity_documents document
    cross join public.official_sources source
    where jurisdiction.slug = 'us-demo'
      and purpose.slug = 'voting'
      and document.slug = 'driver-license'
      and source.slug = 'pgtap-current-source'
  $$,
  'a production rule can use a current verified production source'
);

select throws_ok(
  $$
    update public.official_sources
    set verification_status = 'stale', is_published = false
    where slug = 'pgtap-current-source'
  $$,
  'P0001',
  'Unpublish dependent purpose rules before changing their source publication or verification state.',
  'a source cannot become stale while a published rule depends on it'
);

select lives_ok(
  $$update public.purpose_rules set is_published = false where slug = 'pgtap-verified-rule'$$,
  'a production rule can be explicitly withdrawn before its source'
);

select lives_ok(
  $$
    update public.official_sources
    set verification_status = 'stale', is_published = false
    where slug = 'pgtap-current-source'
  $$,
  'a withdrawn source can be marked stale after dependent rules are unpublished'
);

set local role anon;

select results_eq(
  $$select count(*) from public.purpose_rules where slug = 'pgtap-verified-rule'$$,
  array[0::bigint],
  'the publishable role cannot read a withdrawn rule'
);

select results_eq(
  $$select count(*) from public.official_sources where slug = 'pgtap-current-source'$$,
  array[0::bigint],
  'the publishable role cannot read a withdrawn stale source'
);

select * from finish();
rollback;
