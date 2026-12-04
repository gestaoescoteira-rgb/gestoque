# MUD-2026-004 — REGISTRO DE MUDANÇA
## F1.1 — Primeira camada de backend e banco fictício em memória

**Versão:** 1.3  
**Data:** 2026-12-04  
**Solicitante:** Proprietário do GESTOQUE  
**Responsável técnico:** Assistente técnico do projeto  
**Situação:** Camada de acesso fictícia com escopo Tenant ampliada no GitHub; validação técnica não executada; homologação formal pendente  
**Mudança anterior relacionada:** MUD-2026-003  
**Decisão relacionada:** DEC-F1-001  
**Requisitos:** F1.1; IMPL-004; IMPL-005

## 1. Fontes documentais consultadas

Foram consultadas as pastas `docs/mestre/` e `docs/especificacao/` do repositório institucional, bem como os registros de governança aplicáveis.

Fontes consideradas nesta entrega:

- Documento Mestre de Requisitos v1.0 — requisitos de multi-tenancy e fundamentos G0.
- Roadmap Mestre de Desenvolvimento v1.0 — F1 e entrega F1.1.
- Matriz Operacional de Implementação v1.0 — IMPL-004 (Tenant) e IMPL-005 (Isolamento Tenant).
- Matriz de Perfis — documento conceitual em consolidação; nenhuma matriz definitiva de permissões foi implementada.
- DOC-001 — Descoberta e Requisitos.
- DOC-004 — Concepção do Produto e Arquitetura Conceitual.
- DOC-005 — Modelo de Dados Conceitual e Entidades v0.3; implementação física e mecanismo de persistência não definidos.
- DOC-006 — Regras de Negócio e Processos Operacionais.
- DOC-007 — Especificação Funcional.
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- DOC-041 — Arquitetura de Confiabilidade, Idempotência, Falhas, Retentativas e Reconciliação.
- Fechamento da Revisão Arquitetural DOC-001 a DOC-042.
- DEC-F0-003, DEC-F1-001, M-GOV-001 e Adendo 1.1.
- BACKLOG-F1-001 e AGENTS.md do repositório de desenvolvimento.

A decisão DEC-F1-001 autoriza a camada fictícia inicial e define o Supabase como destino futuro sujeito a especificação e autorização próprias. Esta mudança não altera os documentos mestres nem define modelo físico.

## 2. Necessidade e escopo

Dar o primeiro passo de execução da diretriz aprovada: retirar a leitura do Tenant de demonstração diretamente do frontend e fazê-la atravessar uma função de servidor, serviço de domínio e adaptador de dados fictício.

A entrega limita-se à fundação multi-tenant F1.1 e não implementa cadastro de associados, usuários, autenticação, Root, Break-Glass, perfis, permissões ou auditoria operacional.

## 3. Alterações implementadas

No repositório `gestaoescoteira-rgb/gestoquer-stock-starter`, branch `main`:

- criado `src/server/data/in-memory-table.ts`, com tabela genérica em memória e operações controladas de listagem, busca, inclusão, atualização e exclusão;
- criado `src/server/data/development-database.ts`, com fábrica de banco fictício e carga inicial exclusiva do Tenant de demonstração;
- criado `src/server/services/tenant-service.ts`, que resolve o Tenant por meio do adaptador fictício e exige contexto;
- criada a função de servidor TanStack Start em `src/domain/tenant/tenant.functions.ts`;
- conectado o loader da rota inicial à função de servidor;
- atualizado o texto da tela para identificar explicitamente o backend e o banco fictício;
- adicionados testes unitários para operações da tabela e resolução do Tenant;
- preservados os testes anteriores de escopo e atribuição de Tenant;
- ajustada a organização da função de servidor para respeitar a proteção de importações do build TanStack Start;
- formatados os arquivos da fatia F1.1 conforme o Prettier do projeto.

A interface atualmente utiliza a operação de leitura do Tenant de demonstração. As operações genéricas de alteração da tabela estão disponíveis na camada fictícia e cobertas por testes, mas ainda não foram expostas como fluxos funcionais de usuário.

## 4. Arquitetura e limites preservados

Fluxo implementado:

**Frontend → função de servidor TanStack Start → serviço de Tenant → adaptador de banco fictício em memória.**

A camada de dados está separada da interface e do serviço de domínio para permitir substituição futura pelo adaptador Supabase, quando essa integração receber especificação e autorização próprias.

Limites explícitos:

- os dados são exclusivamente fictícios;
- o armazenamento é em memória e não oferece persistência durável;
- os dados podem ser reinicializados quando o processo ou isolate do servidor reiniciar;
- não há conexão, credencial, SDK ou projeto Supabase;
- a função exposta atende somente à leitura do Tenant fixo de demonstração;
- não há autenticação ou autorização real;
- o contexto de demonstração fixo não equivale a identidade autenticada nem a autorização de usuário;
- o filtro e os testes em memória não comprovam isolamento G0 efetivo;
- não há auditoria operacional imutável;
- a simulação não comprova segurança, integridade ou prontidão para Produção.

Os fundamentos G0 continuam protegidos. A segurança não poderá depender exclusivamente da interface, conforme DOC-009, DOC-016 e DOC-017. O isolamento efetivo deverá ser demonstrado na arquitetura real de execução e dados antes de qualquer declaração de conformidade.

## 5. Arquivos e commits

Arquivos adicionados:
- `src/server/data/in-memory-table.ts`
- `src/server/data/development-database.ts`
- `src/server/data/in-memory-table.test.ts`
- `src/server/services/tenant-service.ts`
- `src/server/services/tenant-service.test.ts`
- `src/domain/tenant/tenant.functions.ts`

Arquivos atualizados:
- `src/routes/index.tsx`
- `src/domain/tenant/tenant-scope.ts`
- `src/domain/tenant/tenant-scope.test.ts`
- `src/domain/tenant/demo-tenant.ts`
- `src/domain/tenant/tenant.ts`

Arquivo removido:
- `src/server/functions/tenant.ts` — função realocada para o módulo de função TanStack Start fora do caminho de importação bloqueado.

HEAD verificado no GitHub e sincronizado com Lovable:

`a9047b439f26f6f535a00a6dbd860caab5f3f671`

## 6. Testes e evidências

Validação executada no ambiente Lovable, sem autorização para modificar arquivos, instalar dependências ou publicar:

| Verificação | Resultado |
|---|---|
| `npm run test` | Aprovado — 4 arquivos, 17 testes |
| `npm run lint` | Aprovado — 0 erros e 6 avisos preexistentes de `react-refresh/only-export-components` em componentes UI |
| `npm run build` | Aprovado — cliente, SSR e Nitro |
| `git status` | Limpo antes e depois das verificações |

O build confirmou a correção da importação bloqueada observada na validação intermediária. Os seis avisos de lint permanecem em componentes de UI gerados/preexistentes e não impedem a execução do comando.

SHA do HEAD do GitHub e `latest_commit_sha` do Lovable foram verificados iguais: `a9047b439f26f6f535a00a6dbd860caab5f3f671`. O projeto informou estado `ready`.

## 7. Homologação e Produção

- Homologação formal pelo proprietário: pendente.
- Publicação desta mudança em Produção: não realizada.
- Conexão a banco real: não realizada.
- Supabase: não conectado.
- Dados reais: não utilizar no ambiente fictício.

A sincronização GitHub/Lovable e a aprovação técnica dos testes não constituem homologação formal nem autorização de publicação.

## 8. Resultado e continuidade

Foi concluída a primeira fatia de backend e banco fictício para F1.1, com fronteira de execução no servidor, adaptador de dados separado, Tenant de demonstração e testes automatizados.

A entrega não encerra F1.1, não comprova o requisito G0 de isolamento real, não resolve pendências de autenticação/autorização e não autoriza passagem para F1.2 ou F2.

Próximos incrementos deverão permanecer vinculados às especificações e pendências aprovadas, sem introduzir entidades, perfis, mecanismos de Root ou Break-Glass por hipótese.


## 9. Adendo de revisão 1.1 — seleção demonstrativa de Tenant

**Data:** 2026-12-04  
**Commit de referência da revisão:** `5ec5fed0ee9fd4925c88af7f9278ecd9bb60573c`

Após a primeira entrega, foi incluída uma pequena evolução demonstrativa da F1.1:

- o banco fictício passou a iniciar com dois Tenants inteiramente fictícios;
- a interface passou a oferecer seleção entre esses registros;
- a listagem e a resolução do Tenant selecionado são realizadas por funções de servidor;
- a entrada do identificador no endpoint de seleção recebe validação de formato e rejeita valor ausente, não textual ou vazio;
- os testes de serviço foram ampliados para cobrir a listagem, a seleção e o identificador vazio.

### Limite semântico e arquitetural

A seleção é mantida somente no estado local da interface. Ela **não estabelece sessão, identidade autenticada, contexto operacional persistente ou autorização**. O servidor apenas resolve o registro fictício solicitado. Por esse motivo, a interface foi ajustada para utilizar a expressão “Tenant selecionado para demonstração”, evitando caracterizá-lo como contexto ativo de uma sessão.

A revisão não implementa autenticação, Root, Break-Glass, perfis, permissões, auditoria operacional ou isolamento G0 efetivo. A seleção de um registro fictício não comprova isolamento estrutural entre Tenants.

### Verificação da revisão

Não foram solicitadas execuções, testes, lint, build, formatação ou alterações ao agente Lovable. A revisão foi realizada por leitura estática dos arquivos e comparação com as fontes documentais. **Testes, lint e build não foram executados nesta revisão; portanto, seus resultados para o commit atual permanecem não verificados.**

Os resultados de 17 testes, lint e build registrados na seção 6 referem-se exclusivamente ao commit histórico `a9047b439f26f6f535a00a6dbd860caab5f3f671`, não ao código revisado neste adendo.

A homologação formal do proprietário permanece pendente. Nenhuma publicação em Produção foi realizada.


## 10. Adendo de revisão 1.2 — camada de dados com escopo Tenant

**Data:** 2026-12-04  
**Commits de referência no repositório de desenvolvimento:**
- `3611d18f86fa3a3a34d064c19b849ace959cdf1d`
- `65da6080a4252c4669d6df951d2d509d22625b12`

A revisão acrescenta uma abstração genérica na camada de dados do servidor para aplicar o contexto Tenant às operações sobre registros fictícios:

- listagem limitada ao Tenant informado;
- busca por identificador sem retornar registro pertencente a outro Tenant;
- inclusão atribuindo o Tenant a partir do contexto recebido, sem confiar no Tenant informado no payload;
- atualização somente quando o registro pertence ao Tenant do contexto;
- rejeição de tentativa de alterar o Tenant de um registro;
- exclusão somente de registro visível no escopo informado;
- falha fechada quando o contexto não é fornecido.

Arquivos adicionados:
- `src/server/data/tenant-scoped-in-memory-table.ts`;
- `src/server/data/tenant-scoped-in-memory-table.test.ts`.

### Limites e ressalvas

A abstração é genérica e permanece restrita ao adaptador fictício em memória. Os registros usados nos testes são fixtures técnicas, não novas entidades de negócio. A abstração ainda não foi conectada a repositório de uma entidade operacional aprovada, pois DOC-005 permanece conceitual e não define modelo físico.

Esta implementação não cria identidade autenticada, não estabelece a origem confiável do contexto Tenant, não implementa autorização funcional ou escopo de usuário e não comprova isolamento G0 em produção. Um contexto recebido sem autenticação confiável não pode ser considerado prova de identidade ou autorização. O futuro adaptador Supabase deverá aplicar os controles efetivos no limite servidor/dados, conforme especificação e aprovação próprias.

### Verificação da revisão

Não foram solicitados ao Lovable testes, lint, build, formatação, instalação de dependências ou alterações. Nenhum teste, lint ou build foi executado nesta revisão. O código foi revisado estaticamente e os commits foram consultados no GitHub. Portanto, a compilação e o comportamento executável desta revisão permanecem **não verificados**.

A homologação formal do proprietário permanece pendente. Nenhuma publicação em Produção foi realizada.


## 11. Adendo de revisão 1.3 — separação entre seleção demonstrativa e contexto operacional

**Data:** 2026-12-04  
**Commits de referência no repositório de desenvolvimento:**
- `34e4e3003f5505af8588b88080d4f2b77c533f51` — serviço de Tenant;
- `cceba62faee80d5064c80a757fbdd8253ce29c76` — testes do serviço.

A revisão corrige uma ambiguidade na fronteira do serviço: a consulta de um Tenant pelo seletor demonstrativo não deve criar um `TenantContext` a partir do identificador enviado pelo navegador.

O serviço `getDemoTenantById` agora realiza somente uma busca direta na tabela fictícia de Tenants, valida identificador vazio e rejeita identificadores não encontrados. A criação e exigência de `TenantContext` permanecem no fluxo separado `getTenantForContext`.

### Limites preservados

A alteração não cria sessão, identidade autenticada, autorização ou contexto operacional confiável. O identificador recebido pelo seletor continua sendo entrada não confiável e só pode localizar registros fictícios previamente carregados. O fluxo não deve ser reutilizado para dados privados ou operações de negócio.

Nenhum mecanismo de autenticação, Root, Break-Glass, permissão ou isolamento G0 foi implementado. A origem confiável do contexto permanece dependência arquitetural a resolver antes de operações reais multi-tenant.

### Verificação

A alteração foi feita diretamente no GitHub. Não foram executados testes, lint, build ou formatação, nem solicitadas execuções ao Lovable. A revisão foi estática; o comportamento executável permanece não verificado. Não foi feita homologação ou publicação em Produção.
