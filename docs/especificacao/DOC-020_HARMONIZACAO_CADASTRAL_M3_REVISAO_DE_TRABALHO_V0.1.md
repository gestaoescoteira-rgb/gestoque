# DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial
## Harmonização cadastral com o domínio M3 — revisão de trabalho v0.1

**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO — CONSOLIDAÇÃO DOCUMENTAL  
**Documento relacionado:** DOC-020, versão conceitual existente  
**Implementação:** NÃO AUTORIZADA

## 1. Objetivo e preservação

Este documento registra a harmonização cadastral do DOC-020 com as deliberações aprovadas do domínio M3 — Catálogo. É um complemento de arquitetura e não substitui nem elimina o documento-base, suas versões, o histórico ou as partes relativas a preços, custos, pedidos, vendas e histórico comercial.

Os trechos legados que declaram matérias já deliberadas como pendentes devem ser interpretados conforme esta harmonização e a especificação M3 vigente.

## 2. Produto, Variação e identidade

Produto representa a identidade cadastral do item controlado pelo Tenant. Produto e Variação são entidades distintas, relacionadas por vínculo explícito. Cada Variação possui identidade persistente própria e, quando comercializável, controle individual de saldo, movimentações e operações.

A composição das Variações observa a ESP-M3-ATR-001 v1.0. Somente atributos expressamente classificados como identificadores participam da identidade da Variação. Alterações materiais de identidade não reinterpretam operações históricas; quando necessário, exigem nova identidade ou substituição formal e rastreável.

Produto não representa saldo físico. Estoque e movimentações permanecem entidades e fatos operacionais distintos.

## 3. Categorias e Grupo/Ramo

Categoria é classificação comercial e cadastral independente de Grupo/Ramo, Variação e unidade de estoque.

Grupo/Ramo é classificação organizacional do Tenant. Um Produto pode ser associado explicitamente a um ou mais Grupos/Ramos válidos do próprio Tenant. Não há associação automática por nome, categoria ou semelhança. Grupo/Ramo não constitui Variação, unidade de estoque ou escopo de autorização.

## 4. Imagens

O Produto pode possuir múltiplas imagens. A substituição preserva o histórico da imagem anterior e da substituta, incluindo responsável e data.

Imagens sem valor de auditoria podem observar prazo de retenção definido em política própria. Imagens necessárias à auditoria devem ser preservadas e não podem ser excluídas enquanto mantiverem esse valor.

Formatos, dimensões, armazenamento, critérios de classificação e política técnica de retenção permanecem sujeitos a especificação técnica própria.

## 5. Situação e ciclo de vida

O Produto possui os cinco estados cadastrais definidos na DEC-F1-009: Em elaboração, Ativo, Inativo, Descontinuado e Arquivado.

A matriz de transições, condições, bloqueios e critérios de restauração é definida na ESP-M3-FCH-001 v0.4. A restauração de Arquivado retorna exclusivamente ao estado imediatamente anterior, após revalidação.

A inativação não equivale à exclusão. A descontinuação impede novas aquisições e comercializações ordinárias, preservando estoque remanescente e compromissos. O arquivamento preserva identidade e histórico, observando os requisitos de inexistência de saldo físico e custódia pendente.

Indisponibilidade temporária é condição operacional, não estado cadastral. O estado cadastral não substitui elegibilidade para aquisição, comercialização, reserva ou movimentação.

## 6. Unidades, conversões e embalagens

Cada Produto possui unidade de medida de estoque compatível com sua natureza. Conversões são explícitas e cadastradas por Produto. Cada conversão possui identificador, unidades de origem e destino, fator, versão, vigência, responsável e situação.

Conversões utilizadas em operações confirmadas não podem ser alteradas retroativamente. Alterações criam nova versão e preservam o fator efetivamente utilizado nas operações anteriores. A unidade original informada em aquisição ou recebimento permanece rastreável.

Embalagens do mesmo Produto são tratadas como conversões explícitas, não como Produtos ou Variações automaticamente distintos. A precisão é configurada por Produto e unidade, conforme sua natureza física. Produtos indivisíveis exigem quantidades inteiras. Quantidades incompatíveis com a precisão permitida são bloqueadas, sem arredondamento físico silencioso.

A especificação detalhada consta da ESP-M3-FCH-001 v0.4.

## 7. Kits compostos e kits previamente montados

Kit composto é distinto de embalagem. Pode reunir Produtos ou Variações diferentes. Seus componentes mantêm saldo, lote, localização e rastreabilidade próprios. Montagem ou entrega gera movimentos individualizados dos componentes, sem criação de saldo fictício.

Kit previamente montado e armazenado como unidade física possui entidade e identidade próprias, distintas de Produto comum. Deve preservar a composição e a versão utilizadas na montagem. Alterações posteriores da composição não modificam operações anteriores.

## 8. Integração com estoque

A identidade do Produto e da Variação, a unidade de estoque, a precisão e as conversões são referências comuns aos processos de aquisição, recebimento, reserva, separação, entrega, transferência, devolução, inventário, ajuste e kits.

Nenhum processo operacional pode criar regra própria incompatível com o cadastro. As validações de integridade devem ocorrer no servidor.

Esta harmonização não encerra controles operacionais de lotes, localizações, saldos, reservas, movimentações, custos e autorizações, que permanecem subordinados às especificações próprias do fluxo de estoque.

## 9. Preços, custos e histórico comercial

Permanecem válidos os princípios estruturais do DOC-020:

1. Produto não é preço.
2. Preço vigente não é preço histórico.
3. Preço histórico não é necessariamente preço efetivamente praticado.
4. Custo de aquisição não é preço de venda.
5. Estoque não é venda.
6. Alterações futuras de preço ou custo não reescrevem fatos comerciais e financeiros históricos.

As decisões de M4 — Preços e os controles de pedidos, pagamentos e vendas permanecem subordinados às respectivas especificações e deliberações aprovadas. Esta harmonização cadastral não altera fórmulas, alçadas, autorizações ou regras financeiras definidas em outros documentos.

## 10. Precedência e referências

Esta harmonização deve ser lida em conjunto com os quatro Documentos Mestres, DEC-F1-009, ESP-M3-ATR-001 v1.0, ESP-M3-FCH-001 v0.4, DOC-005, DOC-019, MAP-FLUXO-ESTOQUE-001 e as decisões aplicáveis a preços, pedidos e pagamentos.

Em caso de conflito, prevalecem os documentos mestres e as decisões institucionais de maior autoridade. Este complemento não declara DOC-019 plenamente harmonizado: a delimitação completa dos parâmetros delegáveis por Tenant permanece pendente.

## 11. Tratamento dos trechos legados

Trechos do DOC-020 que afirmem que atributos, estados, transições, imagens ou associações de Grupo/Ramo permanecem integralmente pendentes devem ser interpretados conforme as decisões e especificações vigentes.

A matéria de imagens permanece parcialmente pendente quanto a formatos, armazenamento e política técnica de retenção. Matérias operacionais de estoque permanecem em seus controles próprios.

O histórico documental deve ser preservado. Esta harmonização não elimina versões anteriores nem converte pendências operacionais em matérias encerradas.

## 12. Situação

**Status:** revisão de trabalho aprovada para consolidação documental.  
**Implementação:** NÃO AUTORIZADA.  
**Produção:** NÃO ALTERADA.
