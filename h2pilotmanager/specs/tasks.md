# Tasks: H2Pilot Manager — V1

## Fase 1 — Base de dados
1. [x] Criar projeto no Supabase e configurar variáveis de ambiente
2. [x] Criar tabela `projects` com migration
3. [x] Criar tabela `companies` com migration
4. [x] Criar tabela `project_companies` (vínculo N:N, chave composta)
5. [x] Criar tabela `activities` com `ON DELETE CASCADE` em `project_id`

## Fase 2 — Projetos
6. [x] `projectsRepo.ts`: funções create / list / getById / update / delete
7. [x] Teste: criar projeto e listar retorna o projeto criado
8. [x] `ProjectForm.tsx`: formulário de criação/edição
9. [x] `ProjectList.tsx`: listagem com busca por nome
10. [x] Teste: busca por nome filtra corretamente

## Fase 3 — Participantes (empresas)
11. [x] `companiesRepo.ts`: funções create / list / getById / update
12. [x] Teste: criar empresa e listar retorna a empresa criada
13. [x] `CompanyForm.tsx` e `CompanyList.tsx`
14. [x] Função de vínculo: `linkCompanyToProject(projectId, companyId)`
       usando upsert (idempotente)
15. [x] Teste: vincular a mesma empresa duas vezes ao mesmo projeto não
        duplica o vínculo
16. [x] Teste: uma empresa vinculada a dois projetos aparece nos dois
        sem recadastro

## Fase 4 — Atividades
17. [x] `activitiesRepo.ts`: funções create / list por projeto /
        update / updateStatus / delete
18. [x] Teste: criar atividade sem project_id retorna erro de validação
19. [x] `ActivityForm.tsx` e `ActivityList.tsx` (com filtro por status,
        edição e exibição dos detalhes)
20. [x] Teste: mudar status de uma atividade reflete na listagem

## Fase 5 — Detalhe do projeto (junta tudo)
21. [x] `ProjectDetail.tsx`: mostra dados do projeto + empresas
        vinculadas + atividades, cada bloco reaproveitando os
        componentes de lista já criados
22. [x] Teste de integração: abrir projeto recém-criado mostra listas
        vazias (sem erro) antes de adicionar empresas/atividades

## Fase 6 — Exclusão e confirmação
23. [x] Tela de confirmação ao excluir projeto, avisando que vínculos e
        atividades também serão removidos
24. [x] Teste: excluir projeto remove suas atividades e vínculos, mas
        as empresas continuam existindo no cadastro geral

## Fase 7 — Revisão final
25. [ ] Conferir cada item do critério de aceite do spec.md contra a
        implementação, rodando o teste correspondente de cada um
