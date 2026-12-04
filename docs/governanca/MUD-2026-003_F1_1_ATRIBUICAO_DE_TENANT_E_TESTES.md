# MUD-2026-003 — REGISTRO DE MUDANÇA
## F1.1 — Atribuição de Tenant pelo contexto e verificação técnica

**Versão:** 1.0  
**Data:** 2026-12-04  
**Solicitante:** Proprietário do GESTOQUE  
**Responsável técnico:** Assistente técnico do projeto  
**Situação:** Implementação no GitHub concluída; testes e build aprovados; lint pendente de correção  
**Mudança anterior relacionada:** MUD-2026-002  
**Requisitos:** RN-001; F1.1; IMPL-004; IMPL-005

## 1. Fontes documentais consultadas

- Documento Mestre de Requisitos v1.0, seção 5 (RN-001 — Multi-tenancy) e seção 6 (G0).
- Roadmap Mestre v1.0, F1.1 — Multi-tenancy e critério de que dados operacionais não existam sem contexto adequado de Tenant.
- Matriz Operacional de Implementação v1.0, IMPL-004 (Tenant) e IMPL-005 (Isolamento Tenant, C/G0).
- Matriz de Perfis MAT-036 v0.1, como documento em consolidação para especificação; não foram implementados perfis ou permissões.
- DOC-004 — Concepção do Produto e Arquitetura Conceitual.
- DOC-005 — Modelo de Dados Conceitual e Entidades v0.3, ainda conceitual e sem definição de persistência física.
- DOC-007 — Especificação Funcional v0.2, em elaboração/conceitual.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- Fechamento da Revisão Arquitetural DOC-001 a DOC-042.
- AGENTS.md do repositório de desenvolvimento.

## 2. Alteração implementada

No repositório `gestaoescoteira-rgb/gestoquer-stock-starter`, branch `main`:

- adicionada função `attachTenantContext` ao escopo simulado;
- o Tenant da nova estrutura é atribuído a partir do contexto explícito recebido pela operação;
- eventual campo `tenantId` presente no objeto de entrada não prevalece sobre o contexto;
- contexto ausente provoca falha fechada;
- o objeto produzido é congelado para evitar mutação acidental no fixture em memória;
- adicionados testes para atribuição pelo contexto, tentativa de sobrescrita do Tenant e ausência de contexto.

A mudança não define entidade operacional de negócio, formato físico de identificador, banco, API, ORM ou provedor de autenticação.

## 3. Limites arquiteturais preservados

O comportamento implementado é exclusivamente uma simulação em memória. Não constitui isolamento efetivo ou controle de segurança de produção.

Permanecem fora desta entrega:
- autenticação e identidade de usuário;
- autorização, perfis, permissões e escopos definitivos;
- isolamento no servidor, API e persistência;
- identidade Root e contexto Root/Tenant;
- Break-Glass;
- auditoria operacional;
- persistência e banco real.

Os fundamentos G0 permanecem protegidos. O DOC-005 não define mecanismo físico de persistência e o fechamento arquitetural proíbe resolver por hipótese tecnologia, banco, API ou mecanismo de autenticação.

## 4. Commits e sincronização

| Artefato | Commit |
|---|---|
| `tenant-scope.ts` — atribuição pelo contexto | `056648321b75675eb07efa5356c0008fe991a30d` |
| `tenant-scope.test.ts` — testes adicionais | `0ab75d6f397c62fda76111cdc933c01772a8d4b7` |

HEAD verificado no GitHub: `0ab75d6f397c62fda76111cdc933c01772a8d4b7`.  
SHA informado pelo Lovable: `0ab75d6f397c62fda76111cdc933c01772a8d4b7`.  
Estado do projeto Lovable: `ready`.

## 5. Verificações

Execução solicitada ao ambiente Lovable, sem autorização para editar arquivos, instalar dependências ou publicar:

| Comando | Resultado |
|---|---|
| `npm run test` | Aprovado — 2 arquivos, 9 testes |
| `npm run build` | Aprovado — cliente, SSR e Nitro |
| `npm run lint` | Reprovado — 27 erros Prettier e 6 avisos react-refresh |

Os erros de lint são de formatação. Foram apontados em seis arquivos: `src/routes/index.tsx`, os três arquivos de domínio Tenant e dois arquivos de teste/fixture. A execução não alterou arquivos e o `git status` permaneceu limpo. A correção de formatação deverá ser feita em mudança rastreada posterior.

## 6. Homologação e Produção

- Homologação formal: não realizada; depende do proprietário.
- Produção: não publicada.
- Banco real: não conectado.
- Dados reais: não utilizar no ambiente simulado.

## 7. Resultado

A F1.1 recebeu mais uma camada de proteção lógica no fixture de desenvolvimento: o Tenant de um novo registro deriva do contexto fornecido à operação, e não de um campo livre no payload. Testes e build passaram; lint permanece pendente. Esta mudança não declara F1.1 concluída nem autoriza passagem para F1.2 ou F2.
