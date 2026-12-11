# H2Pilot Manager

Plataforma web para centralizar informações de projetos-piloto de
mobilidade a hidrogênio (projetos, empresas participantes e
atividades), feita pela Protium.

Este projeto segue **Spec-Driven Development (SDD)**: antes de
implementar, especifica-se o que precisa ser construído.

## Stack

- Front-end: React + TypeScript
- Estilização: Tailwind CSS
- Back-end / dados: Supabase (PostgreSQL)
- Versionamento: Git + GitHub

## Estrutura do projeto

```
h2pilot-manager/
  CLAUDE.md       # regras do projeto para o agente de IA seguir
  specs/
    constitution.md  # princípios, stack e escopo (V1 x backlog)
    spec.md           # especificação funcional da V1
    plan.md           # arquitetura técnica (modelo de dados, pastas)
    tasks.md          # lista de tarefas da V1, em ordem
  src/              # todo o código-fonte vive aqui
```

## Escopo da V1

- Cadastro de projetos
- Cadastro de empresas participantes, vinculadas a projetos
- Cadastro de atividades, vinculadas a projetos, com status

Detalhes completos em `specs/spec.md`. O que fica para depois (requisitos
técnicos, dashboard, Kanban, documentos, relatórios, indicador de
maturidade, histórico) está listado em `specs/constitution.md`.
