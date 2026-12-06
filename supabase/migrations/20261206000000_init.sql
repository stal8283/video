-- TCFreussi schema. Every table has row-level security ON and no policies:
-- browsers (anon / authenticated keys) can read or write nothing directly.
-- All access goes through the app's server routes, which use the service-role key
-- after checking who is signed in.

create extension if not exists citext with schema extensions;

-- ── Profiles: one per auth user ──
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username extensions.citext not null unique check (username ~ '^[a-z0-9_.]{3,24}$'),
  full_name text check (char_length(full_name) <= 80),
  role text not null default 'student' check (role in ('student', 'admin')),
  eo_free_used int not null default 0 check (eo_free_used >= 0),
  eo_exam_id uuid,
  eo_exam_expires timestamptz,
  created_at timestamptz not null default now()
);

-- Creates the profile when someone signs up (email/password or Google).
-- The username comes from the sign-up form, or is derived from the email for Google accounts.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  wanted text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  base text;
  candidate text;
  n int := 0;
begin
  if wanted !~ '^[a-z0-9_.]{3,24}$' then
    wanted := '';
  end if;
  base := case when wanted <> '' then wanted
    else left(regexp_replace(lower(split_part(coalesce(new.email, 'eleve'), '@', 1)), '[^a-z0-9_.]', '', 'g'), 18) end;
  if char_length(base) < 3 then base := 'eleve'; end if;
  candidate := base;
  while exists (select 1 from public.profiles where lower(username::text) = candidate) loop
    n := n + 1;
    candidate := left(base, 18) || floor(random() * 9000 + 1000)::int::text;
    if n > 20 then candidate := 'eleve' || replace(gen_random_uuid()::text, '-', ''); exit; end if;
  end loop;
  insert into public.profiles (id, username, full_name)
  values (
    new.id,
    left(candidate, 24),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 80)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Payment requests: BaridiMob / CCP transfers waiting for a human check ──
create table public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan text not null check (plan in ('essentiel', 'intensif', 'premium')),
  amount_dzd int not null check (amount_dzd > 0),
  method text not null check (method in ('baridimob', 'ccp')),
  reference text not null check (char_length(reference) between 4 and 64),
  payer_name text not null check (char_length(payer_name) between 2 and 80),
  paid_on date not null,
  receipt_path text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text check (char_length(admin_note) <= 300),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index payment_requests_user_idx on public.payment_requests (user_id, created_at desc);
create index payment_requests_status_idx on public.payment_requests (status, created_at);
-- A transfer reference can only back one live request.
create unique index payment_requests_reference_idx on public.payment_requests (lower(reference)) where status <> 'rejected';

-- ── Plan grants: created when a payment is approved ──
create table public.plan_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan text not null check (plan in ('essentiel', 'intensif', 'premium')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  eo_used int not null default 0 check (eo_used >= 0),
  payment_id uuid unique references public.payment_requests (id),
  created_at timestamptz not null default now()
);
create index plan_grants_user_idx on public.plan_grants (user_id, expires_at desc);

-- ── Practice history shown on the student's dashboard ──
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill text not null check (skill in ('ce', 'co', 'ee', 'eo')),
  epreuve text not null check (char_length(epreuve) <= 40),
  series text not null check (char_length(series) <= 40),
  series_title text not null check (char_length(series_title) <= 80),
  score int not null check (score between 0 and 699),
  correct int not null check (correct >= 0),
  total int not null check (total > 0),
  duration_sec int not null check (duration_sec >= 0),
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index attempts_user_idx on public.attempts (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.payment_requests enable row level security;
alter table public.plan_grants enable row level security;
alter table public.attempts enable row level security;

-- ── Private bucket for payment receipts (screenshots / photos / PDF) ──
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;
