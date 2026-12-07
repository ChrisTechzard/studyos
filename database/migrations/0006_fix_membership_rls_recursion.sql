-- Fix infinite recursion in institution_memberships RLS policy.
-- The previous policy self-referenced institution_memberships, causing recursion.
-- Use a SECURITY DEFINER helper with fixed search_path.

create or replace function public.is_verified_institution_admin(p_institution_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.institution_memberships m
    where m.institution_id = p_institution_id
      and m.user_id = auth.uid()
      and m.role = 'institution_admin'
      and m.status = 'verified'
  );
$$;

revoke all on function public.is_verified_institution_admin(uuid) from public, anon;
grant execute on function public.is_verified_institution_admin(uuid) to authenticated;

drop policy if exists "institution_memberships_read_inst_admin" on public.institution_memberships;
create policy "institution_memberships_read_inst_admin" on public.institution_memberships
  for select to authenticated
  using (public.is_verified_institution_admin(institution_id));
