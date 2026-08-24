-- Keep Supabase's documented automatic-RLS event trigger active while
-- preventing its SECURITY DEFINER function from being called via the Data API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
