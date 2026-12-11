create table if not exists public.project_companies (
  project_id uuid not null,
  company_id uuid not null,
  constraint project_companies_pkey
    primary key (project_id, company_id),
  constraint project_companies_project_fk
    foreign key (project_id)
    references public.projects (id)
    on delete cascade,
  constraint project_companies_company_fk
    foreign key (company_id)
    references public.companies (id)
    on delete cascade
);
