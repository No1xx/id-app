begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(6);

select has_column('public', 'identity_documents', 'expiration_required', 'identity documents record whether expiration is required');
select has_column('public', 'purpose_rules', 'expired_acceptance', 'purpose rules record expired-document acceptance policy');

insert into public.identity_documents (slug, jurisdiction_id, issuing_agency_id, name, description, is_active)
select 'pgtap-secret-id', jurisdiction.id, agency.id, 'Unpublished secret ID', 'Must not be readable through unpublished requirements.', true
from public.jurisdictions jurisdiction
cross join public.issuing_agencies agency
where jurisdiction.slug = 'us-demo' and agency.slug = 'demo-dmv';

insert into public.official_sources (
  slug, issuing_agency_id, title, url, issuing_authority, verification_status, is_demo, is_published
)
select
  'pgtap-unpublished-source', id, 'Unpublished source', 'https://example.gov/unpublished', 'pgTAP Authority',
  'needs_review', false, false
from public.issuing_agencies
where slug = 'demo-dmv';

insert into public.purpose_rules (
  slug, jurisdiction_id, purpose_id, recommended_identity_document_id,
  official_source_id, priority, is_demo, is_published
)
select
  'pgtap-unpublished-rule', jurisdiction.id, purpose.id, document.id, source.id, 50, false, false
from public.jurisdictions jurisdiction
cross join public.purposes purpose
cross join public.identity_documents document
cross join public.official_sources source
where jurisdiction.slug = 'us-demo'
  and purpose.slug = 'voting'
  and document.slug = 'pgtap-secret-id'
  and source.slug = 'pgtap-unpublished-source';

insert into public.requirement_groups (slug, target_identity_document_id, label, operator, minimum_required, sort_order, is_active)
select 'pgtap-secret-group', id, 'Unpublished group', 'and', 1, 1, true
from public.identity_documents where slug = 'pgtap-secret-id';

insert into public.fees (document_kind, identity_document_id, jurisdiction_id, amount_cents, description, official_source_id, is_current)
select 'identity', document.id, jurisdiction.id, 9999, 'Unpublished fee', source.id, true
from public.identity_documents document
cross join public.jurisdictions jurisdiction
cross join public.official_sources source
where document.slug = 'pgtap-secret-id'
  and jurisdiction.slug = 'us-demo'
  and source.slug = 'pgtap-unpublished-source';

select results_eq(
  $$select count(*) from public.requirement_groups where slug = 'pgtap-secret-group'$$,
  array[1::bigint],
  'the privileged role can still see unpublished active requirement groups'
);

set local role anon;

select results_eq(
  $$select count(*) from public.requirement_groups where slug = 'pgtap-secret-group'$$,
  array[0::bigint],
  'the publishable role cannot read requirement groups for an unpublished rule'
);

select results_eq(
  $$select count(*) from public.fees where description = 'Unpublished fee'$$,
  array[0::bigint],
  'the publishable role cannot read fees for an unpublished rule'
);

select results_eq(
  $$select count(*) from public.requirement_groups where slug = 'state-id-core-documents'$$,
  array[1::bigint],
  'requirement groups for the published demo rule remain readable'
);

select * from finish();
rollback;
