-- Some Google users predate the setup marker or have no profile row.
create or replace function public.google_profile_pending()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users as account
    left join public.profiles as profile on profile.id = account.id
    where account.id = auth.uid()
      and (
        exists (
          select 1 from public.pending_google_profiles as pending where pending.user_id = account.id
        )
        or (
          (
            account.raw_app_meta_data ->> 'provider' = 'google'
            or exists (
              select 1 from auth.identities as identity
              where identity.user_id = account.id and identity.provider = 'google'
            )
          )
          and (
            nullif(btrim(profile.username), '') is null
            or profile.date_of_birth is null
            or not isfinite(profile.date_of_birth)
            or profile.date_of_birth > (current_date - interval '18 years')::date
          )
        )
      )
  );
$$;

create or replace function public.complete_google_profile(chosen_username text, birth_date date)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
begin
  if account_id is null then
    raise exception 'Sign in to finish your account';
  end if;
  if chosen_username is null or chosen_username !~ '^[A-Za-z0-9_]{3,15}$' then
    raise exception 'Use 3–15 letters, numbers or underscores';
  end if;
  if birth_date is null or not isfinite(birth_date)
    or birth_date > (current_date - interval '18 years')::date then
    raise exception 'You must be 18 or older';
  end if;

  -- Serialize completion for the same account, including when there is no profile row.
  perform 1 from auth.users where id = account_id for no key update;
  if not found or not public.google_profile_pending() then
    raise exception 'Account setup is not required';
  end if;

  insert into public.profiles (id, username, date_of_birth)
  values (account_id, chosen_username, birth_date)
  on conflict (id) do update
    set username = excluded.username, date_of_birth = excluded.date_of_birth;

  delete from public.pending_google_profiles where user_id = account_id;
end;
$$;

revoke all on function public.google_profile_pending() from public, anon;
revoke all on function public.complete_google_profile(text, date) from public, anon;
grant execute on function public.google_profile_pending() to authenticated;
grant execute on function public.complete_google_profile(text, date) to authenticated;
