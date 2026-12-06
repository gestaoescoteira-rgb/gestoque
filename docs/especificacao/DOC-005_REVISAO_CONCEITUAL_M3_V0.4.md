# DOC-005 — Modelo de Dados Conceitual e Entidades
## Revisão conceitual M3 — revisão de trabalho v0.4

**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO — CONSOLIDAÇÃO DOCUMENTAL  
**Natureza:** Modelo conceitual  
**Implementação física:** NÃO DEFINIDA E NÃO AUTORIZADA

## 1. Objetivo e preservação

Esta revisão harmoniza o modelo conceitual do DOC-005 com as decisões aprovadas do domínio M3 — Catálogo. Complementa o documento-base e preserva seu histórico. Esclarece identidades, relações e responsabilidades conceituais, sem definir schema físico, tabelas, chaves técnicas, índices, tecnologia ou mecanismo de persistência.

## 2. Produto

Produto representa a identidade cadastral de um item comercializado ou controlado pelo Tenant. Pode possuir identificador persistente, nome, descrição, categoria, associações explícitas a Grupos/Ramos, atributos definidos para sua família, unidade de medida de estoque, imagens, estado cadastral e informações comerciais e operacionais.

Produto não representa saldo físico, Variação, Pedido, Venda ou Movimento de Estoque.

## 3. Variação

Variação representa uma configuração identificável de determinado Produto.

1. Toda Variação pertence a um Produto e possui identidade persistente própria.
2. Sua identidade é composta pelos atributos expressamente classificados como identificadores na ESP-M3-ATR-001 v1.0.
3. A combinação identificadora é única dentro do Produto e do Tenant.
4. Atributos descritivos, classificadores e operacionais não criam Variações automaticamente.
5. Cada Variação comercializável mantém controle individual de saldo, movimentações e operações.
6. Alterações materiais de identidade exigem nova identidade ou substituição formal, preservando histórico e referências.

Nem todo Produto precisa possuir Variações.

## 4. Categoria e Grupo/Ramo

Categoria representa classificação comercial e cadastral para organização, pesquisa e navegação.

Grupo/Ramo representa classificação organizacional do Tenant. Um Produto pode possuir associação explícita com um ou mais Grupos/Ramos válidos. Essas associações não são criadas automaticamente e não transformam Grupo/Ramo em Variação, unidade de estoque ou autorização.

## 5. Unidade de medida e conversão

A unidade de medida representa como as quantidades de determinado Produto são expressas e controladas. Cada Produto possui unidade de estoque definida e compatível com sua natureza.

Conversão representa equivalência expressamente cadastrada entre unidade de origem e unidade de destino para determinado Produto. Conceitualmente, possui identidade própria, Produto relacionado, unidades de origem e destino, fator, versão, início de vigência, responsável e situação.

Conversões versionadas preservam a interpretação das operações anteriores. Alterações não reescrevem quantidades históricas.

A precisão é definida por Produto e unidade. Produtos indivisíveis exigem quantidades inteiras; produtos fracionáveis respeitam precisão expressamente configurada. Este modelo não fixa limite universal de casas decimais nem escolhe tipo físico de armazenamento numérico.

## 6. Embalagem

Embalagem representa uma forma de apresentação quantitativa do mesmo Produto, com equivalência explícita em relação à unidade de estoque. Não cria automaticamente outro Produto ou Variação.

A conversão utilizada e a unidade original devem permanecer identificáveis no evento de aquisição ou recebimento.

## 7. Kit composto

Kit composto representa composição de Produtos ou Variações diferentes. Sua composição é identificável e versionada. Os componentes mantêm suas próprias identidades e controles de saldo, lote, localização e movimentação.

A montagem ou entrega gera eventos individualizados dos componentes, sem criação de saldo fictício. A alteração da composição não modifica operações anteriores.

## 8. Kit previamente montado e armazenado

Kit previamente montado e armazenado como unidade física é entidade conceitual específica, distinta de Produto comum. Possui identidade própria e mantém referência à composição e à versão efetivamente utilizadas na montagem.

O controle da unidade física não elimina a rastreabilidade dos componentes que a constituíram. Eventos operacionais de montagem, desmontagem, entrada, saída e inventário permanecem vinculados à especificação própria do fluxo de estoque.

## 9. Imagem

Imagem representa recurso associado ao cadastro do Produto. Um Produto pode possuir múltiplas imagens. A substituição preserva a relação histórica entre imagem anterior e substituta, incluindo responsável e data.

Imagens necessárias à auditoria devem ser preservadas. Imagens sem valor de auditoria podem observar prazo de retenção definido em política própria. Este modelo não define formato, armazenamento físico, serviço de arquivos ou política técnica de retenção.

## 10. Estado cadastral

Produto possui um dos cinco estados definidos na DEC-F1-009: Em elaboração, Ativo, Inativo, Descontinuado e Arquivado.

A máquina de estados e as transições aplicáveis são definidas na ESP-M3-FCH-001 v0.4. O estado cadastral não substitui elegibilidade operacional, disponibilidade, autorização ou situação de estoque.

## 11. Estoque e movimentação

Estoque representa posição quantitativa relacionada ao Produto e à Variação correspondente, dentro do Tenant. Produto não é estoque. Variação não é movimento. Saldo não é evento.

O saldo decorre dos movimentos reconhecidos conforme as regras operacionais aplicáveis. Unidade de estoque e precisão cadastradas devem ser respeitadas.

A definição completa de lotes, localizações, reservas, movimentações, inventário, ajustes, perdas, custos e conciliação permanece no domínio operacional de estoque.

## 12. Relações conceituais resumidas

| Entidade | Relação conceitual |
|---|---|
| Produto | Identifica o item cadastral dentro do Tenant |
| Variação | Pertence a um Produto e possui identidade própria |
| Categoria | Classifica Produtos |
| Grupo/Ramo | Classificação organizacional associável explicitamente a Produtos |
| Unidade de medida | Define a expressão quantitativa aplicável ao Produto |
| Conversão | Relaciona unidades para um Produto, com fator e versão |
| Embalagem | Apresentação quantitativa convertida para unidade de estoque |
| Kit composto | Composição de Produtos ou Variações |
| Kit montado | Entidade específica de unidade física previamente montada |
| Imagem | Recurso associado ao cadastro do Produto |
| Estoque | Posição quantitativa relacionada ao Produto e à Variação |
| Movimento de estoque | Evento que altera a posição de estoque |

## 13. Integridade e histórico

O modelo deve preservar identidade persistente de Produto e Variação; vínculos explícitos; histórico de alterações cadastrais; versões de conversões e composições; unidade original e conversão utilizada nas operações; referências de imagens anteriores e substitutas; relação entre movimentos e identidades correspondentes; isolamento entre Tenants; e rastreabilidade das operações e alterações relevantes.

Nenhuma alteração cadastral poderá reinterpretar retroativamente operações confirmadas.

## 14. Limites do modelo conceitual

Esta revisão não define schema físico ou tabelas, banco de dados ou tecnologia, tipos técnicos de campos, índices ou restrições físicas, mecanismo de armazenamento de imagens, mecanismo de cálculo ou persistência, implementação de conversões, regras de autorização, códigos PER ou alçadas, nem fechamento das pendências operacionais de estoque.

## 15. Referências

- Quatro Documentos Mestres institucionais.
- DEC-F1-009 — Deliberações do Domínio M3 — Catálogo.
- ESP-M3-ATR-001 v1.0.
- ESP-M3-FCH-001 v0.4.
- DOC-019 — Arquitetura de Configuração, Parametrização e Personalização por Tenant.
- DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial.
- MAP-FLUXO-ESTOQUE-001, revisão vigente.

## 16. Situação

**Status:** revisão conceitual aprovada para consolidação documental.  
**Implementação física:** NÃO DEFINIDA E NÃO AUTORIZADA.  
**Produção:** NÃO ALTERADA.
