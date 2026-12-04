# VER-2026-002 — REGISTRO DE VERSÃO
## Primeira entrega técnica da F1.1 — contexto Tenant simulado

**Data:** 2026-12-03  
**Tipo de artefato:** Código-fonte / versão em Desenvolvimento  
**Mudança relacionada:** MUD-2026-002  
**Requisitos relacionados:** RN-001; F1.1; IMPL-004; IMPL-005  
**Etapa institucional:** Desenvolvimento  
**Estado:** Sincronizado com Lovable; não homologado; não publicado em Produção

## 1. Referência no GitHub

- **Repositório:** `gestaoescoteira-rgb/gestoquer-stock-starter`
- **Branch:** `main`
- **Commit de referência do código:** `755895f0ef83955f9d98947d211730d3fea141d9`
- **Arquivos:** `src/domain/tenant/tenant.ts`, `src/domain/tenant/tenant-scope.ts`, `src/domain/tenant/demo-tenant.ts`, `src/domain/tenant/tenant-scope.test.ts`, `src/routes/index.tsx`.

O commit identifica o estado do código no GitHub. Não representa, isoladamente, aprovação, homologação ou publicação.

## 2. Sincronização com Lovable

Na verificação de 2026-12-03:
- `latest_commit_sha` do Lovable: `1c5b04167cfb4a877260e93e9337768775923583`;
- HEAD do GitHub (`main`): `1c5b04167cfb4a877260e93e9337768775923583`;
- estado informado pelo projeto Lovable: `ready`.

A igualdade comprova a sincronização consultada naquele momento, não a identidade de um deployment publicado.

## 3. Conteúdo da versão

A versão contém:
- primitives de Tenant e contexto tipado;
- rejeição explícita de contexto ausente nas consultas simuladas;
- filtro em memória por Tenant;
- fixture de Tenant fictício;
- tela de desenvolvimento com aviso explícito de simulação;
- testes unitários adicionados para o comportamento do filtro.

## 4. Limitações e validações pendentes

- Testes automatizados ainda não executados/confirmados nesta entrega.
- Build e lint ainda não executados/confirmados nesta entrega.
- Não há autenticação, autorização real, persistência ou isolamento server-side.
- Não há integração com banco real.
- A versão não está homologada.

## 5. Homologação e Produção

- **Homologação:** Aguardando decisão expressa do proprietário.
- **Produção:** Não publicada.
- **Publicação manual no Lovable:** não executada.

## 6. Histórico de eventos

| Data | Evento | Referência | Responsável | Evidência |
|---|---|---|---|---|
| 2026-12-03 | Código criado e atualizado no GitHub | Commits listados em MUD-2026-002 | Assistente técnico | Histórico do repositório |
| 2026-12-03 | Sincronização verificada | SHA GitHub = SHA Lovable | Assistente técnico | Consulta do projeto Lovable |
| 2026-12-03 | Homologação | Aguardando | Proprietário | Não realizada |
| 2026-12-03 | Publicação em Produção | Não executada | Proprietário | Não aplicável |

**Situação final:** versão em Desenvolvimento, sincronizada com Lovable, aguardando execução dos testes e homologação formal. Nenhuma publicação em Produção foi realizada.
