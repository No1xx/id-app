begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(14);

select has_column(
  'public',
  'purpose_rules',
  'obtain_guidance',
  'purpose rules can store sourced obtain-path guidance'
);

select results_eq(
  $$select code, coverage_status, is_demo, is_active from public.jurisdictions where slug = 'us-in'$$,
  $$values ('IN'::text, 'review'::text, false, false)$$,
  'Indiana exists as an inactive review scaffold'
);

select results_eq(
  $$select count(*) from public.purpose_rules rule
    join public.jurisdictions jurisdiction on jurisdiction.id = rule.jurisdiction_id
    where jurisdiction.slug = 'us-in'
      and rule.is_published = false
      and rule.is_demo = false$$,
  array[1::bigint],
  'Indiana has exactly one unpublished, non-demo purpose rule'
);

select results_eq(
  $$select count(*) from public.purpose_rules rule
    join public.jurisdictions jurisdiction on jurisdiction.id = rule.jurisdiction_id
    where jurisdiction.slug = 'us-in' and rule.is_published$$,
  array[0::bigint],
  'Indiana has no published purpose rules'
);

select results_eq(
  $$select expired_acceptance, expired_after_date
    from public.purpose_rules
    where slug = 'us-in-voting-photo-id-rule'$$,
  $$values ('after_stated_date'::text, '2024-11-05'::date)$$,
  'the unpublished Indiana rule encodes the SOS last-general-election date'
);

select results_eq(
  $$select count(*) from public.purpose_rule_accepted_documents accepted
    join public.purpose_rules rule on rule.id = accepted.purpose_rule_id
    where rule.slug = 'us-in-voting-photo-id-rule'$$,
  array[4::bigint],
  'the unpublished Indiana rule lists four accepted documents'
);

select results_eq(
  $$select amount_cents, is_current from public.fees fee
    join public.identity_documents document on document.id = fee.identity_document_id
    where document.slug = 'us-in-photo-id'$$,
  $$values (0::bigint, false)$$,
  'the Indiana photo ID voting fee is encoded as $0 and not current'
);

select results_eq(
  $$select count(*) from public.official_sources
    where slug in ('us-in-sos-photo-id-law', 'us-in-sos-obtaining-photo-id')
      and is_published = false
      and verification_status = 'needs_review'$$,
  array[2::bigint],
  'Indiana SOS sources exist as unpublished needs-review drafts'
);

set local role anon;

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-in'$$,
  array[0::bigint],
  'the publishable role cannot read review-only Indiana'
);

select results_eq(
  $$select count(*) from public.purpose_rules where slug = 'us-in-voting-photo-id-rule'$$,
  array[0::bigint],
  'the publishable role cannot read the unpublished Indiana rule'
);

select results_eq(
  $$select count(*) from public.identity_documents
    where slug in ('us-in-driver-license', 'us-in-photo-id', 'us-in-military-id')$$,
  array[0::bigint],
  'the publishable role cannot read unpublished Indiana identity documents'
);

select results_eq(
  $$select count(*) from public.official_sources
    where slug in ('us-in-sos-photo-id-law', 'us-in-sos-obtaining-photo-id')$$,
  array[0::bigint],
  'the publishable role cannot read unpublished Indiana sources'
);

select results_eq(
  $$select count(*) from public.fees fee
    join public.identity_documents document on document.id = fee.identity_document_id
    where document.slug = 'us-in-photo-id'$$,
  array[0::bigint],
  'the publishable role cannot read the unpublished Indiana fee'
);

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-tx'$$,
  array[0::bigint],
  'Texas remains hidden from the publishable role'
);

select * from finish();
rollback;
