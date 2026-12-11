create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  mobility_type text,
  location text,
  start_date date,
  expected_end_date date,
  status text not null default 'ativo',
  created_at timestamptz not null default now(),
  constraint projects_name_not_blank check (btrim(name) <> ''),
  constraint projects_mobility_type_check
    check (mobility_type in ('caminhões', 'ônibus', 'automóveis', 'outro')
      or mobility_type is null),
  constraint projects_status_check
    check (status in ('ativo', 'concluído'))
);

create index if not exists projects_name_idx
  on public.projects (name);
