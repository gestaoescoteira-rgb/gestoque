# DOC-015 — Revisão de Trabalho v0.5: Máquina de Estados de Estoque

**Base preservada:** DOC-015 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** REVISÃO DE TRABALHO HARMONIZADA — PUBLICADA CONFORME AUTORIZAÇÃO DO PROPRIETÁRIO  
**Referências:** ESP-M3-ATR-001 v1.0; ESP-M3-FCH-001 v0.5; Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-022 a DOC-026.

> Esta revisão não substitui o DOC-015 v0.1 nem altera os arquivos oficiais originais. É uma revisão delta: as seções não tratadas abaixo permanecem conforme a versão-base, sujeitas à revisão integral antes de eventual emissão de nova versão oficial. Não autoriza implementação.

## 1. Atualizações conceituais a incorporar

### 1.1 Dimensões distintas do estoque
A representação do estoque não deverá concentrar em um único status informações de naturezas diferentes. Devem ser distinguidos, no mínimo:
- quantidade física;
- condição de utilização (utilizável, bloqueada ou em avaliação);
- quantidade comprometida/reservada;
- etapa operacional (separação, guarda temporária, entrega definitiva, devolução);
- localização física;
- custodiante;
- eventos e histórico.

A futura especificação deverá definir a combinação e precedência dessas dimensões, evitando dupla dedução de quantidades simultaneamente reservadas e bloqueadas.

### 1.2 Disponibilidade e reserva
A disponibilidade considera unidades fisicamente existentes, utilizáveis e não comprometidas, respeitadas as demais restrições. A reserva é vinculada ao pedido e ao solicitante; enquanto ativa, impede destinar as unidades a outro pedido. Não há expiração automática. A liberação depende de entrega definitiva, cancelamento ou outro evento formal autorizado.

A reserva física é independente da condição financeira. Pagamento confirmado quita ou reduz a obrigação correspondente, mas não libera a reserva. Liberação excepcional pelo responsável pelo estoque não equivale a pagamento e não extingue a obrigação.

### 1.3 Localização e custódia
O estoque deverá ser controlado por localização física dentro do Tenant, incluindo loja e outros locais. Transferências internas registram origem, destino, quantidade, momento e responsáveis. Itens em guarda temporária externa continuam integrando o estoque físico controlado, com custodiante e localização/referência de guarda identificados.

A guarda temporária autorizada pode permitir o uso previsto, mas não constitui entrega definitiva nem baixa física ordinária. Somente o responsável pelo estoque solicita formalmente o retorno e confirma o retorno físico.

### 1.4 Entrega definitiva e baixa ordinária
A entrega definitiva e a baixa física ordinária serão registradas em um único evento operacional, com dois efeitos rastreáveis: confirmação do recebimento e redução simultânea da quantidade física sob controle. O responsável pelo estoque autoriza a baixa; o chefe de seção ou o responsável pelo associado confirma o recebimento, conforme o caso.

Entrega parcial gera evento próprio para a quantidade efetivamente entregue; o restante permanece comprometido, salvo liberação formal.

### 1.5 Devolução, avaria e perda
A devolução parcial gera novo evento vinculado à entrega original. A quantidade retornada permanece em avaliação/bloqueio até inspeção e confirmação de condição utilizável.

Perda não se confunde com baixa ordinária. A baixa patrimonial excepcional exige processo formal e dupla custódia do responsável pelo estoque e de um diretor. A mera inadimplência, o cancelamento ou a guarda temporária não geram baixa automática.

### 1.6 Inventário e saldo negativo
O inventário inclui itens sob custódia externa e não produz ajuste automático. Divergências exigem análise; eventual ajuste é novo movimento justificado, autorizado e auditável. Operação válida não deverá produzir saldo negativo; os controles técnicos de concorrência permanecem pendentes.

## 2. Decisões consolidadas e pontos ainda pendentes

**Consolidados para a revisão:** reserva sem expiração automática; independência entre reserva e pagamento; controle por localização/custódia; entrega e baixa ordinária em evento único; entregas e devoluções parciais; baixa por perda em dupla custódia; inventário com custódia externa; vedação de saldo negativo em operação válida.

**Permanecem pendentes:** matriz integral de estados/transições e precedência; momento operacional exato de criação da reserva em cada fluxo; nomenclatura técnica e transições; critérios de aplicação e rastreabilidade de lotes; alçadas de ajustes ordinários; controles de concorrência; especificação técnica do corte de inventário. A identidade e a composição das variações comercializáveis estão definidas na ESP-M3-ATR-001 v1.0; sua identificação operacional permanece vinculada às dimensões independentes de lote, unidade, localização e condição.

## 3. Rastreabilidade e limites
Esta revisão delta deriva da Consolidação v0.1 e do Adendo de Harmonização v0.1, sem alterar o status conceitual/em validação do DOC-015. Não altera a MAT-036, não concede permissões, não encerra pendências de governança e não autoriza implementação.


## 4. Harmonização de unidade, conversão e precisão — v0.5

As regras cadastrais e de conversão aprovadas na ESP-M3-FCH-001 v0.5 deixam de ser tratadas como pendências deste documento. A unidade de medida é definida por Produto, compatível com sua natureza. Conversões são explícitas, cadastradas e validadas por Produto, versionadas e preservadas nas operações confirmadas. A quantidade original, a unidade de origem, o fator e a versão da conversão permanecem rastreáveis. Produtos indivisíveis exigem quantidades inteiras; produtos fracionáveis obedecem à precisão configurada e à quantidade mínima operacional, quando definida. Quantidades incompatíveis são bloqueadas, sem arredondamento físico silencioso.

A aplicação operacional dessas regras aos eventos de estoque continua sujeita à especificação e validação dos fluxos próprios. Permanecem fora do escopo desta revisão a definição de lotes, localizações, concorrência, corte de inventário e alçadas.

## 5. Registro desta revisão v0.5

Esta revisão incorpora a identidade e a composição das variações comercializáveis definidas na ESP-M3-ATR-001 v1.0. O saldo e as movimentações de estoque devem identificar a variação comercializável correspondente, quando aplicável. A definição não cria lote, unidade de medida, localização, estado, alçada ou permissão por inferência. As matérias ainda abertas permanecem listadas como pendências e dependem de deliberação e especificação próprias. As versões v0.2 e v0.3 permanecem preservadas. Esta revisão não altera os documentos mestres, não concede permissões e não autoriza implementação.


## 6. Harmonização documental v0.5

Esta revisão foi harmonizada com a ESP-M3-FCH-001 v0.4, o ADENDO-DEC-F1-009 v0.1 e o ADENDO-DOC-019 v0.1. As regras cadastrais de Produto/Variação, unidade, conversão, precisão, embalagens e kits deixam de ser apresentadas como indefinições do M3. A aplicação transacional permanece no escopo deste documento e do fluxo operacional correspondente. As pendências operacionais expressamente listadas permanecem abertas e não são resolvidas por esta harmonização.

As versões v0.1 a v0.4 e os documentos mestres originais permanecem preservados. Esta revisão não altera MAT-036, não cria permissões ou alçadas, não encerra PEN-010/PEN-011 e não autoriza implementação.
