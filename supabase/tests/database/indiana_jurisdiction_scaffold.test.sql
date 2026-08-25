begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(13);

select has_column(
  'public',
  'purpose_rules',
  'obtain_guidance',
  'purpose rules can store sourced obtain-path guidance'
);

select results_eq(
  $$select code, coverage_status, is_demo, is_active from public.jurisdictions where slug = 'us-in'$$,
  $$values ('IN'::text, 'published'::text, false, true)$$,
  'Indiana is an active published jurisdiction'
);

select results_eq(
  $$select is_published, is_demo, expired_acceptance, expired_after_date
    from public.purpose_rules
    where slug = 'us-in-voting-photo-id-rule'$$,
  $$values (true, false, 'after_stated_date'::text, '2024-11-05'::date)$$,
  'the Indiana voting rule is published, non-demo, and encodes the SOS last-general-election date'
);

select results_eq(
  $$select count(*) from public.purpose_rule_accepted_documents accepted
    join public.purpose_rules rule on rule.id = accepted.purpose_rule_id
    where rule.slug = 'us-in-voting-photo-id-rule'$$,
  array[4::bigint],
  'the published Indiana rule lists four accepted documents'
);

select results_eq(
  $$select amount_cents, is_current from public.fees fee
    join public.identity_documents document on document.id = fee.identity_document_id
    where document.slug = 'us-in-photo-id'$$,
  $$values (0::bigint, true)$$,
  'the Indiana photo ID voting fee is encoded as $0 and current'
);

select results_eq(
  $$select count(*) from public.official_sources
    where slug in ('us-in-sos-photo-id-law', 'us-in-sos-obtaining-photo-id')
      and is_published
      and verification_status = 'verified'
      and last_verified_date = '2026-08-25'
      and review_due_date = '2026-11-02'$$,
  array[2::bigint],
  'Indiana SOS sources are published, verified, and inside the review window'
);

set local role anon;

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-in'$$,
  array[1::bigint],
  'the publishable role can read published Indiana'
);

select results_eq(
  $$select count(*) from public.purpose_rules where slug = 'us-in-voting-photo-id-rule'$$,
  array[1::bigint],
  'the publishable role can read the published Indiana rule'
);

select results_eq(
  $$select count(*) from public.identity_documents
    where slug in ('us-in-driver-license', 'us-in-photo-id', 'us-in-military-id')$$,
  array[3::bigint],
  'the publishable role can read published Indiana identity documents'
);

select results_eq(
  $$select count(*) from public.official_sources
    where slug in ('us-in-sos-photo-id-law', 'us-in-sos-obtaining-photo-id')$$,
  array[2::bigint],
  'the publishable role can read published Indiana sources'
);

select results_eq(
  $$select count(*) from public.purpose_rule_accepted_documents accepted
    join public.purpose_rules rule on rule.id = accepted.purpose_rule_id
    where rule.slug = 'us-in-voting-photo-id-rule'$$,
  array[4::bigint],
  'the publishable role can read accepted documents for the published Indiana rule'
);

select results_eq(
  $$select count(*) from public.fees fee
    join public.identity_documents document on document.id = fee.identity_document_id
    where document.slug = 'us-in-photo-id'$$,
  array[1::bigint],
  'the publishable role can read the current Indiana photo ID fee'
);

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-tx'$$,
  array[0::bigint],
  'Texas remains hidden from the publishable role'
);

select * from finish();
rollback;
