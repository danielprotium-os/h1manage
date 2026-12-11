# Plan: H2Pilot Manager — V1

## Modelo de dados (Supabase / PostgreSQL)

### Tabela `projects`
| coluna | tipo | obs |
|---|---|---|
| id | uuid (pk) | |
| name | text | not null |
| description | text | |
| mobility_type | text | caminhões / ônibus / automóveis / outro |
| location | text | |
| start_date | date | |
| expected_end_date | date | opcional |
| status | text | 'ativo' \| 'concluido' |
| created_at | timestamptz | default now() |

### Tabela `companies`
| coluna | tipo | obs |
|---|---|---|
| id | uuid (pk) | |
| name | text | not null |
| category | text | enum de categorias do spec |
| contact_name | text | |
| email | text | |
| phone | text | |
| notes | text | |
| created_at | timestamptz | default now() |

### Tabela `project_companies` (vínculo N:N)
| coluna | tipo | obs |
|---|---|---|
| project_id | uuid (fk → projects) | |
| company_id | uuid (fk → companies) | |
| | | chave primária composta (project_id, company_id) → garante idempotência do vínculo |

### Tabela `activities`
| coluna | tipo | obs |
|---|---|---|
| id | uuid (pk) | |
| project_id | uuid (fk → projects, not null) | ON DELETE CASCADE |
| name | text | not null |
| description | text | |
| responsible | text | texto livre na V1 |
| start_date | date | |
| due_date | date | |
| status | text | não iniciada / em andamento / aguardando terceiros / concluída / cancelada |
| created_at | timestamptz | default now() |

> `ON DELETE CASCADE` em `activities.project_id` e em
> `project_companies.project_id` implementa a regra "excluir projeto
> remove vínculos e atividades" direto no banco, sem precisar de lógica
> extra na aplicação.

## Estrutura de pastas (front-end)

```
src/
  features/
    projects/
      ProjectList.tsx
      ProjectForm.tsx
      ProjectDetail.tsx      # mostra empresas + atividades do projeto
    companies/
      CompanyList.tsx
      CompanyForm.tsx
    activities/
      ActivityList.tsx
      ActivityForm.tsx
  lib/
    supabaseClient.ts
  types/
    project.ts
    company.ts
    activity.ts
```

## Camada de dados
- Usar o client do Supabase diretamente no front-end na V1 (sem
  back-end próprio) — `supabase.from('projects').select()`, etc.
- Centralizar cada entidade num arquivo de "repositório" simples
  (`projectsRepo.ts`, `companiesRepo.ts`, `activitiesRepo.ts`) para já
  deixar pronta a costura de onde entrarão regras extras depois
  (ex: cálculo de maturidade vai ler dados de `requirementsRepo.ts`
  quando essa função for adicionada).

## Pontos de atenção (riscos)
- Vínculo idempotente: usar `upsert` com a chave composta
  (project_id, company_id) em vez de `insert`, para não duplicar e não
  precisar checar antes.
- Confirmação de exclusão de projeto: a lógica de "avisar o que será
  removido junto" é só de interface (o banco já cuida do cascade);
  não modelar isso como uma regra de negócio adicional no código.
- Deixar os enums de categoria de empresa e status de atividade como
  constantes num único lugar (`src/types/enums.ts`), para quando a
  função de "Requisitos" (próxima da fila) precisar reaproveitar o
  padrão de categorias.

## Não mexer nesta fase
- Autenticação multiusuário (Supabase Auth fica configurado só com
  login simples de administrador, sem RBAC)
- Qualquer tabela relacionada a requisitos, documentos ou relatórios
