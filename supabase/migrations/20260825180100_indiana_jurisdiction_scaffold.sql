-- Indiana research scaffold only. No voter-identification rules or sources
-- are published. Draft inventory lives in the TypeScript package until an
-- independent reviewer completes verification.

insert into public.jurisdictions (
  slug, parent_id, level, code, name, coverage_status, is_demo, is_active
)
select
  'us-in', id, 'state', 'IN', 'Indiana', 'research', false, false
from public.jurisdictions
where slug = 'us';
