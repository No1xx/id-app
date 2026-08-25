-- Indiana unpublished voting draft.
-- Row-for-row with src/lib/data/jurisdictions/packages/indiana.ts.
-- Do not activate the jurisdiction, publish sources or rules, or mark them
-- verified. Independent review is still required.

alter table public.purpose_rules
  add column if not exists obtain_guidance text;

do $$
begin
  if not exists (select 1 from public.jurisdictions where slug = 'us-in') then
    raise exception 'Indiana jurisdiction scaffold is required before the unpublished voting draft.';
  end if;
end $$;

update public.jurisdictions
set coverage_status = 'review'
where slug = 'us-in'
  and is_active = false
  and is_demo = false;

insert into public.issuing_agencies (
  slug, jurisdiction_id, name, short_name, website_url, is_active
)
select
  'us-in-sos', id, 'Indiana Secretary of State', 'IN SOS',
  'https://www.in.gov/sos/elections/', false
from public.jurisdictions
where slug = 'us-in';

insert into public.issuing_agencies (
  slug, jurisdiction_id, name, short_name, website_url, is_active
)
select
  'us-in-bmv', id, 'Indiana Bureau of Motor Vehicles', 'IN BMV',
  'https://www.in.gov/bmv/', false
from public.jurisdictions
where slug = 'us-in';

insert into public.identity_documents (
  slug, jurisdiction_id, issuing_agency_id, name, description,
  expiration_required, is_active
)
select
  'us-in-driver-license',
  jurisdiction.id,
  agency.id,
  'Indiana driver''s license',
  'A photo driver''s license issued by the State of Indiana.',
  true,
  false
from public.jurisdictions jurisdiction
join public.issuing_agencies agency on agency.slug = 'us-in-bmv'
where jurisdiction.slug = 'us-in';

insert into public.identity_documents (
  slug, jurisdiction_id, issuing_agency_id, name, description,
  expiration_required, is_active
)
select
  'us-in-photo-id',
  jurisdiction.id,
  agency.id,
  'Indiana photo ID card',
  'A non-driver photo identification card issued by the Indiana BMV.',
  true,
  false
from public.jurisdictions jurisdiction
join public.issuing_agencies agency on agency.slug = 'us-in-bmv'
where jurisdiction.slug = 'us-in';

insert into public.identity_documents (
  slug, jurisdiction_id, issuing_agency_id, name, description,
  expiration_required, is_active
)
select
  'us-in-military-id',
  id,
  null,
  'U.S. or Indiana military, veteran, or tribal photo ID',
  $military$A photo ID issued by the U.S. Department of Defense, a uniformed service, the Merchant Marine, Veterans Affairs, the Indiana National Guard, or a federally recognized Native American Indian tribe or band. The Secretary of State says these IDs are not required to have an expiration date.$military$,
  false,
  false
from public.jurisdictions
where slug = 'us';

insert into public.official_sources (
  slug, issuing_agency_id, title, url, issuing_authority,
  effective_date, last_verified_date, review_due_date,
  verification_status, is_demo, is_published
)
select
  'us-in-sos-photo-id-law',
  id,
  'Indiana Secretary of State — Photo ID Law',
  'https://www.in.gov/sos/elections/voter-information/photo-id-law/',
  'Indiana Secretary of State',
  null,
  null,
  null,
  'needs_review',
  false,
  false
from public.issuing_agencies
where slug = 'us-in-sos';

insert into public.official_sources (
  slug, issuing_agency_id, title, url, issuing_authority,
  effective_date, last_verified_date, review_due_date,
  verification_status, is_demo, is_published
)
select
  'us-in-sos-obtaining-photo-id',
  id,
  'Indiana Secretary of State — Obtaining a Photo ID',
  'https://www.in.gov/sos/elections/voter-information/photo-id-law/obtaining-a-photo-id/',
  'Indiana Secretary of State',
  null,
  null,
  null,
  'needs_review',
  false,
  false
from public.issuing_agencies
where slug = 'us-in-sos';

insert into public.purpose_rules (
  slug, jurisdiction_id, purpose_id, recommended_identity_document_id,
  official_source_id, priority, expired_acceptance, expired_after_date,
  obtain_guidance, is_demo, is_published
)
select
  'us-in-voting-photo-id-rule',
  jurisdiction.id,
  purpose.id,
  document.id,
  source.id,
  1,
  'after_stated_date',
  '2024-11-05',
  $guidance$Go to any Indiana BMV license branch and say you need the ID for voting. The Secretary of State says Public Law 109-2005 requires the BMV to issue an Indiana state ID card free for that purpose. Temporary ID cards given until the permanent card arrives by mail are acceptable for voting. Ask the BMV which documents to bring; that list is not encoded here.$guidance$,
  false,
  false
from public.jurisdictions jurisdiction
cross join public.purposes purpose
cross join public.identity_documents document
cross join public.official_sources source
where jurisdiction.slug = 'us-in'
  and purpose.slug = 'voting'
  and document.slug = 'us-in-photo-id'
  and source.slug = 'us-in-sos-photo-id-law';

insert into public.purpose_rule_accepted_documents (purpose_rule_id, identity_document_id)
select rule.id, document.id
from public.purpose_rules rule
cross join public.identity_documents document
where rule.slug = 'us-in-voting-photo-id-rule'
  and document.slug in (
    'us-in-driver-license',
    'us-in-photo-id',
    'us-in-military-id',
    'passport'
  );

insert into public.fees (
  document_kind, identity_document_id, jurisdiction_id, amount_cents,
  currency_code, description, effective_date, official_source_id, is_current
)
select
  'identity',
  document.id,
  jurisdiction.id,
  0,
  'USD',
  $fee$Secretary of State: Public Law 109-2005 requires the BMV to issue an Indiana state ID card free for voting purposes. Confirm current BMV process on the official source.$fee$,
  null,
  source.id,
  false
from public.identity_documents document
cross join public.jurisdictions jurisdiction
cross join public.official_sources source
where document.slug = 'us-in-photo-id'
  and jurisdiction.slug = 'us-in'
  and source.slug = 'us-in-sos-obtaining-photo-id';

do $$
begin
  if not exists (
    select 1
    from public.purpose_rules
    where slug = 'us-in-voting-photo-id-rule'
      and is_published = false
      and is_demo = false
  ) then
    raise exception 'Failed to insert the unpublished Indiana voting draft.';
  end if;
end $$;
