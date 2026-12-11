create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  contact_name text,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  constraint companies_name_not_blank check (btrim(name) <> ''),
  constraint companies_category_check
    check (category in (
      'fabricante de veículos',
      'transportadora',
      'fornecedor de hidrogênio',
      'fornecedor de abastecimento',
      'investidor',
      'instituição/parceiro técnico'
    ) or category is null)
);

create index if not exists companies_name_idx
  on public.companies (name);
