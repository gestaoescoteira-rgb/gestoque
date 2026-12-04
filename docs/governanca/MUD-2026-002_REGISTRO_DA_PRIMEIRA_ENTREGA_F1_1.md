# MUD-2026-002 — REGISTRO DE MUDANÇA
## Primeira entrega técnica da F1.1 — contexto Tenant simulado

**Versão do registro:** 1.0  
**Data de abertura:** 2026-12-03  
**Solicitante:** Proprietário do GESTOQUE  
**Responsável técnico:** Assistente técnico do projeto  
**Situação:** Implementada no GitHub; testes automatizados adicionados, execução ainda não confirmada  
**Controle relacionado:** F0-CTL-006  
**Decisão de abertura da fase:** DEC-F0-003

## 1. Necessidade e justificativa

Iniciar a construção funcional do GESTOQUE do zero, conforme autorização do proprietário para abertura da F1, começando pela fundação multi-tenant prevista em F1.1 e nos identificadores IMPL-004 e IMPL-005.

## 2. Fontes documentais

- Documento Mestre de Requisitos v1.0 — RN-001 (multi-tenancy).
- Roadmap Mestre de Desenvolvimento v1.0 — F1.1.
- Matriz Operacional de Implementação v1.0 — IMPL-004 (Tenant) e IMPL-005 (Isolamento Tenant).
- DOC-004 — Concepção do Produto e Arquitetura Conceitual.
- DOC-005 — Modelo de Dados Conceitual e Entidades.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- BACKLOG-F1-001 v1.1.
- DEC-F0-003.

DOC-005 mantém o modelo de dados como conceitual e não define banco, tecnologia, estrutura física, API ou ORM. DOC-017 exige que a segurança não dependa exclusivamente da interface.

## 3. Escopo executado

No repositório `gestaoescoteira-rgb/gestoquer-stock-starter`, branch `main`:

- criado tipo opaco `TenantId`, sem assumir formato físico de identificador;
- criado `TenantContext` explícito;
- criado guard de execução que rejeita contexto ausente;
- criado helper de filtragem por Tenant exclusivamente para dados em memória;
- criado Tenant fictício de demonstração;
- criada tela inicial de Desenvolvimento que identifica o contexto como simulado;
- adicionados testes unitários para isolamento lógico em memória, Tenant sem registros e ausência de contexto.

## 4. Limites e itens expressamente não implementados

Esta entrega **não** implementa nem declara concluídos:

- autenticação ou gestão de credenciais;
- autorização real ou matriz definitiva de perfis/permissões;
- isolamento efetivo em servidor, API ou banco;
- persistência;
- banco de dados real;
- seleção/autorização de Tenant por usuário autenticado;
- identidade Root ou contexto Root/Tenant;
- Break-Glass;
- trilha de auditoria operacional.

O filtro em memória é uma simulação de comportamento e não constitui fronteira de segurança. Nenhum dado real ou pessoal deverá ser utilizado nesta versão.

## 5. Classificação e impacto

- **Zona de governança:** G1 — scaffold técnico de desenvolvimento, sem alteração dos fundamentos G0.
- **Risco:** Alto, por iniciar a fundação multi-tenant.
- **Elementos G0:** IMPL-005/isolamento permanece requisito protegido; esta entrega não declara sua implementação efetiva.
- **Dependências:** decisões técnicas de persistência, autenticação, autorização e mecanismos de servidor permanecem sujeitas às especificações e aprovações próprias.

## 6. Aprovação

A implementação foi autorizada pelo proprietário ao confirmar o início da construção do zero e a responsabilidade técnica do assistente pela produção dos códigos e alterações diretamente no GitHub. Esta aprovação não substitui a homologação formal da entrega.

## 7. Commits relacionados

| Artefato | Commit |
|---|---|
| `src/domain/tenant/tenant.ts` | `ff4df92642926f15e7acfa2419fc51d4882d84ac` |
| `src/domain/tenant/tenant-scope.ts` | `0932963b7ccc360bab65f42ab62df45ef0df690a` |
| `src/domain/tenant/demo-tenant.ts` | `aec1c7134171e0ab4241cf5acbf3cb8decf7282f` |
| `src/domain/tenant/tenant-scope.test.ts` | `54ceeac546006a88be37c8b569c42e5651a9c543` e correção em `1c5b04167cfb4a877260e93e9337768775923583` |
| `src/routes/index.tsx` | `a63f15d2783b4db246023cbf384f757a728b1319` e correção em `755895f0ef83955f9d98947d211730d3fea141d9` |

**HEAD do código após correção da tela inicial:** `755895f0ef83955f9d98947d211730d3fea141d9`.  
**Sincronização Lovable/GitHub:** SHA consultado igual no momento do registro; projeto Lovable em estado `ready`.  
**Build e testes:** os testes foram adicionados ao repositório, mas a execução de `npm run test`, `npm run lint` e `npm run build` ainda não foi confirmada nesta entrega.

## 8. Homologação e Produção

- **Homologação:** aguardando avaliação e decisão formal do proprietário.
- **Produção:** nenhuma publicação foi executada ou autorizada por esta mudança.
- **Banco real:** não conectado.

## 9. Resultado

Primeira fatia técnica de F1.1 registrada no GitHub e sincronizada com o Lovable. A entrega permanece em Desenvolvimento e não deve ser interpretada como isolamento multi-tenant pronto para produção.
