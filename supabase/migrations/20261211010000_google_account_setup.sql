create unique index if not exists profiles_username_case_insensitive_unique on public.profiles (lower(username));

-- Google does not supply the Wagerly username or date of birth. Keep a separate
-- marker so existing accounts with missing optional profile data are unaffected.
create table if not exists public.pending_google_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.pending_google_profiles enable row level security;
revoke all on public.pending_google_profiles from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare candidate text;
begin
  if new.raw_app_meta_data ->> 'provider' = 'google' then
    loop
      candidate := 'g_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 13);
      begin
        insert into public.profiles (id, username, date_of_birth)
        values (new.id, candidate, null);
        exit;
      exception when unique_violation then
        if exists (select 1 from public.profiles where id = new.id) then raise; end if;
      end;
    end loop;
    insert into public.pending_google_profiles (user_id) values (new.id);
  else
    insert into public.profiles (id, username, date_of_birth)
    values (new.id, new.raw_user_meta_data ->> 'username',
      (new.raw_user_meta_data ->> 'date_of_birth')::date);
  end if;
  return new;
end;
$$;

-- Preserve the hook if it was enabled in an existing environment.
create or replace function public.require_email_registration(event jsonb)
returns jsonb language sql stable set search_path = ''
as $$ select '{}'::jsonb $$;

create or replace function public.google_profile_pending()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.pending_google_profiles where user_id = auth.uid());
$$;

create or replace function public.complete_google_profile(chosen_username text, birth_date date)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to finish your account';
  end if;
  if chosen_username !~ '^[A-Za-z0-9_]{3,15}$' then
    raise exception 'Use 3–15 letters, numbers or underscores';
  end if;
  if birth_date is null or birth_date > (current_date - interval '18 years')::date then
    raise exception 'You must be 18 or older';
  end if;

  perform 1 from public.pending_google_profiles where user_id = auth.uid() for update;
  if not found then
    raise exception 'Account setup has already been completed';
  end if;

  -- Serializes username selections made through this function.
  perform pg_advisory_xact_lock(hashtext(lower(chosen_username)));
  if exists (select 1 from public.profiles where lower(username) = lower(chosen_username) and id <> auth.uid()) then
    raise exception 'Username already taken';
  end if;

  update public.profiles set username = chosen_username, date_of_birth = birth_date where id = auth.uid();
  if not found then
    raise exception 'Profile could not be found';
  end if;
  delete from public.pending_google_profiles where user_id = auth.uid();
end;
$$;

revoke all on function public.google_profile_pending() from public, anon;
revoke all on function public.complete_google_profile(text, date) from public, anon;
grant execute on function public.google_profile_pending() to authenticated;
grant execute on function public.complete_google_profile(text, date) to authenticated;
