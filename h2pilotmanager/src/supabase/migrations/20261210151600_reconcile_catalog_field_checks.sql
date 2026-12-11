alter table public.projects
  drop constraint if exists projects_mobility_type_check;

alter table public.projects
  add constraint projects_mobility_type_check
  check (
    mobility_type in ('caminhões', 'ônibus', 'automóveis', 'outro')
    or mobility_type is null
  ) not valid;

alter table public.companies
  drop constraint if exists companies_category_check;

alter table public.companies
  add constraint companies_category_check
  check (
    category in (
      'fabricante de veículos',
      'transportadora',
      'fornecedor de hidrogênio',
      'fornecedor de abastecimento',
      'investidor',
      'instituição/parceiro técnico'
    ) or category is null
  ) not valid;
