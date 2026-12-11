# Spec: H2Pilot Manager — V1

## Objetivo
Permitir cadastrar projetos-piloto, vincular as empresas participantes
de cada projeto e acompanhar as atividades pendentes, de forma
centralizada.

## Entidades

### Projeto
- nome (obrigatório)
- descrição
- tipo de mobilidade (caminhões, ônibus, automóveis, outro)
- localização
- data de início
- previsão de conclusão
- status (ativo / concluído)

### Empresa (participante)
- nome (obrigatório)
- categoria (fabricante de veículos, transportadora, fornecedor de
  hidrogênio, fornecedor de abastecimento, investidor, instituição/
  parceiro técnico)
- nome do contato
- e-mail
- telefone
- observações

### Vínculo Projeto–Empresa
- uma empresa pode participar de vários projetos
- um projeto pode ter várias empresas
- (tabela de associação simples, sem papel/função adicional na V1)

### Atividade
- nome (obrigatório)
- descrição
- projeto relacionado (obrigatório)
- responsável (texto livre na V1, sem cadastro de usuários)
- data de início
- prazo de conclusão
- status: não iniciada / em andamento / aguardando terceiros /
  concluída / cancelada

## Funcionalidades

1. **Projetos**
   - Criar projeto
   - Listar projetos (com busca simples por nome)
   - Editar projeto
   - Excluir projeto (excluir também remove vínculos de empresa e
     atividades daquele projeto — ver regra abaixo)
   - Abrir projeto individual (mostra dados do projeto + lista de
     empresas vinculadas + lista de atividades)

2. **Participantes**
   - Cadastrar empresa (independente de projeto)
   - Listar todas as empresas cadastradas
   - Vincular empresa existente a um projeto
   - Remover vínculo de uma empresa com um projeto (não exclui a
     empresa do sistema, só o vínculo)
   - Ver em quais projetos uma empresa participa

3. **Atividades**
   - Criar atividade dentro de um projeto
   - Listar atividades de um projeto (com filtro por status)
   - Editar atividade
   - Mudar status da atividade
   - Excluir atividade

## Regras de negócio
- Não é possível criar atividade sem um projeto vinculado.
- Ao excluir um projeto, o sistema pede confirmação explícita e explica
  que os vínculos de empresa e as atividades daquele projeto também
  serão removidos (a empresa em si continua existindo no sistema).
- Uma mesma empresa não pode ser vinculada duas vezes ao mesmo projeto
  (vínculo é idempotente).
- Projeto sem data de previsão de conclusão é permitido (campo
  opcional).

## Fora de escopo nesta versão
- Abas de "Requisitos", "Documentos", "Histórico" dentro do projeto
- Dashboard com indicadores agregados
- Kanban visual (atividades aparecem só em lista/tabela)
- Relatórios e exportação
- Indicador de maturidade do projeto
- Autenticação multiusuário / permissões por empresa

## Critério de aceite
- [ ] Criar um projeto e encontrá-lo na listagem
- [ ] Cadastrar uma empresa e vinculá-la a dois projetos diferentes
      sem recadastrar
- [ ] Abrir um projeto e ver suas empresas e atividades vinculadas
- [ ] Criar uma atividade vinculada a um projeto e mudar seu status
- [ ] Tentar criar atividade sem projeto retorna erro de validação
- [ ] Excluir um projeto remove seus vínculos e atividades, mas a
      empresa continua existindo no cadastro geral
- [ ] Vincular a mesma empresa duas vezes ao mesmo projeto não duplica
      o vínculo
