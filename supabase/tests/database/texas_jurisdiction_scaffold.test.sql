begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(8);

select has_column('public', 'jurisdictions', 'coverage_status', 'jurisdictions track coverage lifecycle status');
select has_column('public', 'jurisdictions', 'is_demo', 'jurisdictions distinguish demo and production data');

select results_eq(
  $$select code, coverage_status, is_demo, is_active from public.jurisdictions where slug = 'us-tx'$$,
  $$values ('TX'::text, 'research'::text, false, false)$$,
  'Texas exists only as an inactive research scaffold'
);

select results_eq(
  $$select count(*) from public.jurisdictions where slug in ('us-tx', 'us-demo')$$,
  array[2::bigint],
  'Texas and Demo State remain distinct records'
);

select throws_ok(
  $$insert into public.jurisdictions (slug, level, code, name, coverage_status) values ('pgtap-invalid-status', 'state', 'IS', 'Invalid Status', 'invented')$$,
  '23514',
  null,
  'unknown coverage statuses are rejected'
);

select throws_ok(
  $$insert into public.jurisdictions (slug, level, code, name, coverage_status, is_active) values ('pgtap-active-research', 'state', 'AR', 'Active Research', 'research', true)$$,
  '23514',
  null,
  'research jurisdictions cannot be public-active'
);

set local role anon;

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-tx'$$,
  array[0::bigint],
  'the publishable role cannot read research-only Texas'
);

select results_eq(
  $$select count(*) from public.jurisdictions where slug = 'us-demo'$$,
  array[1::bigint],
  'the explicit demo jurisdiction remains readable until production coverage is published'
);

select * from finish();
rollback;
