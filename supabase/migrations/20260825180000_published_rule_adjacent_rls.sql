-- Document attributes used by the route engine, plus publication-gated
-- reads for rule-adjacent reference tables. Research rows must not become
-- readable merely because they are marked active.

alter table public.identity_documents
  add column if not exists expiration_required boolean not null default true;

alter table public.purpose_rules
  add column if not exists expired_acceptance text not null default 'none',
  add column if not exists expired_after_date date;

alter table public.purpose_rules
  drop constraint if exists purpose_rules_expired_acceptance_check,
  drop constraint if exists purpose_rules_expired_date_present;

alter table public.purpose_rules
  add constraint purpose_rules_expired_acceptance_check
    check (expired_acceptance in ('none', 'after_stated_date')),
  add constraint purpose_rules_expired_date_present
    check (expired_acceptance <> 'after_stated_date' or expired_after_date is not null);

create or replace function public.identity_document_has_public_purpose_rule(target_identity_document_id bigint)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.purpose_rules rule
    join public.official_sources source on source.id = rule.official_source_id
    where rule.recommended_identity_document_id = target_identity_document_id
      and rule.is_published
      and source.is_published
      and (
        (
          rule.is_demo
          and source.is_demo
          and source.verification_status = 'demo_unverified'
        )
        or (
          not rule.is_demo
          and not source.is_demo
          and source.verification_status = 'verified'
          and source.last_verified_date is not null
          and source.review_due_date >= current_date
        )
      )
  );
$$;

revoke all on function public.identity_document_has_public_purpose_rule(bigint) from public;
grant execute on function public.identity_document_has_public_purpose_rule(bigint) to anon, authenticated;

drop policy if exists "Active requirement groups are publicly readable" on public.requirement_groups;
create policy "Requirement groups for published rules are publicly readable"
on public.requirement_groups
for select
to anon, authenticated
using (
  is_active
  and public.identity_document_has_public_purpose_rule(target_identity_document_id)
);

drop policy if exists "Active requirements are publicly readable" on public.document_requirements;
create policy "Requirements for published rules are publicly readable"
on public.document_requirements
for select
to anon, authenticated
using (
  is_active
  and exists (
    select 1
    from public.requirement_groups grp
    where grp.id = document_requirements.requirement_group_id
      and grp.is_active
      and public.identity_document_has_public_purpose_rule(grp.target_identity_document_id)
  )
);

drop policy if exists "Active dependencies are publicly readable" on public.document_dependencies;
create policy "Dependencies for published rules are publicly readable"
on public.document_dependencies
for select
to anon, authenticated
using (
  is_active
  and (
    (
      dependent_document_kind = 'identity'
      and public.identity_document_has_public_purpose_rule(dependent_identity_document_id)
    )
    or (
      dependent_document_kind = 'supporting'
      and exists (
        select 1
        from public.document_requirements req
        join public.requirement_groups grp on grp.id = req.requirement_group_id
        where req.required_supporting_document_id = document_dependencies.dependent_supporting_document_id
          and req.is_active
          and grp.is_active
          and public.identity_document_has_public_purpose_rule(grp.target_identity_document_id)
      )
    )
  )
);

drop policy if exists "Current fees are publicly readable" on public.fees;
create policy "Fees for published rules are publicly readable"
on public.fees
for select
to anon, authenticated
using (
  is_current
  and (
    (
      document_kind = 'identity'
      and public.identity_document_has_public_purpose_rule(identity_document_id)
    )
    or (
      document_kind = 'supporting'
      and exists (
        select 1
        from public.document_requirements req
        join public.requirement_groups grp on grp.id = req.requirement_group_id
        where req.required_supporting_document_id = fees.supporting_document_id
          and req.is_active
          and grp.is_active
          and public.identity_document_has_public_purpose_rule(grp.target_identity_document_id)
      )
    )
  )
);

drop policy if exists "Accepted documents for published rules are publicly readable" on public.purpose_rule_accepted_documents;
create policy "Accepted documents for published rules are publicly readable"
on public.purpose_rule_accepted_documents
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.purpose_rules rule
    join public.official_sources source on source.id = rule.official_source_id
    where rule.id = purpose_rule_accepted_documents.purpose_rule_id
      and rule.is_published
      and source.is_published
      and (
        (
          rule.is_demo
          and source.is_demo
          and source.verification_status = 'demo_unverified'
        )
        or (
          not rule.is_demo
          and not source.is_demo
          and source.verification_status = 'verified'
          and source.last_verified_date is not null
          and source.review_due_date >= current_date
        )
      )
  )
);
