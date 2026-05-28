-- =========================================================================
--  خطوة للجنة — A Step to Paradise
--  Supabase database setup. Paste the whole file into the SQL editor and
--  run it. It is fully idempotent — safe to run as many times as you want.
--
--  RLS: intentionally not enabled. Any signed-in Google user can read,
--  write, edit, and delete any row. Auth gating comes from the NOT NULL +
--  default auth.uid() on user_id — anonymous requests can't satisfy it.
--  Supabase will show a yellow "Unrestricted" badge on the table; expected.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Extensions
-- -------------------------------------------------------------------------
create extension if not exists "pgcrypto" with schema extensions;


-- -------------------------------------------------------------------------
-- 2. Table: public.entries
-- -------------------------------------------------------------------------
create table if not exists public.entries (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null default auth.uid()
                          references auth.users (id) on delete cascade,
  name        text        not null check (length(trim(name))        between 1 and 80),
  ayah        text        not null check (length(trim(ayah))        between 1 and 4000),
  translation text        not null check (length(trim(translation)) between 1 and 4000),
  main_idea   text        not null check (length(trim(main_idea))   between 1 and 4000),
  created_at  timestamptz not null default now()
);

comment on table public.entries is
  'Daily Quranic reflections posted by team members.';
comment on column public.entries.user_id is
  'auth.users.id of the contributor. Defaults to auth.uid() — anonymous inserts fail the NOT NULL.';
comment on column public.entries.name is
  'Display name shown on the card. Denormalized to avoid joining auth.users on every read.';


-- -------------------------------------------------------------------------
-- 3. Indexes
-- -------------------------------------------------------------------------
create index if not exists entries_created_at_idx on public.entries (created_at desc);
create index if not exists entries_user_id_idx    on public.entries (user_id);


-- -------------------------------------------------------------------------
-- 4. Auto-fill `name` from Google OAuth metadata
--    Safety net for any client that forgets to send a name. The Next.js
--    upload form already derives this, so this trigger is rarely hit.
-- -------------------------------------------------------------------------
create or replace function public.entries_fill_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  full_name  text;
  email_addr text;
begin
  if new.name is null or length(trim(new.name)) = 0 then
    select
      coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''),
      email
    into full_name, email_addr
    from auth.users
    where id = new.user_id;

    new.name := coalesce(
      nullif(split_part(trim(full_name), ' ', 1), ''),
      split_part(coalesce(email_addr, ''), '@', 1),
      'Anonymous'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists entries_fill_name_trg on public.entries;
create trigger entries_fill_name_trg
  before insert on public.entries
  for each row execute function public.entries_fill_name();


-- =========================================================================
--  Done. Verify with:
--
--    select column_name, data_type, is_nullable, column_default
--      from information_schema.columns
--      where table_schema = 'public' and table_name = 'entries'
--      order by ordinal_position;
-- =========================================================================
