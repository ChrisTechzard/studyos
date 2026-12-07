-- Multi-tenancy foundation: institutions, memberships/roles, profile academic context.
-- Additive only. Existing data preserved.

create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text,
  description text,
  logo_url text,
  primary_color text not null default '#1e3a8a',
  secondary_color text not null default '#312e81',
  accent_color text not null default '#4f46e5',
  welcome_message text,
  status text not null default 'pending' check (status in ('pending','active','suspended','rejected')),
  is_demo boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint institutions_slug_format check (char_length(slug) between 2 and 60 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint institutions_name_length check (char_length(name) between 2 and 160)
);

create index if not exists institutions_status_idx on public.institutions (status);

create table if not exists public.institution_memberships (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('student','institution_admin','academic_moderator')),
  status text not null default 'pending' check (status in ('pending','verified','rejected','suspended')),
  is_active boolean not null default false,
  faculty text,
  department text,
  programme text,
  academic_level text,
  academic_year text,
  semester text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, user_id)
);

create index if not exists institution_memberships_user_idx on public.institution_memberships (user_id);
create index if not exists institution_memberships_inst_idx on public.institution_memberships (institution_id, role, status);

alter table public.profiles add column if not exists active_institution_id uuid references public.institutions(id) on delete set null;
alter table public.profiles add column if not exists account_type text not null default 'student' check (account_type in ('student','independent'));

create table if not exists public.institution_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users(id) on delete cascade,
  institution_id uuid references public.institutions(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint institution_audit_log_action_length check (char_length(action) between 1 and 80)
);

create index if not exists institution_audit_log_inst_created_idx
  on public.institution_audit_log (institution_id, created_at desc);

alter table public.institutions enable row level security;
alter table public.institution_memberships enable row level security;
alter table public.institution_audit_log enable row level security;

-- Institutions: authenticated users can read active institutions; writes via server only.
drop policy if exists "institutions_read_active" on public.institutions;
create policy "institutions_read_active" on public.institutions
  for select to authenticated using (status = 'active' or is_demo = true);

drop policy if exists "institution_memberships_read_own" on public.institution_memberships;
create policy "institution_memberships_read_own" on public.institution_memberships
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "institution_memberships_read_inst_admin" on public.institution_memberships;
create policy "institution_memberships_read_inst_admin" on public.institution_memberships
  for select to authenticated using (
    exists (
      select 1 from public.institution_memberships m
      where m.institution_id = institution_memberships.institution_id
        and m.user_id = auth.uid()
        and m.role = 'institution_admin'
        and m.status = 'verified'
    )
  );

-- Server-only writes by default (app uses server pg pool). RLS is defense in depth.
revoke all on public.institution_audit_log from public, anon, authenticated;
revoke all on public.institutions from public, anon, authenticated;
revoke all on public.institution_memberships from public, anon, authenticated;

grant select on public.institutions to authenticated;
grant select on public.institution_memberships to authenticated;
