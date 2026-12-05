# DOC-022 — Revisão de Trabalho v0.2: Aquisição, Recebimento e Movimentação de Estoque

**Base preservada:** DOC-022 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** MINUTA DE REVISÃO CONTROLADA — PARA REVISÃO DO PROPRIETÁRIO  
**Referências:** Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-015 e DOC-021.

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

## 2. Pontos ainda pendentes
Permanecem pendentes: catálogo/hierarquia de localizações; granularidade de endereçamento físico; controle por lote, tamanho ou variação; estados técnicos de aquisição e recebimento; regras de concorrência; procedimentos de conferência e divergência; tratamento do Custo Médio em devoluções e ajustes; detalhes de autorização de ajustes ordinários.

## 3. Rastreabilidade e limites
DOC-022 v0.1 permanece preservado e em status conceitual/em validação. Esta minuta não altera os documentos mestres, não altera MAT-036, não concede permissões e não autoriza implementação.
