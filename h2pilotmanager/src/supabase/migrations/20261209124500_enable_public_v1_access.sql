alter table public.projects enable row level security;
alter table public.companies enable row level security;
alter table public.project_companies enable row level security;
alter table public.activities enable row level security;

drop policy if exists "projects_public_v1_access" on public.projects;
create policy "projects_public_v1_access"
  on public.projects for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "companies_public_v1_access" on public.companies;
create policy "companies_public_v1_access"
  on public.companies for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "project_companies_public_v1_access" on public.project_companies;
create policy "project_companies_public_v1_access"
  on public.project_companies for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "activities_public_v1_access" on public.activities;
create policy "activities_public_v1_access"
  on public.activities for all
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table
  public.projects,
  public.companies,
  public.project_companies,
  public.activities
  to anon, authenticated;
