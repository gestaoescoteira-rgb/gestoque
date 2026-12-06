# ESP-M3-FCH-001 — Fechamento cadastral do domínio M3
## Revisão v0.4

**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO — CONSOLIDAÇÃO DOCUMENTAL  
**Fase:** F1 — Fundação da Plataforma  
**Domínio:** M3 — Catálogo  
**Implementação:** NÃO AUTORIZADA

## 1. Finalidade e autoridade

Esta revisão consolida os critérios cadastrais complementares necessários ao fechamento documental do M3 — Catálogo. Complementa a DEC-F1-009, a ESP-M3-ATR-001 v1.0, os quatro Documentos Mestres e as decisões aprovadas do MAP-FLUXO-ESTOQUE-001. Preserva as decisões e aprovações anteriores. Não autoriza implementação, alteração de código, alteração no Lovable ou publicação em produção.

## 2. Identidade cadastral

1. Produto possui identidade própria e persistente dentro do Tenant.
2. Produto e Variação são entidades distintas, com identidades próprias e vínculos explícitos.
3. Cada Variação comercializável mantém controle individual de saldo, movimentações e operações.
4. A composição das Variações respeita a ESP-M3-ATR-001 v1.0.
5. Alterações materiais na identidade de Variação exigem nova identidade ou substituição formal, preservando histórico.
6. Produto pode ser associado explicitamente a um ou mais Grupos/Ramos do Tenant, sem associação automática.
7. Grupo/Ramo não constitui variação, unidade de estoque ou escopo de autorização.

## 3. Ciclo de vida cadastral

### 3.1 Estados

São mantidos os cinco estados da DEC-F1-009: Em elaboração, Ativo, Inativo, Descontinuado e Arquivado.

- **Em elaboração:** cadastro ainda não liberado para uso ordinário.
- **Ativo:** cadastro validado e elegível às operações permitidas.
- **Inativo:** impede novas operações incompatíveis, preservando saldos e compromissos.
- **Descontinuado:** impede novas aquisições e comercializações ordinárias, preservando estoque remanescente e compromissos.
- **Arquivado:** cadastro preservado, com identidade e histórico íntegros, impedido de uso ordinário.

Indisponibilidade temporária é condição operacional, não estado cadastral.

### 3.2 Matriz de transições

Legenda: P = permitida sob validação; C = condicional; X = proibida.

| Estado atual / destino | Em elaboração | Ativo | Inativo | Descontinuado | Arquivado |
|---|---:|---:|---:|---:|---:|
| Em elaboração | — | P | X | X | C |
| Ativo | X | — | C | C | C |
| Inativo | X | C | — | C | C |
| Descontinuado | X | C | X | — | C |
| Arquivado | C* | C* | C* | C* | — |

* A saída de Arquivado não representa escolha livre de destino. O cadastro retorna exclusivamente ao estado imediatamente anterior ao arquivamento, após revalidação. A transição para Em elaboração é possível quando esse era o estado anterior ao arquivamento.

### 3.3 Condições das transições

- **Em elaboração → Ativo:** dados obrigatórios, categoria, unidade, atributos e identidade válidos.
- **Em elaboração → Arquivado:** cadastro abandonado sem operações, saldos, vínculos ou dependências.
- **Ativo → Inativo:** bloqueia novas operações incompatíveis, preservando saldos, movimentos, reservas e compromissos.
- **Ativo → Descontinuado:** bloqueia aquisições e comercializações ordinárias, preservando estoque remanescente e compromissos.
- **Ativo → Arquivado:** sem saldo físico, custódia pendente, operações abertas, reservas e compromissos dependentes.
- **Inativo → Ativo:** revalidação; não restaura automaticamente autorizações ou configurações anteriores.
- **Inativo → Descontinuado:** decisão de encerrar aquisições/comercialização ordinárias.
- **Inativo → Arquivado:** sem saldo/custódia pendentes ou dependências incompatíveis.
- **Descontinuado → Ativo:** reativação expressa e revalidação.
- **Descontinuado → Arquivado:** sem saldo/custódia pendentes ou dependências incompatíveis.
- **Descontinuado → Inativo:** proibida diretamente; eventual reversão passa por Ativo e depois, se necessário, Inativo.
- **Arquivado → estado anterior:** restauração explícita ao estado imediatamente anterior, sujeita à revalidação cadastral e operacional.

### 3.4 Salvaguardas

1. É proibido arquivar Produto com saldo físico ou custódia pendente.
2. A restauração retorna exclusivamente ao estado anterior ao arquivamento.
3. Cadastro em elaboração abandonado pode ser arquivado sem operações ou dependências.
4. Nenhuma transição transfere automaticamente saldo, reserva, pedido, compromisso ou autorização.
5. Toda transição registra estado anterior e novo, responsável, data, hora e justificativa.
6. A validação ocorre no servidor; falha impede a transição integral.
7. Estado cadastral não substitui elegibilidade operacional ou autorização.
8. Arquivamento não é exclusão nem eliminação de histórico.

## 4. Unidades de medida, conversões e precisão

### 4.1 Unidade de estoque

1. Cada Produto possui unidade de medida de estoque compatível com sua natureza.
2. A unidade de estoque é a referência de controle das quantidades.
3. A unidade original informada em aquisição ou recebimento permanece registrada e rastreável.
4. Produtos indivisíveis exigem quantidades inteiras.
5. Produtos fracionáveis admitem somente a precisão expressamente configurada e compatível com sua natureza.

### 4.2 Cadastro e versionamento das conversões

Cada conversão possui identificador próprio, Produto, unidade de origem e destino, fator, versão, início de vigência, responsável pelo cadastro/alteração e situação (vigente, substituída ou inativada).

Conversão ainda não utilizada em operação confirmada pode ser corrigida com trilha auditável. Conversão utilizada em operação confirmada não pode ser alterada retroativamente; alterações criam nova versão e vigência próprias.

Operações anteriores preservam identificador, versão e fator utilizados. Operações em andamento são revalidadas quando afetadas. Não há recálculo automático do histórico.

### 4.3 Precisão e quantidade mínima operacional

1. A precisão é configurada por Produto e unidade, compatível com a natureza física e as conversões cadastradas.
2. A quantidade mínima operacional poderá ser definida por Produto, compatível com a precisão permitida.
3. Não se estabelece limite universal de casas decimais nesta revisão.
4. Limites técnicos máximos dependem de especificação posterior de compatibilidade e integridade.
5. Quantidades incompatíveis com a precisão ou quantidade mínima aplicável são bloqueadas.
6. Não se admite arredondamento ou correção silenciosa.

### 4.4 Exatidão e arredondamento

1. Conversões preservam a exatidão das quantidades físicas.
2. Cálculos mantêm precisão suficiente para preservar o resultado matemático.
3. O resultado é validado contra a precisão permitida.
4. Se não puder ser representado conforme a precisão cadastrada, a operação é bloqueada.
5. A correção ocorre na quantidade de origem ou por operação formal compatível.
6. Quantidade original e resultado convertido permanecem rastreáveis.
7. Arredondamento físico é distinto de arredondamento financeiro. Custo Médio, valores monetários e valorização seguem regras próprias.

## 5. Embalagens e kits

1. Embalagens do mesmo Produto são conversões explícitas cadastradas por Produto, por exemplo, uma caixa equivalente a doze unidades.
2. A operação registra unidade original, conversão e versão utilizadas; a quantidade convertida é incorporada à unidade de estoque.
3. Kit composto é conceito distinto de embalagem.
4. Kit composto pode reunir Produtos ou Variações diferentes, cujos componentes mantêm saldos, lotes, localizações e rastreabilidade próprios.
5. Montagem ou entrega gera movimentos individualizados dos componentes; a composição não cria saldo fictício nem substitui seus saldos.
6. Alterações da composição não modificam operações anteriores.
7. Kit previamente montado e armazenado como unidade física possui entidade e identidade próprias, distintas de Produto comum, com rastreabilidade da composição e versão utilizadas na montagem.

## 6. Integração das regras com as operações

As regras de unidade, precisão, conversão, identidade e composição são aplicadas uniformemente:

| Processo | Regra de integração |
|---|---|
| Aquisição e recebimento | Registrar unidade original, conversão, versão e quantidade incorporada à unidade de estoque |
| Reserva | Utilizar unidade de estoque e Variação correspondente |
| Separação e entrega | Validar quantidade, precisão e saldo |
| Transferência | Preservar unidade, Variação, lote e localizações de origem e destino |
| Devolução | Vincular à operação original e registrar quantidade efetivamente retornada |
| Inventário | Contar na unidade de estoque, respeitando a precisão |
| Ajuste | Gerar movimento próprio, autorizado e rastreável |
| Kits compostos | Movimentar individualmente os componentes conforme composição e versão aplicáveis |
| Kit previamente montado | Controlar a entidade própria e rastrear a composição utilizada na montagem |

Nenhum processo operacional pode criar regra própria contrária à unidade, precisão, conversão ou identidade cadastrada. As validações de integridade ocorrem no servidor.

## 7. Configurações por Tenant

1. Configurações do Tenant respeitam a governança central da Plataforma.
2. O Tenant não pode criar estados estruturais, atalhos ou transições incompatíveis com a máquina central.
3. Parâmetros delegáveis devem possuir escopo, precedência, versão, vigência e histórico identificáveis.
4. Configuração local não pode modificar identidade, integridade histórica, isolamento entre Tenants ou regras centrais de segurança.
5. A delimitação dos parâmetros cadastrais e operacionais delegáveis permanece sujeita a especificação própria, sem presumir delegação não aprovada.

## 8. Imagens

1. O cadastro pode manter múltiplas imagens vinculadas ao Produto.
2. Substituições preservam histórico e metadados da imagem anterior e da substituta, incluindo responsável e data.
3. Imagens sem valor de auditoria podem observar prazo de retenção definido em política própria.
4. Imagens necessárias à auditoria devem ser preservadas e não podem ser excluídas enquanto mantiverem esse valor.
5. Formatos, armazenamento, política técnica de retenção e critérios de classificação dependem de especificação técnica própria.

## 9. Saneamento cadastral

Possíveis duplicidades, semelhanças de nome ou inconsistências de classificação devem ser analisadas antes de qualquer consolidação. Não haverá fusão automática de Produtos ou Variações. Qualquer consolidação exige decisão formal e preservação das identidades, referências e históricos.

## 10. Limites e pendências

Esta especificação consolida regras cadastrais e de integração necessárias ao M3. Permanecem em controle operacional próprio lotes, localizações, reservas, disponibilidade, movimentações, inventário, conciliação, devoluções, perdas, ajustes, custos e autorizações.

A aprovação não declara automaticamente o M3 integralmente fechado. O fechamento depende da harmonização documental e da verificação das pendências cadastrais e de integração remanescentes.

PEN-010 e PEN-011 permanecem abertas em seus escopos. Esta revisão não cria códigos PER, permissões, alçadas ou escopos de autorização.

## 11. Referências

- Quatro Documentos Mestres institucionais.
- DEC-F1-009 — Deliberações do Domínio M3 — Catálogo.
- ESP-M3-ATR-001 v1.0 — Atributos por Família de Produtos.
- DOC-005 — Modelo de Dados Conceitual e Entidades.
- DOC-019 — Arquitetura de Configuração, Parametrização e Personalização por Tenant.
- DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial.
- MAP-FLUXO-ESTOQUE-001 v1.47.
- DOC-015, DOC-022 e DOC-025, revisões de trabalho vigentes.

## 12. Histórico e autoridade

- **v0.1:** minuta inicial de fechamento cadastral.
- **v0.2:** consolidação das deliberações complementares.
- **v0.3:** incorporação da matriz de transições e das deliberações de arquivamento e restauração.
- **v0.4:** correção da restauração para Em elaboração e consolidação detalhada das decisões aprovadas sobre conversões, precisão, quantidade mínima, embalagens, kits e integração operacional.

**Aprovação:** v0.4 aprovada pelo proprietário em 2026-12-05 para consolidação documental.  
**Implementação:** NÃO AUTORIZADA.  
**Produção:** NÃO ALTERADA.
