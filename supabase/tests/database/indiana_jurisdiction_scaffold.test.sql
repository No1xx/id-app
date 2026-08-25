begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(4);

select results_eq(
  $$select code, coverage_status, is_demo, is_active from public.jurisdictions where slug = 'us-in'$$,
  $$values ('IN'::text, 'research'::text, false, false)$$,
  'Indiana exists only as an inactive research scaffold'
);

select results_eq(
  $$select count(*) from public.purpose_rules rule
    join public.jurisdictions jurisdiction on jurisdiction.id = rule.jurisdiction_id
    where jurisdiction.slug = 'us-in'$$,
  array[0::bigint],
  'Indiana has no purpose rules in the database'
);

set local role anon;

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-in'$$,
  array[0::bigint],
  'the publishable role cannot read research-only Indiana'
);

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-tx'$$,
  array[0::bigint],
  'Texas remains hidden from the publishable role'
);

select * from finish();
rollback;
