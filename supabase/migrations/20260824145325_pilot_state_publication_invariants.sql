-- Pilot State v1 publication lifecycle and cross-table validation.
-- This migration adds no real jurisdiction or voter-identification data.

alter table public.official_sources
  add column review_due_date date;

alter table public.official_sources
  drop constraint official_sources_verification_status_check,
  drop constraint verified_sources_have_date,
  drop constraint demo_sources_are_unverified;

alter table public.official_sources
  add constraint official_sources_verification_status_check
    check (verification_status in ('draft', 'needs_review', 'verified', 'stale', 'demo_unverified')),
  add constraint official_sources_demo_status_consistent
    check (is_demo = (verification_status = 'demo_unverified')),
  add constraint official_sources_verified_dates_present
    check (verification_status <> 'verified' or (last_verified_date is not null and review_due_date is not null)),
  add constraint official_sources_stale_date_present
    check (verification_status <> 'stale' or last_verified_date is not null),
  add constraint official_sources_review_window_valid
    check (review_due_date is null or (last_verified_date is not null and review_due_date >= last_verified_date)),
  add constraint official_sources_published_status_eligible
    check (
      not is_published
      or (is_demo and verification_status = 'demo_unverified')
      or (not is_demo and verification_status = 'verified' and last_verified_date is not null and review_due_date is not null)
    );

alter table public.purpose_rules
  add column is_demo boolean not null default false;

update public.purpose_rules rule
set is_demo = source.is_demo
from public.official_sources source
where source.id = rule.official_source_id;

create or replace function public.validate_purpose_rule_publication()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  source_is_demo boolean;
  source_is_published boolean;
  source_status text;
  source_review_due_date date;
begin
  if not new.is_published then
    return new;
  end if;

  select source.is_demo, source.is_published, source.verification_status, source.review_due_date
  into source_is_demo, source_is_published, source_status, source_review_due_date
  from public.official_sources source
  where source.id = new.official_source_id;

  if not found or not source_is_published then
    raise exception 'Published purpose rules require a published official source.';
  end if;

  if new.is_demo then
    if not source_is_demo or source_status <> 'demo_unverified' then
      raise exception 'Published demo rules require a demo_unverified source.';
    end if;
  elsif source_is_demo or source_status <> 'verified' then
    raise exception 'Published production rules require a verified, non-demo source.';
  elsif source_review_due_date is null or source_review_due_date < current_date then
    raise exception 'Published production rules require a current source review window.';
  end if;

  return new;
end;
$$;

create trigger validate_purpose_rule_publication_before_write
before insert or update of official_source_id, is_demo, is_published
on public.purpose_rules
for each row execute function public.validate_purpose_rule_publication();

create or replace function public.validate_official_source_publication()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.is_published and not new.is_demo
    and (new.verification_status <> 'verified' or new.review_due_date is null or new.review_due_date < current_date) then
    raise exception 'Published production sources must be verified and within their review window.';
  end if;

  if exists (
    select 1
    from public.purpose_rules rule
    where rule.official_source_id = new.id
      and rule.is_published
      and (
        not new.is_published
        or (rule.is_demo and (not new.is_demo or new.verification_status <> 'demo_unverified'))
        or (not rule.is_demo and (
          new.is_demo
          or new.verification_status <> 'verified'
          or new.review_due_date is null
          or new.review_due_date < current_date
        ))
      )
  ) then
    raise exception 'Unpublish dependent purpose rules before changing their source publication or verification state.';
  end if;

  return new;
end;
$$;

create trigger validate_official_source_publication_before_write
before insert or update of is_demo, is_published, verification_status, last_verified_date, review_due_date
on public.official_sources
for each row execute function public.validate_official_source_publication();

revoke execute on function public.validate_purpose_rule_publication() from public, anon, authenticated;
revoke execute on function public.validate_official_source_publication() from public, anon, authenticated;

drop policy "Published sources are publicly readable" on public.official_sources;
create policy "Published sources are publicly readable"
on public.official_sources
for select
to anon, authenticated
using (
  is_published
  and (
    (is_demo and verification_status = 'demo_unverified')
    or (
      not is_demo
      and verification_status = 'verified'
      and last_verified_date is not null
      and review_due_date >= current_date
    )
  )
);

drop policy "Published purpose rules are publicly readable" on public.purpose_rules;
create policy "Published purpose rules are publicly readable"
on public.purpose_rules
for select
to anon, authenticated
using (
  is_published
  and exists (
    select 1
    from public.official_sources source
    where source.id = purpose_rules.official_source_id
      and source.is_published
      and (
        (
          purpose_rules.is_demo
          and source.is_demo
          and source.verification_status = 'demo_unverified'
        )
        or (
          not purpose_rules.is_demo
          and not source.is_demo
          and source.verification_status = 'verified'
          and source.last_verified_date is not null
          and source.review_due_date >= current_date
        )
      )
  )
);

drop policy "Accepted documents are publicly readable" on public.purpose_rule_accepted_documents;
create policy "Accepted documents for published rules are publicly readable"
on public.purpose_rule_accepted_documents
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.purpose_rules rule
    where rule.id = purpose_rule_accepted_documents.purpose_rule_id
  )
);
