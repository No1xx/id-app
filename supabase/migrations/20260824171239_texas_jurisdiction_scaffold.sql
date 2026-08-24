-- Pilot State Data v1 coverage lifecycle and Texas scaffold.
-- Texas is research-only and intentionally contains no voter-ID rules or sources.

alter table public.jurisdictions
  add column coverage_status text not null default 'unsupported',
  add column is_demo boolean not null default false;

update public.jurisdictions
set coverage_status = 'published',
    is_demo = (slug = 'us-demo')
where slug in ('us', 'us-demo');

alter table public.jurisdictions
  add constraint jurisdictions_coverage_status_check
    check (coverage_status in ('unsupported', 'research', 'review', 'published', 'stale')),
  add constraint jurisdictions_active_coverage_eligible
    check (not is_active or coverage_status in ('published', 'stale')),
  add constraint jurisdictions_demo_coverage_consistent
    check (not is_demo or coverage_status = 'published');

insert into public.jurisdictions (
  slug, parent_id, level, code, name, coverage_status, is_demo, is_active
)
select
  'us-tx', id, 'state', 'TX', 'Texas', 'research', false, false
from public.jurisdictions
where slug = 'us';

drop policy "Reference jurisdictions are publicly readable" on public.jurisdictions;
create policy "Eligible jurisdictions are publicly readable"
on public.jurisdictions
for select
to anon, authenticated
using (
  is_active
  and (is_demo or coverage_status in ('published', 'stale'))
);
