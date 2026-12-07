-- Tighten institution visibility: suspended/demo-pending institutions must not be selectable as active.
drop policy if exists "institutions_read_active" on public.institutions;
create policy "institutions_read_active" on public.institutions
  for select to authenticated
  using (status = 'active');
