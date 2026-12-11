# Constitution: H2Pilot Manager

## Contexto
Plataforma web para centralizar informações de projetos-piloto de
mobilidade a hidrogênio (empresa Protium): projetos, participantes
(empresas), atividades e, futuramente, requisitos técnicos/comerciais,
documentos e relatórios.

## Princípios
- V1 enxuto: só o necessário para provar o valor central — ter um
  projeto, saber quem está envolvido e saber o que falta ser feito.
- Nenhuma funcionalidade fora do escopo da V1 entra antes de o V1 estar
  funcionando e em uso real.
- Toda função nova precisa de pelo menos um teste automatizado antes de
  ser considerada pronta.
- Mudanças pequenas e incrementais — nunca uma tarefa gigante de uma vez.
- Dados nunca são apagados automaticamente, só por ação explícita do
  usuário (exclusão manual).
- Uma empresa (participante) pode estar vinculada a mais de um projeto
  sem precisar ser recadastrada.

## Stack
- Front-end: React + TypeScript
- Estilização: Tailwind CSS
- Back-end / dados: Supabase (PostgreSQL + autenticação simples)
- Versionamento: Git + GitHub

## Escopo da V1 (não alterar sem revisar este documento primeiro)
1. Projetos — criar, listar, abrir, editar, excluir
2. Participantes — cadastrar empresa, vincular a um projeto, listar
   participantes do projeto
3. Atividades — criar, listar, mudar status, vinculadas a um projeto

## Fora de escopo da V1 (backlog, em ordem de prioridade sugerida)
1. Requisitos técnicos/comerciais com status de atendimento
2. Dashboard com indicadores
3. Kanban visual das atividades
4. Documentos (upload e organização de arquivos)
5. Relatórios e exportação (PDF/CSV)
6. Indicador de maturidade do projeto
7. Histórico de alterações (auditoria)

## Usuário da V1
- Single-user / administrador único, sem controle de permissões por
  empresa (fica para versão futura).
