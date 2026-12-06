# DOC-025 — Revisão de Trabalho v0.5: Inventário, Ajustes e Conciliação de Estoque

**Base preservada:** DOC-025 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** REVISÃO DE TRABALHO HARMONIZADA — PUBLICADA CONFORME AUTORIZAÇÃO DO PROPRIETÁRIO  
**Referências:** ESP-M3-ATR-001 v1.0; ESP-M3-FCH-001 v0.5; Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-015, DOC-021, DOC-022 e DOC-024.

> Revisão delta; não substitui os arquivos oficiais DOC-025 v0.1. Não autoriza implementação nem ajuste automático de saldos.

## 1. Atualizações conceituais a incorporar

### 1.1 Periodicidade e abrangência
Deverá ocorrer inventário pelo menos uma vez a cada período de 12 meses. O responsável pelo Tenant poderá configurar periodicidade mais frequente. O inventário poderá ser geral ou parcial, conforme escopo formalmente definido por produto, categoria ou localização.

### 1.2 Estoque sob custódia externa
A contagem física deverá incluir os itens mantidos em guarda temporária externa. A quantidade deverá ser identificada por produto, localização/referência de guarda e custodiante, sem excluir tais unidades do estoque físico controlado.

### 1.3 Procedimento de corte e conciliação
O procedimento de trabalho aprovado compreende:
1. abertura formal, com escopo, responsáveis e momento do corte;
2. registro de snapshot imutável do saldo no instante do corte;
3. controle temporário das movimentações ordinárias dos produtos/localizações abrangidos;
4. registro separado de movimentações excepcionais posteriores ao corte, com timestamp, quantidade, origem, destino e responsáveis;
5. contagem física, inclusive de itens em custódia externa;
6. cálculo do saldo esperado para o momento efetivo da contagem, considerando os movimentos posteriores ao corte;
7. análise das divergências e recontagem quando necessária;
8. vedação de ajuste automático;
9. eventual ajuste por novo movimento justificado, autorizado e auditável;
10. encerramento com preservação da contagem, snapshot, conciliação, divergências, decisões e histórico.

Exemplo: snapshot de 50 unidades no corte e entrada posterior de 5 unidades resultam em saldo esperado de 55 para a contagem. Se forem contadas 53, a divergência de 2 unidades exige análise, não correção automática.

### 1.4 Reserva, bloqueio e disponibilidade
A contagem física não transforma automaticamente unidades comprometidas ou bloqueadas em disponíveis. O inventário deverá preservar a distinção entre quantidade física, utilizável, comprometida, bloqueada e sob custódia externa.

### 1.5 Estoque negativo
Uma operação válida não deverá produzir saldo negativo. Saídas superiores à quantidade efetivamente movimentável devem ser impedidas. Os mecanismos técnicos para concorrência e integridade permanecem pendentes de especificação.

### 1.6 Perdas e custo
Divergência não equivale automaticamente a perda. A perda deve ser apurada e formalizada; sua baixa depende de autorização em dupla custódia e sua valorização utiliza o Custo Médio imediatamente anterior, conforme DOC-021. Ajustes de inventário são novos movimentos e preservam o histórico.

### 1.7 Granularidade da contagem por variação

Quando um Produto possuir variações comercializáveis definidas na ESP-M3-ATR-001 v1.0, a contagem física, o saldo esperado, a divergência, a recontagem e eventual ajuste deverão identificar a variação específica. Não se admite compensar divergência entre variações distintas como se fossem uma única quantidade do Produto. A contagem deverá manter separadas as dimensões de variação, lote e localização, quando aplicáveis, além das condições física, utilizável, comprometida e bloqueada. A especificação não presume lote obrigatório para todos os produtos. Unidade de estoque, conversões e precisão seguem as regras consolidadas na ESP-M3-FCH-001 v0.4.

## 2. Pontos ainda pendentes
Permanecem pendentes: critérios para dupla contagem e recontagem; alçadas para ajustes ordinários e materialidade; catálogo/hierarquia e granularidade de localizações; critérios de controle por lote; controle de concorrência durante corte e contagem; política de retenção; tratamento econômico de avarias e ajustes; classificação detalhada de divergências; auditorias extraordinárias. A identidade e composição das variações estão definidas na ESP-M3-ATR-001 v1.0; sua identificação obrigatória nas contagens, divergências e ajustes fica incorporada nesta revisão.

## 3. Harmonização de unidade, conversão e precisão — v0.5

A contagem, o saldo esperado, a divergência, a recontagem e eventual ajuste devem utilizar a unidade de estoque definida para o Produto e respeitar a precisão configurada, conforme ESP-M3-FCH-001 v0.5. Quando houver conversão válida aplicável, sua identidade e versão devem permanecer rastreáveis, sem recálculo retroativo de movimentos confirmados. Produtos indivisíveis exigem quantidades inteiras; produtos fracionáveis respeitam a precisão e a quantidade mínima operacional, quando definida. Quantidades incompatíveis devem ser bloqueadas, sem arredondamento físico silencioso.

A contagem por variação permanece obrigatória quando houver variações comercializáveis. Lote e localização são dimensões independentes, quando aplicáveis. A harmonização não define a política de lotes, localizações, concorrência, corte técnico ou alçadas de ajuste.

## 4. Rastreabilidade e limites
A periodicidade mínima anual e o procedimento conceitual de corte estão consolidados para esta revisão. A implementação técnica do bloqueio/corte, concorrência e ajustes depende de especificação própria. Esta revisão não altera MAT-036, não concede permissões e não autoriza implementação.


## 5. Registro desta revisão v0.5

Esta revisão incorpora a identidade e a composição das variações comercializáveis definidas na ESP-M3-ATR-001 v1.0. O saldo e as movimentações de estoque devem identificar a variação comercializável correspondente, quando aplicável. A definição não cria lote, unidade de medida, localização, estado, alçada ou permissão por inferência. As matérias ainda abertas permanecem listadas como pendências e dependem de deliberação e especificação próprias. As versões v0.2 e v0.3 permanecem preservadas. Esta revisão não altera os documentos mestres, não concede permissões e não autoriza implementação.


## 6. Harmonização documental v0.5

Esta revisão foi harmonizada com a ESP-M3-FCH-001 v0.4, o ADENDO-DEC-F1-009 v0.1 e o ADENDO-DOC-019 v0.1. As regras cadastrais de Produto/Variação, unidade, conversão, precisão, embalagens e kits deixam de ser apresentadas como indefinições do M3. A aplicação transacional permanece no escopo deste documento e do fluxo operacional correspondente. As pendências operacionais expressamente listadas permanecem abertas e não são resolvidas por esta harmonização.

As versões v0.1 a v0.4 e os documentos mestres originais permanecem preservados. Esta revisão não altera MAT-036, não cria permissões ou alçadas, não encerra PEN-010/PEN-011 e não autoriza implementação.
