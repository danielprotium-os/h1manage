create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  name text not null,
  description text,
  responsible text,
  start_date date,
  due_date date,
  status text not null default 'não iniciada',
  created_at timestamptz not null default now(),
  constraint activities_project_fk
    foreign key (project_id)
    references public.projects (id)
    on delete cascade,
  constraint activities_name_not_blank check (btrim(name) <> ''),
  constraint activities_status_check
    check (status in (
      'não iniciada',
      'em andamento',
      'aguardando terceiros',
      'concluída',
      'cancelada'
    ))
);

create index if not exists activities_project_id_idx
  on public.activities (project_id);

create index if not exists activities_status_idx
  on public.activities (status);
