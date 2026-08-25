-- Publish the owner-reviewed Indiana voting draft.
-- Encoded facts were checked against the live Indiana SOS Photo ID Law and
-- Obtaining a Photo ID pages on 2026-08-25. Reviewer: Luma Luma.
-- Review due 2026-11-02: the encoded last-general-election date changes at
-- the November 3, 2026 general election.
-- Intentionally not published: BMV application document lists, exemptions,
-- and provisional-ballot follow-up.

do $$
begin
  if not exists (
    select 1
    from public.purpose_rules
    where slug = 'us-in-voting-photo-id-rule'
      and is_published = false
      and is_demo = false
  ) then
    raise exception 'The unpublished Indiana voting draft is required before publication.';
  end if;
end $$;

update public.issuing_agencies
set is_active = true
where slug in ('us-in-sos', 'us-in-bmv')
  and is_active = false;

update public.identity_documents
set is_active = true
where slug in ('us-in-driver-license', 'us-in-photo-id', 'us-in-military-id')
  and is_active = false;

update public.official_sources
set
  verification_status = 'verified',
  last_verified_date = '2026-08-25',
  review_due_date = '2026-11-02',
  is_published = true
where slug in ('us-in-sos-photo-id-law', 'us-in-sos-obtaining-photo-id')
  and is_demo = false
  and is_published = false;

update public.fees
set is_current = true
where identity_document_id = (select id from public.identity_documents where slug = 'us-in-photo-id')
  and is_current = false;

update public.purpose_rules
set is_published = true
where slug = 'us-in-voting-photo-id-rule'
  and is_demo = false
  and is_published = false;

update public.jurisdictions
set coverage_status = 'published',
    is_active = true
where slug = 'us-in'
  and is_demo = false;

do $$
begin
  if not exists (
    select 1
    from public.purpose_rules rule
    join public.official_sources source on source.id = rule.official_source_id
    join public.jurisdictions jurisdiction on jurisdiction.id = rule.jurisdiction_id
    where rule.slug = 'us-in-voting-photo-id-rule'
      and rule.is_published
      and not rule.is_demo
      and source.is_published
      and source.verification_status = 'verified'
      and jurisdiction.is_active
      and jurisdiction.coverage_status = 'published'
  ) then
    raise exception 'Indiana voting publication did not leave a published, verified, active rule.';
  end if;
end $$;
