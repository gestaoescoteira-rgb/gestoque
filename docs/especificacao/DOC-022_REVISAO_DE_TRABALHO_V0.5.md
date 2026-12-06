# DOC-022 — Revisão de Trabalho v0.5: Aquisição, Recebimento e Movimentação de Estoque

**Base preservada:** DOC-022 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** REVISÃO DE TRABALHO HARMONIZADA — PUBLICADA CONFORME AUTORIZAÇÃO DO PROPRIETÁRIO  
**Referências:** ESP-M3-ATR-001 v1.0; ESP-M3-FCH-001 v0.5; Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-015 e DOC-021.

> Revisão delta; não substitui nem reemite os arquivos oficiais DOC-022 v0.1. Os trechos não tratados permanecem conforme a versão-base, sujeitos a compatibilização editorial. Não autoriza implementação.

## 1. Atualizações conceituais a incorporar

### 1.1 Aquisição e recebimento
Aquisição e recebimento permanecem eventos distintos. Somente a quantidade efetivamente recebida, conferida e validada incrementa o estoque. Recebimentos parciais continuam permitidos e devem preservar a referência à aquisição original, registrando quantidades recebidas e pendentes separadamente.

### 1.2 Localizações físicas
O controle de estoque deverá admitir múltiplas localizações físicas dentro do Tenant, incluindo loja e outros locais de armazenamento ou guarda. O saldo deverá ser rastreável por produto e localização, sem confundir transferência interna com aquisição, venda ou entrega definitiva.

### 1.3 Transferências internas
Transferências entre localizações são movimentações internas e devem registrar, no mínimo, origem, destino, produto, quantidade, momento e responsáveis. A transferência não altera, por si só, a condição financeira nem representa baixa patrimonial por entrega.

### 1.4 Guarda temporária externa
A guarda temporária deverá identificar quantidade, custodiante e localização/referência de guarda. O item continua integrando o estoque físico sob controle do Tenant e deverá ser incluído no inventário. A autorização de guarda pode permitir o uso previsto, mas não representa entrega definitiva nem baixa física ordinária. Somente o responsável pelo estoque solicita formalmente o retorno e confirma o retorno físico.

### 1.5 Reserva e disponibilidade
A reserva física vincula unidades a um pedido e impede seu uso em outro pedido enquanto ativa. Não expira automaticamente; sua liberação depende de evento formal. Pagamento confirmado não libera automaticamente a reserva. A disponibilidade deverá considerar quantidade utilizável, bloqueios e compromissos, sem dupla dedução.

### 1.6 Saída ordinária e perda
A entrega definitiva e a baixa física ordinária são registradas em um único evento, preservando a distinção entre o fato de entrega e o efeito de baixa. Perda é evento excepcional separado, sujeito a processo formal e dupla custódia. A perda é valorizada pelo Custo Médio imediatamente anterior à baixa, conforme DOC-021.

### 1.7 Identidade da variação no recebimento e nas movimentações

Quando aplicável, cada linha de aquisição, recebimento, entrada, transferência ou saída deverá referenciar a variação comercializável definida na ESP-M3-ATR-001 v1.0, e não apenas o Produto genérico. O recebimento deverá validar a identidade da variação antes de incrementar seu saldo. Transferências e devoluções preservam a mesma identidade, salvo substituição formalmente registrada e autorizada. A variação não substitui lote, unidade de medida, conversão ou localização; essas dimensões permanecem independentes.

## 2. Pontos ainda pendentes
Permanecem pendentes: catálogo/hierarquia e ciclo de vida de localizações; granularidade de endereçamento físico; critérios de ativação e rastreabilidade de lote; estados técnicos de aquisição e recebimento; regras de concorrência; procedimentos de conferência e divergência; tratamento do Custo Médio em devoluções e ajustes; detalhes de autorização de ajustes ordinários. A identidade e a composição das variações comercializáveis estão definidas na ESP-M3-ATR-001 v1.0. Esta revisão incorpora a referência obrigatória à variação correspondente nos fluxos e registros em que ela se aplica; lote, unidade, conversão e localização permanecem dimensões independentes.

## 3. Harmonização de unidade, conversão, embalagens e kits — v0.5

A aquisição e o recebimento devem respeitar a unidade de estoque definida para o Produto e as conversões explícitas, cadastradas, validadas e versionadas conforme ESP-M3-FCH-001 v0.5. O registro do recebimento preserva a quantidade e a unidade originalmente informadas, a conversão aplicada e sua versão, bem como a quantidade incorporada à unidade de estoque. Conversão utilizada em operação confirmada não pode ser alterada retroativamente; mudança material gera nova versão, sem recálculo do histórico.

Embalagens do mesmo Produto são tratadas como conversões explícitas (por exemplo, uma caixa contendo quantidade definida de unidades). Kits compostos são conceito distinto: seus componentes mantêm identidade, saldo, lote e localização próprios, quando aplicáveis. A montagem ou entrega movimenta individualmente os componentes conforme composição aplicável. Kit previamente montado e armazenado como unidade física possui identidade própria e rastreabilidade da composição utilizada. Estas regras não criam saldo fictício nem autorizam substituir o controle individual dos componentes.

A quantidade recebida deve respeitar a precisão configurada por Produto/unidade e a natureza fracionável ou indivisível do item. Resultados incompatíveis devem ser bloqueados; não se admite arredondamento físico silencioso. A validação deve ocorrer no servidor, sem depender exclusivamente da interface.

## 4. Rastreabilidade e limites
DOC-022 v0.1 permanece preservado e em status conceitual/em validação. Esta revisão não altera os documentos mestres, não altera MAT-036, não concede permissões e não autoriza implementação.


## 5. Registro desta revisão v0.5

Esta revisão incorpora a identidade e a composição das variações comercializáveis definidas na ESP-M3-ATR-001 v1.0. O saldo e as movimentações de estoque devem identificar a variação comercializável correspondente, quando aplicável. A definição não cria lote, unidade de medida, localização, estado, alçada ou permissão por inferência. As matérias ainda abertas permanecem listadas como pendências e dependem de deliberação e especificação próprias. As versões v0.2 e v0.3 permanecem preservadas. Esta revisão não altera os documentos mestres, não concede permissões e não autoriza implementação.


## 6. Harmonização documental v0.5

Esta revisão foi harmonizada com a ESP-M3-FCH-001 v0.4, o ADENDO-DEC-F1-009 v0.1 e o ADENDO-DOC-019 v0.1. As regras cadastrais de Produto/Variação, unidade, conversão, precisão, embalagens e kits deixam de ser apresentadas como indefinições do M3. A aplicação transacional permanece no escopo deste documento e do fluxo operacional correspondente. As pendências operacionais expressamente listadas permanecem abertas e não são resolvidas por esta harmonização.

As versões v0.1 a v0.4 e os documentos mestres originais permanecem preservados. Esta revisão não altera MAT-036, não cria permissões ou alçadas, não encerra PEN-010/PEN-011 e não autoriza implementação.
