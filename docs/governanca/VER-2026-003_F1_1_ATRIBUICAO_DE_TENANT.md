# VER-2026-003 — REGISTRO DE VERSÃO
## F1.1 — Contexto Tenant com atribuição controlada

**Data:** 2026-12-04  
**Repositório:** `gestaoescoteira-rgb/gestoquer-stock-starter`  
**Branch:** `main`  
**Commit de referência:** `0ab75d6f397c62fda76111cdc933c01772a8d4b7`  
**Mudança:** MUD-2026-003  
**Estado:** Desenvolvimento sincronizado com Lovable; não homologado; não publicado em Produção

## 1. Conteúdo

A versão inclui a função `attachTenantContext`, que exige contexto e atribui o Tenant a partir desse contexto, além de testes para impedir que um Tenant enviado no payload sobrescreva o contexto ativo.

## 2. Verificações realizadas

- Testes: aprovados (2 arquivos, 9 testes).
- Build: aprovado (cliente, SSR e Nitro).
- Lint: reprovado, com 27 erros de formatação Prettier e 6 avisos react-refresh. Correção pendente.
- Nenhum arquivo foi alterado pela execução das verificações.

## 3. Sincronização

No momento da consulta, o HEAD do GitHub e o `latest_commit_sha` do Lovable eram iguais: `0ab75d6f397c62fda76111cdc933c01772a8d4b7`. O projeto informou estado `ready`.

## 4. Homologação e Produção

- Homologação formal pelo proprietário: pendente.
- Publicação manual em Produção: não realizada.
- Banco de dados real: não conectado.

**Estado final:** versão disponível no ambiente de Desenvolvimento, aguardando correção do lint e homologação formal.
