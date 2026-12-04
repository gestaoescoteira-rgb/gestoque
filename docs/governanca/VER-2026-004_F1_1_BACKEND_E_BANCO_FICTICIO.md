# VER-2026-004 — REGISTRO DE VERSÃO
## F1.1 — Backend inicial e banco fictício em memória

**Data:** 2026-12-04  
**Repositório:** `gestaoescoteira-rgb/gestoquer-stock-starter`  
**Branch:** `main`  
**Commit de referência da revisão:** `cceba62faee80d5064c80a757fbdd8253ce29c76`  
**Mudança:** MUD-2026-004  
**Decisão de arquitetura:** DEC-F1-001  
**Estado:** Revisão de separação entre seleção demonstrativa e contexto operacional registrada no GitHub; validação técnica não executada; homologação formal pendente; nenhuma publicação em Produção realizada.

## 1. Conteúdo da versão

A versão estabelece a primeira fronteira de backend para F1.1:

- frontend consulta uma função TanStack Start executada no servidor;
- serviço de Tenant utiliza adaptador de dados fictício;
- tabela em memória oferece operações genéricas de leitura e alteração;
- banco de desenvolvimento é inicializado com Tenant fictício;
- interface informa os limites do ambiente simulado.

O único fluxo funcional conectado à interface nesta entrega é a leitura do Tenant de demonstração. As operações genéricas de escrita da tabela estão cobertas por testes, mas ainda não foram disponibilizadas como operações de usuário.

## 2. Verificações

| Verificação | Resultado |
|---|---|
| Testes | Aprovados — 4 arquivos, 17 testes |
| Lint | Aprovado — 0 erros, 6 avisos de React Refresh em componentes UI |
| Build | Aprovado — cliente, SSR e Nitro |
| Git status | Limpo |

As verificações foram executadas no ambiente Lovable sem edição de arquivos, instalação de dependências, criação de commits ou publicação.

## 3. Sincronização

- HEAD do GitHub: `a9047b439f26f6f535a00a6dbd860caab5f3f671`.
- `latest_commit_sha` informado pelo Lovable: `a9047b439f26f6f535a00a6dbd860caab5f3f671`.
- Estado do projeto Lovable: `ready`.
- Preview de Desenvolvimento: https://id-preview--504c0a12-8f77-498d-ac7e-18000ffe9f7d.lovable.app

A igualdade dos SHAs comprova a sincronização do commit, não a homologação formal.

## 4. Limitações e ressalvas

- Banco fictício em memória, sem persistência durável.
- Dados exclusivamente demonstrativos.
- Sem conexão ao Supabase ou a qualquer banco real.
- Sem autenticação e autorização reais.
- Sem comprovação de isolamento G0 em ambiente real.
- Sem auditoria operacional imutável.
- A versão não conclui F1.1 nem libera F1.2/F2.

## 5. Homologação e Produção

- Homologação formal pelo proprietário: pendente.
- Publicação desta mudança em Produção: não realizada.
- A situação da versão anteriormente publicada permanece conforme os registros institucionais anteriores.
- Nenhuma ação de publicação foi executada nesta entrega.

**Estado final:** versão técnica de Desenvolvimento sincronizada e validada por testes e build, aguardando avaliação e homologação formal do proprietário.


## 6. Adendo de versão 1.1 — seleção demonstrativa de Tenant

**Commit de referência no repositório de desenvolvimento:** `5ec5fed0ee9fd4925c88af7f9278ecd9bb60573c`

Esta revisão acrescenta dois registros fictícios ao seed e um seletor na interface. A listagem e a resolução do Tenant escolhido são consultadas no backend por funções de servidor. O identificador enviado ao endpoint de seleção é validado; valores ausentes, não textuais ou vazios são rejeitados.

A escolha permanece apenas no estado local da tela. Não representa sessão autenticada, contexto operacional persistente ou autorização. A revisão ajusta a nomenclatura da interface para não apresentar a seleção como contexto ativo.

### Situação das verificações

Não foram solicitados ao Lovable testes, lint, build, formatação ou alterações. A revisão foi feita por inspeção estática do código e confronto com as fontes institucionais. Testes, lint e build **não foram executados para o commit acima**. Os resultados descritos na seção 2 permanecem históricos e correspondem exclusivamente ao commit anterior `a9047b439f26f6f535a00a6dbd860caab5f3f671`.

A sincronização do commit revisado com a prévia do Lovable não foi verificada nesta revisão. A homologação formal pelo proprietário continua pendente, e não houve publicação em Produção.


## 7. Adendo de versão 1.2 — camada de dados com escopo Tenant

**Commits de referência no repositório de desenvolvimento:**
- `3611d18f86fa3a3a34d064c19b849ace959cdf1d` — criação do adaptador genérico;
- `65da6080a4252c4669d6df951d2d509d22625b12` — inclusão dos testes correspondentes.

A revisão acrescenta `TenantScopedInMemoryTable`, uma camada genérica sobre a tabela fictícia para exigir contexto explícito em listagem, busca, inclusão, atualização e exclusão. O escopo é aplicado no servidor/adaptador; registros de outro Tenant não são retornados nem alterados por operações ordinárias da abstração. O Tenant de novos registros é atribuído pelo contexto, e a atualização não permite alterar seu Tenant.

Os testes adicionados cobrem listagem, busca direta, atribuição de Tenant na inclusão, atualização, tentativa de mudança de Tenant, exclusão e ausência de contexto. São testes escritos, não executados nesta revisão.

### Situação das verificações e sincronização

Nenhum teste, lint, build ou formatação foi executado. Nenhuma execução ou alteração foi solicitada ao agente Lovable. A revisão foi realizada por inspeção estática e consulta dos commits no GitHub. A sincronização do commit `65da6080a4252c4669d6df951d2d509d22625b12` com o Lovable não foi verificada nesta revisão.

A abstração permanece restrita ao banco fictício. Não comprova isolamento G0 efetivo, não resolve a origem autenticada do contexto, não implementa autorização e não está conectada a entidades de negócio. Homologação formal pendente; nenhuma publicação em Produção realizada.


## 8. Adendo de versão 1.3 — separação entre seleção demonstrativa e contexto operacional

**Commits de referência no repositório de desenvolvimento:**
- `34e4e3003f5505af8588b88080d4f2b77c533f51` — serviço de Tenant;
- `cceba62faee80d5064c80a757fbdd8253ce29c76` — testes do serviço.

O serviço de consulta demonstrativa foi ajustado para não converter o identificador fornecido pelo seletor em `TenantContext`. A consulta agora localiza diretamente um registro na tabela fictícia, valida entrada vazia e rejeita identificadores desconhecidos. O fluxo de resolução que exige contexto explícito permanece separado.

A revisão evita confundir seleção visual com contexto operacional. Não cria identidade autenticada, sessão, autorização ou isolamento G0, e não resolve a origem confiável do contexto Tenant.

**Verificações:** alteração revisada estaticamente; testes, lint, build e formatação não executados. Nenhuma execução foi solicitada ao Lovable. Sincronização com Lovable não verificada nesta revisão. Homologação formal pendente; nenhuma publicação em Produção realizada.
