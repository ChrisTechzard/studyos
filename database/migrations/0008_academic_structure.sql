-- Academic structure (institution-scoped). Additive only.

create table if not exists public.institution_faculties (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  created_at timestamptz not null default now(),
  unique (institution_id, name)
);

create table if not exists public.institution_departments (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  faculty_id uuid references public.institution_faculties(id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  created_at timestamptz not null default now(),
  unique (institution_id, name)
);

create table if not exists public.institution_programmes (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  department_id uuid references public.institution_departments(id) on delete set null,
  name text not null check (char_length(name) between 2 and 160),
  created_at timestamptz not null default now(),
  unique (institution_id, name)
);

create index if not exists institution_faculties_inst_idx on public.institution_faculties (institution_id, name);
create index if not exists institution_departments_inst_idx on public.institution_departments (institution_id, name);
create index if not exists institution_programmes_inst_idx on public.institution_programmes (institution_id, name);

alter table public.institution_faculties enable row level security;
alter table public.institution_departments enable row level security;
alter table public.institution_programmes enable row level security;

drop policy if exists "institution_faculties_read_active" on public.institution_faculties;
create policy "institution_faculties_read_active" on public.institution_faculties
  for select to authenticated
  using (exists (select 1 from public.institutions i where i.id = institution_id and i.status = 'active'));

drop policy if exists "institution_departments_read_active" on public.institution_departments;
create policy "institution_departments_read_active" on public.institution_departments
  for select to authenticated
  using (exists (select 1 from public.institutions i where i.id = institution_id and i.status = 'active'));

drop policy if exists "institution_programmes_read_active" on public.institution_programmes;
create policy "institution_programmes_read_active" on public.institution_programmes
  for select to authenticated
  using (exists (select 1 from public.institutions i where i.id = institution_id and i.status = 'active'));

revoke all on public.institution_faculties from public, anon, authenticated;
revoke all on public.institution_departments from public, anon, authenticated;
revoke all on public.institution_programmes from public, anon, authenticated;
grant select on public.institution_faculties to authenticated;
grant select on public.institution_departments to authenticated;
grant select on public.institution_programmes to authenticated;
