# ESP-M3-FCH-001 — Fechamento cadastral do domínio M3
## Revisão v0.3

**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO — CONSOLIDAÇÃO DOCUMENTAL  
**Fase:** F1 — Fundação da Plataforma  
**Domínio:** M3 — Catálogo  
**Autoridade:** Subordinada aos quatro documentos mestres e às especificações institucionais aplicáveis  
**Implementação:** NÃO AUTORIZADA

## 1. Finalidade

Consolidar os critérios cadastrais complementares necessários ao fechamento documental do domínio M3 — Catálogo, especialmente ciclo de vida, transições de estado, unidades e conversões, embalagens e kits, configurações por Tenant, imagens e integração com o estoque.

Esta especificação complementa, sem substituir, as deliberações da DEC-F1-009, a ESP-M3-ATR-001 v1.0 e as decisões vigentes do MAP-FLUXO-ESTOQUE-001. Em caso de conflito, prevalecem os documentos mestres e as decisões institucionais de maior autoridade.

A aprovação desta revisão é documental. Não autoriza implementação, alteração de código, alteração no Lovable ou publicação em produção.

## 2. Identidade e estrutura cadastral

1. Produto possui identidade própria e persistente dentro do Tenant.
2. Produto e Variação são entidades distintas, com identidades próprias e vínculos explícitos.
3. Cada Variação comercializável mantém controle individual de saldo, movimentações e operações.
4. A composição de Variação utiliza atributos definidos para o Produto, conforme ESP-M3-ATR-001 v1.0.
5. Alterações que modifiquem materialmente a identidade de uma Variação exigem nova identidade ou procedimento formal de substituição, preservando o histórico.
6. Produto pode ser associado explicitamente a um ou mais Grupos/Ramos do Tenant, sem associação automática por nome ou categoria.

## 3. Categorias e ciclo de vida

### 3.1 Estados cadastrais

São mantidos os cinco estados definidos na DEC-F1-009:

- **Em elaboração:** cadastro ainda não liberado para uso ordinário.
- **Ativo:** cadastro validado e elegível às operações permitidas pelas regras aplicáveis.
- **Inativo:** impedido de novas operações incompatíveis, preservando saldos, movimentações e compromissos existentes.
- **Descontinuado:** impede novas aquisições e comercializações ordinárias, sem eliminar estoque remanescente ou compromissos.
- **Arquivado:** cadastro preservado, com identidade e histórico íntegros, impedido de uso ordinário.

Indisponibilidade temporária é condição operacional, não estado cadastral.

### 3.2 Matriz de transições

Legenda:
- **P:** permitida, sujeita às validações aplicáveis.
- **C:** condicional, depende de validações e requisitos específicos.
- **X:** proibida.

| Estado atual / destino | Em elaboração | Ativo | Inativo | Descontinuado | Arquivado |
|---|---:|---:|---:|---:|---:|
| Em elaboração | — | P | X | X | C |
| Ativo | X | — | C | C | C |
| Inativo | X | C | — | C | C |
| Descontinuado | X | C | X | — | C |
| Arquivado | X | C* | C* | C* | — |

\* A saída de Arquivado restaura exclusivamente o estado anterior ao arquivamento, após revalidação. Não é permitido escolher livremente outro estado de destino.

### 3.3 Condições das transições

**Em elaboração → Ativo**

Exige preenchimento dos dados obrigatórios e validação de categoria, unidade, atributos, identidade do Produto e das Variações e demais requisitos cadastrais aplicáveis.

**Em elaboração → Arquivado**

Permitido para cadastro abandonado quando não possuir operações, saldos, vínculos ou dependências.

**Ativo → Inativo**

Impede novas operações incompatíveis e preserva saldos, movimentações, reservas e compromissos existentes.

**Ativo → Descontinuado**

Impede novas aquisições e comercializações ordinárias, preservando estoque remanescente e compromissos existentes.

**Ativo → Arquivado**

Condicionado à inexistência de saldo físico, custódia pendente, operações abertas, reservas ou compromissos que dependam do cadastro.

**Inativo → Ativo**

Exige revalidação cadastral e operacional. A reativação não restaura automaticamente autorizações ou condições anteriores.

**Inativo → Descontinuado**

Condicionado à validação da decisão de encerrar aquisições e comercializações ordinárias e à preservação dos compromissos existentes.

**Inativo → Arquivado**

Condicionado à inexistência de saldo físico, custódia pendente e dependências operacionais incompatíveis com o arquivamento.

**Descontinuado → Ativo**

Exige reativação expressa e revalidação cadastral, comercial e operacional.

**Descontinuado → Arquivado**

Condicionado à inexistência de saldo físico, custódia pendente e dependências operacionais incompatíveis com o arquivamento.

**Descontinuado → Inativo**

A transição direta é proibida nesta especificação. Eventual reversão da descontinuação deverá passar por reativação formal para Ativo e, se necessária, posterior inativação.

**Arquivado → estado anterior**

Exige restauração explícita, revalidação cadastral e operacional e compatibilidade com as regras vigentes. O estado anterior será restaurado; não haverá escolha livre de destino.

### 3.4 Regras gerais de transição

1. É proibido arquivar Produto enquanto houver saldo físico ou custódia pendente.
2. A restauração de Produto arquivado retorna exclusivamente ao estado anterior ao arquivamento, após revalidação.
3. Cadastro em elaboração abandonado poderá ser arquivado quando não possuir operações ou dependências.
4. Toda transição preserva integralmente a identidade e o histórico do Produto e de suas Variações.
5. Nenhuma transição transfere automaticamente saldo, reserva, pedido, compromisso ou autorização.
6. Toda alteração registra estado anterior, estado novo, responsável, data, hora e justificativa.
7. As validações devem ocorrer no servidor.
8. Falha em qualquer validação impede a efetivação da transição.
9. O estado cadastral não substitui regras de elegibilidade operacional ou de autorização.
10. Arquivamento não significa exclusão nem eliminação de histórico.

## 4. Unidades, conversões e precisão

1. Cada Produto possui unidade de medida de estoque definida e coerente com sua natureza.
2. Conversões somente ocorrem quando houver equivalência objetiva cadastrada explicitamente para o Produto.
3. A unidade original informada na aquisição ou recebimento permanece rastreável, assim como a conversão utilizada.
4. Fracionamento é permitido somente quando a unidade comportar fracionamento.
5. Produtos indivisíveis exigem quantidades inteiras.
6. Precisão é configurada por Produto e unidade, compatível com a natureza física e as conversões cadastradas.
7. Quantidades incompatíveis com a precisão permitida são bloqueadas, sem arredondamento ou correção silenciosa.
8. Conversões preservam a exatidão física; resultado não representável na precisão permitida bloqueia a operação.
9. Alterações de precisão e conversão são prospectivas, versionadas e auditáveis; não reescrevem operações históricas.
10. Arredondamento físico é distinto de arredondamento financeiro. Valores monetários e Custo Médio seguem regras próprias.

## 5. Embalagens e kits

1. Embalagens do mesmo Produto são tratadas como conversões explícitas cadastradas por Produto, por exemplo, uma caixa equivalente a doze unidades.
2. A operação registra unidade original e conversão utilizada, incorporando a quantidade à unidade de estoque.
3. Kits compostos são conceito distinto de embalagem.
4. Kit composto pode reunir Produtos ou Variações diferentes, com composição cadastrada e componentes mantendo saldo, lote, localização e rastreabilidade próprios.
5. Montagem ou entrega de kit composto gera movimentos individualizados dos componentes. A composição não cria saldo fictício nem substitui o saldo dos componentes.
6. Alterações da composição não modificam operações anteriores.
7. Kit previamente montado e armazenado como unidade física possui identidade e tratamento próprios, distintos de Produto comum, com rastreabilidade da composição e da versão utilizadas na montagem.

## 6. Configurações por Tenant

1. Configurações do Tenant respeitam a governança central da plataforma.
2. O Tenant não pode criar estados estruturais, atalhos ou transições incompatíveis com a máquina de estados central.
3. Parâmetros delegáveis devem ter escopo, precedência, versão, vigência e histórico identificáveis.
4. Configuração local não pode modificar identidade, integridade histórica, isolamento entre Tenants ou regras centrais de segurança.
5. A delimitação completa dos parâmetros cadastrais e operacionais permanece sujeita à especificação própria, sem presumir autorização para delegação não aprovada.

## 7. Imagens

1. O cadastro pode manter múltiplas imagens.
2. Substituições preservam o histórico e os metadados da imagem anterior e da substituta, incluindo responsável e data.
3. Imagens sem valor de auditoria podem observar prazo de retenção definido em política própria.
4. Imagens necessárias à auditoria devem ser preservadas e não podem ser excluídas enquanto mantiverem esse valor.
5. Formatos, armazenamento, política técnica de retenção e critérios de classificação permanecem sujeitos à especificação técnica própria.

## 8. Integração com estoque

As regras cadastrais de Produto, Variação, unidade, precisão e conversão aplicam-se uniformemente às operações pertinentes, incluindo aquisição/recebimento, reserva, separação/entrega, transferência, devolução, inventário, ajuste e kits.

Nenhum processo operacional pode criar regra própria que contrarie a unidade, precisão, conversão ou identidade cadastrada. As validações de integridade devem ocorrer no servidor.

Esta especificação não encerra as pendências operacionais de lotes, localizações, reservas, disponibilidade, movimentações, inventário, conciliação, devoluções, perdas, ajustes, custos ou autorizações. Esses assuntos permanecem no controle documental próprio do fluxo de estoque.

## 9. Saneamento cadastral

Possíveis duplicidades, semelhanças de nome ou inconsistências de classificação devem ser identificadas e analisadas. Não haverá fusão automática de Produtos ou Variações. Qualquer consolidação exige análise, decisão formal e preservação de identidades, referências e histórico.

## 10. Critério de fechamento documental do M3

O fechamento documental do M3 depende da resolução e harmonização das matérias cadastrais e de integração necessárias à identidade, atributos, variações, ciclo de vida, unidades, conversões, embalagens, kits e configurações cadastrais.

As pendências exclusivamente operacionais do fluxo de estoque permanecem em controle próprio e não devem ser confundidas com o fechamento do domínio cadastral.

A aprovação desta especificação consolida as regras aqui descritas, mas não declara automaticamente o M3 integralmente fechado: a verificação de harmonização documental e das pendências remanescentes ainda é necessária.

## 11. Referências

- Quatro Documentos Mestres institucionais.
- DEC-F1-009 — Deliberações do Domínio M3 — Catálogo.
- ESP-M3-ATR-001 v1.0 — Especificação Técnica: Atributos por Família de Produtos.
- DOC-005 — Modelo de Dados Conceitual e Entidades.
- DOC-019 — Arquitetura de Configuração, Parametrização e Personalização por Tenant.
- DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial.
- MAP-FLUXO-ESTOQUE-001 v1.47.
- DOC-015, DOC-022 e DOC-025, revisões de trabalho vigentes.

## 12. Histórico e autoridade

- **v0.1:** minuta inicial de fechamento cadastral.
- **v0.2:** consolidou as deliberações sobre Grupo/Ramo, estados cadastrais, imagens, unidades, conversões, embalagens, kits e demais matérias complementares.
- **v0.3:** incorporou a matriz completa de transições cadastrais e as deliberações aprovadas sobre arquivamento com saldo/custódia, restauração ao estado anterior e arquivamento de cadastro em elaboração abandonado.

**Aprovação:** revisão v0.3 aprovada pelo proprietário em 2026-12-05 e autorizada para publicação no repositório institucional.

**Implementação:** NÃO AUTORIZADA.  
**Produção:** NÃO ALTERADA.
