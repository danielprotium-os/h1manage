alter table public.activities
  drop constraint if exists activities_status_check;

alter table public.activities
  add constraint activities_status_check
  check (
    status in (
      'não iniciada',
      'em andamento',
      'aguardando terceiros',
      'concluída',
      'cancelada'
    )
  ) not valid;
