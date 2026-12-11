create or replace function public.require_email_registration(event jsonb)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select case
    when event #>> '{user,app_metadata,provider}' = 'google' then
      jsonb_build_object(
        'error', jsonb_build_object(
          'http_code', 403,
          'message', 'Create a Wagerly account with email before signing in with Google.'
        )
      )
    else '{}'::jsonb
  end;
$$;

revoke execute on function public.require_email_registration(jsonb)
  from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.require_email_registration(jsonb) to supabase_auth_admin;
