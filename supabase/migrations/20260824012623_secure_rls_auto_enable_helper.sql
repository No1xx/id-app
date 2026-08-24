-- Keep Supabase's documented automatic-RLS event trigger active while
-- preventing its SECURITY DEFINER function from being called via the Data API.
-- The helper is provisioned on hosted projects but is not present in every
-- local-stack image, so guard the revoke to keep migration replay portable.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end;
$$;
