# GESTOQUE — Mapa de Pendências e Decisões do Fluxo de Estoque

**Identificador:** MAP-FLUXO-ESTOQUE-001  
**Versão:** 1.47  
**Data:** 2026-12-05
**Histórico:** v1.47 harmoniza a leitura da ESP-M3-ATR-001 v1.0 com DOC-015, DOC-022, DOC-025 e MAT-036; corrige a situação vigente das pendências de atributos e da identidade de variações, sem encerrar pendências operacionais. v1.46 consolida a matriz de atributos obrigatórios, domínios, composição de variações e classificações especializadas, conforme ESP-M3-ATR-001 v1.0; preserva a v1.45 e versões anteriores. v1.45 registra a harmonização parcial vinculada à ESP-M3-ATR-001 v0.1. v1.44 registra as decisões 672 a 701 sobre identidade, ciclo de vida, alterações e governança cadastral de produtos e variações; preserva a v1.43 e versões anteriores. v1.43 registra as decisões 642 a 671 sobre governança de configurações e políticas operacionais por Tenant, versões, vigência, validação, aplicação e auditoria; preserva versões anteriores.  v1.43 registra as decisões 642 a 671 sobre governança de configurações e políticas operacionais por Tenant, versões, vigência, validação, aplicação e auditoria; preserva a v1.42 e versões anteriores. v1.42 registra as decisões 612 a 641 sobre continuidade operacional, cópias de segurança, restauração, contingência e retomada segura; preserva versões anteriores. v1.41 registra as decisões 582 a 611 sobre integridade dos dados, proteção de registros, validação de contexto e autorização, concorrência, prevenção de duplicidade e auditoria; preserva versões anteriores.  v1.39 registra as decisões 522 a 551 sobre aprendizado institucional, causas, ações corretivas e preventivas, verificação de eficácia, riscos residuais, controles preventivos e indicadores de recorrência; preserva a v1.38 e versões anteriores. v1.38 registra as decisões 492 a 521 sobre investigação, coleta de evidências, diligências, recuperação, conclusões, encaminhamentos, regularização e conciliação de ocorrências patrimoniais; preserva a v1.37 e versões anteriores. v1.37 registra as decisões 462 a 491 sobre ocorrências durante a guarda, danos, consumo, extravios, evidências, análise, autorização, perda e conciliação; preserva a v1.36 e versões anteriores. v1.36 registra as decisões 432 a 461 sobre guarda temporária, cadeia de custódia, transferência, uso, acompanhamento, retorno, ocorrências e conciliação; preserva a v1.35 e versões anteriores. v1.35 registra as decisões 402 a 431 sobre identidade e ciclo de vida das reservas, reprogramação, indisponibilidades, liberação, encerramento, conflitos, concorrência e auditoria; preserva a v1.34 e versões anteriores. v0.2 registra saldo individual por variação comercializável; v0.3 registra capacidade de controle por lote, configurável conforme o produto; v0.4 registra a adoção de unidades de medida definidas por produto; v0.5 registra conversões explícitas cadastradas por produto, sem presunção automática; v0.6 registra fracionamento condicionado à natureza da unidade de medida; v0.7 estabelece precisão decimal configurável por produto, compatível com sua unidade de medida; v0.8 proíbe arredondamento silencioso e exige correção explícita quando a quantidade exceder a precisão configurada; v0.9 estabelece quantidade estritamente positiva por movimentação, bloqueio de resultados incompatíveis em conversões/cálculos e alteração prospectiva e auditável da precisão; v1.0 estabelece identificação única de produtos por Tenant, identificação e saldo independentes por variação e regras de inativação/exclusão com preservação de histórico; v1.1 estabelece código interno automático com identificadores externos complementares, critérios de atributos/variações e histórico auditável de alterações cadastrais; v1.2 estabelece unicidade de código de barras por Tenant, alertas de possível duplicidade sem fusão automática e alteração controlada da identidade/composição de produto já movimentado; v1.3 estabelece categorias hierárquicas por Tenant, descontinuação controlada e indicação informativa de produtos substitutos; v1.4 define o tratamento do estoque remanescente, das operações preexistentes e da reativação de produtos descontinuados; v1.5 define estrutura hierárquica sem ciclos, arquivamento de categorias referenciadas e reclassificação rastreável de produtos; v1.6 estabelece inativação de categorias sem produtos ativos, categoria principal obrigatória para produtos ativos e exclusão restrita a categorias nunca utilizadas e sem referências; v1.7 define os efeitos da reclassificação sobre operações em andamento, produtos descontinuados e alterações da hierarquia; v1.8 disciplina arquivamento de categorias com descendentes, movimentação de subárvores e restauração de categorias arquivadas; v1.9 estabelece regras de unicidade de nomes entre irmãs, renomeação rastreável e ordenação de apresentação independente da hierarquia; v1.10 define comparação de nomes, obrigatoriedade do nome e revalidação em restauração/movimentação; v1.11 define profundidade hierárquica sem limite funcional fixo, escopo de classificação principal, bloqueios envolvendo categorias arquivadas e preservação da classificação de produtos na movimentação de subárvores; v1.12 detalha a movimentação de subárvores com descendentes arquivados, a movimentação de categorias arquivadas, a movimentação para a raiz, a preservação dos estados individuais e a validação integral sem movimentação parcial; v1.13 consolida os critérios de exclusão definitiva de categorias nunca utilizadas, não reutilização de identificadores, preservação de categorias arquivadas referenciadas, exclusão individual sem descendentes e vedação de exclusão em cascata; v1.14 estabelece princípios para cadastro de localizações por Tenant, saldo por localização, guarda externa e transferências internas, inclusive trânsito, recebimento parcial e divergências.  ; v1.15 registra as decisões 82 a 91 sobre distinção entre aquisição e recebimento, origem e registro da aquisição, recebimentos vinculados e parciais, conferência e validação antes da entrada no saldo, divergências, itens avariados/não conformes, rastreabilidade e cancelamento após recebimento parcial.; v1.16 registra as decisões 92 a 101 sobre devolução a fornecedor, bloqueio e saída física de itens devolvidos, preservação dos eventos originais, separação dos efeitos físicos e financeiros, avarias posteriores ao recebimento, entradas por doação e inventário de abertura sem simulação de aquisições.; v1.17 registra as decisões 102 a 111 sobre formalização do inventário, escopo geral ou parcial, identificação da contagem, inclusão da custódia externa, distinção entre quantidades físicas/comprometidas/bloqueadas, tratamento de divergências, recontagem, ajuste por movimento próprio, encerramento rastreável e alçadas institucionais.; v1.18 registra as decisões 112 a 121 sobre identificação e conteúdo mínimo das movimentações, vínculo com eventos de origem, preservação de eventos confirmados, reconstrução histórica de saldos, rastreabilidade de quantidades e conversões, vedação de quantidades não positivas, preservação diante de alterações cadastrais, transferências em trânsito e trilha de auditoria.; v1.19 registra as decisões 122 a 131 sobre correção integral ou parcial, vínculo e preservação do evento original, análise de dependências, vedação de edição direta após confirmação, reversão física condicionada ao fato ocorrido, compensação por evento independente e reconciliação posterior.; v1.20 registra as decisões 132 a 146 sobre classificação e solicitação de correções, análise e autorização prévias, dependências, validações de escopo e integridade, temporalidade, idempotência, falhas parciais, estados do ciclo de vida e reconciliação de encerramento; v1.21 registra as decisões 147 a 161 sobre decisão formal, recusa, cancelamento, retirada, aprovação parcial, limites da efetivação, conflitos, reapreciação, evidências e rastreabilidade das responsabilidades; v1.22 registra as decisões 162 a 176 sobre estados próprios das solicitações corretivas, transições, espera por informações e autorização, efetivação, encerramento, estados finais e histórico das mudanças; v1.23 registra as decisões 177 a 191 sobre identificação das tentativas de efetivação, classificação de falhas, resultados desconhecidos, retomada segura, prevenção de duplicidades, efeitos parciais, recuperação e reconciliação; v1.24 registra as decisões 192 a 206 sobre limites e condições das retentativas, validade da autorização, distinção entre retentativa automática e intervenção humana, esgotamento de tentativas e encerramento próprio de cada tentativa; v1.25 registra as decisões 207 a 221 sobre identidade, escopo, validade, histórico, alteração, revogação e cancelamento das autorizações, bem como sua vinculação ao Tenant e ao contexto operacional; v1.26 registra as decisões 222 a 236 sobre identificação, análise, prevenção, resolução e encerramento de conflitos entre solicitações corretivas e operações concorrentes; v1.27 registra as decisões 237 a 251 sobre dependências diretas e indiretas, pré-requisitos, ordem de tratamento, revalidação, reconciliação e encerramento das correções; v1.28 registra as decisões 252 a 266 sobre critérios de encerramento, confirmação dos efeitos, conclusão parcial, evidências, reconciliação final, divergências remanescentes e declaração delimitada de conclusão; v1.29 registra as decisões 267 a 281 sobre reapreciação após encerramento, novas evidências, solicitações posteriores, preservação dos efeitos anteriores e vínculo histórico; v1.30 registra as decisões 282 a 296 sobre triagem de ocorrências posteriores, avaliação de risco, preservação de evidências, encaminhamento e distinção entre triagem e resolução; v1.31 registra as decisões 297 a 311 sobre gravidade, prioridade, impactos, acompanhamento e encaminhamento institucional das ocorrências; v1.32 registra as decisões 312 a 341 sobre geração e rastreabilidade de obrigações, confirmação de pagamentos, inadimplência, créditos, restituições, cancelamentos, reconhecimento de venda/receita, efeitos financeiros de devoluções e perdas, descontos, produtos gratuitos, estornos, reabertura e conciliação; v1.33 registra as decisões 342 a 371 sobre estrutura das quantidades, dimensões operacionais independentes, reserva, bloqueio, separação, guarda, entrega e cálculo da disponibilidade; v1.34 registra as decisões 372 a 401 sobre alocação de estoque aos pedidos, seleção de unidades, separação, substituição, realocação, atendimento parcial e rastreabilidade da fila.
**Status:** DOCUMENTO DE TRABALHO — DIAGNÓSTICO DE PENDÊNCIAS PARA DELIBERAÇÃO DO PROPRIETÁRIO  
**Autoridade:** Subordinado aos quatro documentos mestres e às especificações oficiais  
**Referências principais:** DOC-015; DOC-021 a DOC-026; MAT-036; Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; revisões de trabalho DOC-015 e DOC-021 a DOC-026 v0.2.

> Este mapa organiza decisões já registradas e pendências identificadas. Não substitui documentos de origem, não aprova regras novas, não altera a MAT-036, não concede permissões e não autoriza implementação. As decisões expressas pelo proprietário devem ser incorporadas às revisões integrais dos documentos correspondentes. Itens que dependem de deliberação permanecem abertos.

## 1. Objetivo

Estabelecer uma visão única das matérias que precisam ser incorporadas ou resolvidas antes da consolidação integral dos documentos do fluxo de estoque. O mapa separa:

1. decisões já expressas pelo proprietário;
2. pendências que afetam diretamente a integridade física e operacional do estoque;
3. pendências de integração comercial, financeira e econômica;
4. pendências de alçada, autorização e segregação de funções dependentes da MAT-036.

A existência de uma decisão conceitual não significa que sua especificação técnica esteja concluída.

## 2. Decisões do proprietário já registradas

As matérias abaixo não devem ser reabertas como se estivessem sem decisão. Devem ser incorporadas de forma consistente aos sete documentos:

1. **Reserva física e obrigação financeira são independentes.** A reserva identifica a destinação das unidades a um pedido; o pagamento trata da obrigação financeira. O pagamento não libera automaticamente a reserva.
2. **Reserva sem expiração automática.** A reserva somente termina por entrega definitiva, cancelamento ou outro evento formal autorizado.
3. **Fluxo ordinário e liberação excepcional.** O caminho ordinário pode avançar após a confirmação/baixa do pagamento. O responsável pelo estoque pode autorizar excepcionalmente a liberação operacional mesmo sem pagamento, sem extinguir a obrigação financeira. A unidade permanece vinculada ao pedido até evento formal de encerramento.
4. **Controle por localização física.** O estoque deverá admitir loja e outros locais físicos, com transferências internas rastreáveis.
5. **Guarda temporária.** A guarda externa continua integrando o estoque físico sob controle do Tenant. Pode permitir uso quando autorizada, mas não é entrega definitiva nem baixa física ordinária. Somente o responsável pelo estoque solicita o retorno e confirma o retorno físico.
6. **Entrega definitiva e baixa ordinária.** São registradas por um único evento de negócio, preservando a identificação da autorização de baixa pelo responsável pelo estoque e a confirmação do recebimento pelo chefe de seção ou responsável pelo associado.
7. **Entrega parcial.** Cada parcela efetivamente entregue gera evento próprio; o saldo não entregue permanece comprometido, salvo liberação formal.
8. **Devolução parcial.** Gera evento próprio vinculado à entrega original. O item retornado fica em avaliação/bloqueio até inspeção e confirmação de condição utilizável.
9. **Cancelamento sob guarda temporária.** O cancelamento não gera baixa automática. O responsável pelo estoque analisa a situação, solicita o retorno, confirma o retorno físico e avalia a condição. Se não houver retorno, registra-se ocorrência; não se presume perda.
10. **Perda formal.** A baixa patrimonial excepcional exige processo formal efetivado e dupla custódia do responsável pelo estoque e de um diretor. A mera inadimplência, cancelamento ou guarda temporária não produz baixa por perda.
11. **Efeitos da perda.** Na efetivação formal e autorizada, são registrados a baixa patrimonial/operacional, o encerramento da obrigação vinculada, o reconhecimento do custo da perda pelo Custo Médio imediatamente anterior e o encerramento da reserva. Se houve pagamento, o valor correspondente deve ser devolvido ao pagador por evento próprio, preservando o pagamento original.
12. **Custo Médio.** Mantém-se o método já estabelecido. A saída por perda usa o Custo Médio imediatamente anterior à baixa.
13. **Inventário.** Deve ocorrer pelo menos uma vez a cada período de 12 meses, podendo o responsável pelo Tenant configurar periodicidade mais frequente. Inclui estoque sob custódia externa.
14. **Corte e conciliação.** O procedimento de trabalho compreende abertura formal, snapshot imutável no corte, controle das movimentações ordinárias, registro excepcional das movimentações posteriores, contagem, conciliação para a hora efetiva da contagem, análise/recontagem e ajuste somente por novo movimento autorizado e auditável.
15. **Estoque negativo.** Uma operação válida não deverá produzir saldo negativo. Os mecanismos técnicos de concorrência e integridade ainda precisam ser especificados.
16. **Saldo por variação.** O proprietário confirmou que cada variação comercializável do produto deverá possuir identificação própria e saldo independente. Exemplo: camisetas P, M e G mantêm quantidades independentes. Reserva, movimentação e inventário deverão identificar a variação correspondente; a soma das variações poderá compor uma visão agregada do produto principal, sem substituir os saldos individuais.
17. **Controle por lote como capacidade configurável.** O proprietário confirmou que o sistema deverá oferecer controle por lote, ativável conforme a necessidade de cada produto. Quando habilitado, o lote deverá permitir rastrear as unidades desde sua aquisição/recebimento e relacioná-las aos movimentos e à localização, apoiando consulta de origem, custo histórico e qualidade. Produtos sem necessidade de rastreabilidade por lote poderão operar sem essa dimensão. A adoção do controle por lote não altera o método de valorização pelo Custo Médio nem implica método FIFO/PEPS.
18. **Unidade de medida definida por produto.** O proprietário confirmou que cada produto deverá possuir unidade de medida de estoque definida e coerente com sua natureza, como unidade, par, pacote, caixa, metro ou quilograma. Entradas, saídas, reservas e inventários deverão utilizar essa unidade de forma consistente, sem somar ou comparar quantidades de unidades incompatíveis. Fracionamento, precisão decimal e regras para embalagens/compostos permanecem pendentes de especificação.
19. **Conversões explícitas e cadastradas por produto.** O proprietário confirmou que conversões entre unidades somente poderão ocorrer quando houver equivalência objetiva cadastrada explicitamente para o produto. Exemplo: uma caixa cadastrada como equivalente a 12 unidades poderá ser convertida conforme essa regra. Não haverá conversões automáticas presumidas nem aplicação de equivalência genérica sem cadastro e validação. A unidade original informada na aquisição/recebimento deverá permanecer rastreável; os detalhes de versionamento da conversão, arredondamento e tratamento de alterações após movimentações permanecem pendentes.
21. **Identificação única do produto por Tenant.** Cada produto deverá possuir identificador/código único dentro do Tenant. O identificador não poderá ser reutilizado após exclusão ou inativação do produto. O formato, a geração e a possibilidade de códigos alternativos para consulta permanecem pendentes de especificação.
22. **Identificação e saldo por variação comercializável.** Cada variação comercializável deverá possuir identificação própria e saldo independente. O produto principal poderá apresentar total agregado das variações, sem substituir a rastreabilidade e os saldos individuais.
23. **Inativação e exclusão de produtos.** Produtos com movimentações ou histórico não poderão ser excluídos definitivamente; deverão ser inativados, preservando integralmente o histórico. A exclusão de produto sem movimentações somente poderá ocorrer após confirmação de inexistência de referências, vínculos ou dependências. O identificador anteriormente utilizado permanecerá reservado e não poderá ser atribuído a outro produto. Os critérios técnicos de exclusão lógica/física e retenção permanecem sujeitos à especificação.
24. **Fracionamento condicionado à unidade de medida.** O proprietário confirmou que quantidades fracionadas serão permitidas somente para produtos cuja unidade de medida comporte fracionamento, como quilograma ou metro. Produtos controlados por unidade indivisível, como camisetas ou distintivos, não aceitarão quantidades fracionárias. A regra deverá ser aplicada de modo consistente a recebimentos, reservas, movimentações, entregas, devoluções e inventários. A precisão decimal será configurável por produto, de acordo com sua unidade de medida e necessidade operacional. Produtos indivisíveis deverão manter precisão inteira. A escala máxima, os limites mínimos de quantidade e o método de arredondamento permanecem pendentes de especificação.


25. **Código interno e identificadores externos.** Cada produto deverá receber automaticamente um código interno único dentro do Tenant. O código interno será a referência própria do GESTOQUE e não poderá ser reutilizado após inativação ou exclusão. O cadastro poderá manter identificadores externos adicionais, como código de fornecedor, fabricante ou código de barras, sem substituir o identificador interno. Regras de unicidade, escopo e tratamento de colisões entre identificadores externos deverão ser especificadas.
26. **Variações e atributos de produto.** O cadastro deverá permitir a caracterização de variações por tamanho, cor, modelo ou outra característica pertinente. Somente atributos que distingam uma variação comercializável e alterem a unidade efetivamente controlada no estoque gerarão identificações e saldos independentes. Atributos meramente descritivos ou informativos não deverão criar saldos separados. A combinação de atributos que compõe uma variação deverá ser identificável de forma consistente.
27. **Histórico de alterações cadastrais.** Alterações de nome, descrição, categoria, unidade de medida e atributos deverão preservar histórico rastreável. Alterações que possam afetar a integridade do estoque, especialmente unidade de medida e conversões, estarão sujeitas a validações adicionais e não poderão modificar retroativamente movimentações, saldos históricos ou documentos já registrados. O histórico deverá identificar, no mínimo, o dado alterado, os valores anterior e novo, o responsável, a data/hora e a justificativa. Os critérios técnicos de versionamento, bloqueio e vigência permanecem sujeitos à especificação.


28. **Unicidade de código de barras por Tenant.** Um mesmo código de barras não poderá identificar dois produtos ativos dentro do mesmo Tenant. A validação deverá ocorrer no cadastro e nas alterações dos identificadores. A regra não presume unicidade global entre Tenants. Permanecem pendentes a gestão de códigos múltiplos por produto, a normalização dos formatos e o tratamento de códigos reutilizados por fabricantes/fornecedores em contextos distintos.
29. **Detecção de possíveis duplicidades.** O sistema deverá alertar sobre possíveis produtos duplicados quando identificar semelhança relevante de nome, referência externa ou combinação de atributos. O alerta deverá apoiar a análise do responsável, sem excluir, fundir, sobrescrever ou bloquear automaticamente registros apenas pela semelhança. Critérios de comparação, limiares e procedimento de resolução permanecem pendentes.
30. **Alteração de identidade comercial ou composição de variações após movimentação.** Quando o produto já possuir movimentações, alterações que modifiquem sua identidade comercial ou a composição de suas variações deverão ocorrer por procedimento controlado, com preservação do produto original, de seus identificadores e de todo o histórico. Não será permitido transformar silenciosamente movimentos antigos em movimentos de outro produto ou de uma nova composição de variações. A solução deverá definir quando cabe nova versão cadastral, novo produto ou encerramento/inativação do anterior, mantendo vínculos e rastreabilidade.


31. **Categorias e subcategorias por Tenant.** O catálogo deverá permitir categorias e subcategorias hierárquicas configuráveis por Tenant. Cada categoria poderá ter no máximo uma categoria superior (pai), formando uma árvore sem ciclos; referências entre categorias deverão permanecer restritas ao mesmo Tenant. Cada produto deverá estar associado a uma categoria principal vigente. A estrutura deverá permitir organização e consulta sem confundir categoria com variação comercializável ou com saldo de estoque. Permanecem pendentes limites máximos de profundidade e eventual suporte a classificações secundárias. As regras de arquivamento e movimentação de produtos entre categorias foram deliberadas na v1.5.
32. **Descontinuação de produtos.** O produto poderá ser marcado como descontinuado quando deixar de ser comercializado. A descontinuação não apagará cadastro, identificadores, movimentações ou histórico. Produtos descontinuados não poderão receber novas aquisições nem integrar novos pedidos, mas permanecerão consultáveis para fins históricos e poderão participar da conclusão de operações já existentes, quando autorizada e compatível com as regras aplicáveis. O tratamento de reservas, estoque remanescente, devoluções e reativação deverá ser detalhado.
33. **Produto substituto.** Poderá ser associado ao produto descontinuado um produto substituto, para orientação de consulta e operação futura. A relação será informativa e não transferirá automaticamente saldo, reservas, pedidos, custos, obrigações financeiras, identificadores ou histórico. Eventual substituição em operação já iniciada dependerá de procedimento explícito, autorização e rastreabilidade, conforme regras próprias ainda a especificar.


34. **Estoque remanescente de produto descontinuado.** A descontinuação não elimina nem zera o saldo físico existente. O estoque remanescente deverá permanecer visível e rastreável, mas não poderá ser destinado a novos pedidos ordinários. Sua venda ou outra destinação dependerá de procedimento explícito e autorizado, sem contornar a condição de produto descontinuado. A regra não autoriza baixa, transferência, liquidação ou descarte automáticos.
35. **Reservas e operações anteriores à descontinuação.** Reservas, pedidos e demais operações formalmente iniciadas antes da descontinuação deverão ser preservados. Poderão ser concluídos, cancelados ou tratados por procedimento formal compatível com sua situação física, comercial e financeira. A descontinuação não produzirá cancelamento, liberação de reserva ou reversão automática.
36. **Reativação de produto descontinuado.** Um produto descontinuado poderá ser reativado por ação explícita e autorizada. A reativação preservará o mesmo produto e seu código interno, identificadores, variações, vínculos, movimentações e histórico; não deverá criar um novo produto nem reiniciar seu histórico. A reativação não será automática e não poderá reescrever operações ocorridas durante o período de descontinuação.


37. **Estrutura hierárquica de categorias.** Cada categoria poderá ter no máximo uma categoria superior (pai), formando uma árvore hierárquica. Não serão admitidos ciclos na hierarquia. Categorias e suas relações deverão pertencer ao mesmo Tenant, sem associação cruzada entre Tenants. A profundidade máxima da hierarquia permanece sujeita a definição específica; esta decisão não fixa um limite numérico.
38. **Arquivamento de categorias referenciadas.** Categoria que já tenha sido utilizada ou referenciada não poderá ser excluída definitivamente; deverá ser arquivada, preservando sua identidade e referências históricas. Categoria arquivada não poderá receber novas associações de produtos. Se ainda estiver atribuída a produtos ativos, esses produtos deverão ser reclassificados para categorias vigentes por ação explícita antes do arquivamento. O arquivamento não altera registros históricos nem reclassifica automaticamente produtos.
39. **Mudança da categoria principal de produto.** A mudança da categoria principal será permitida por ação explícita e rastreável. O histórico deverá preservar categoria anterior e nova, responsável, data/hora e justificativa. A reclassificação não poderá alterar retroativamente movimentações, saldos, reservas, custos ou documentos históricos.


40. **Inativação/arquivamento de categoria sem produtos ativos.** Uma categoria que não possua produtos ativos associados poderá ser inativada/arquivada por ação explícita. Sua identidade, código e histórico de uso/referências serão preservados; o identificador não poderá ser reutilizado. A categoria arquivada não poderá receber novas associações. Se houver referências históricas, a exclusão definitiva será vedada.
41. **Categoria principal obrigatória para produto ativo.** Todo produto ativo deverá possuir exatamente uma categoria principal vigente e pertencente ao mesmo Tenant. Produto ativo não poderá permanecer sem categoria principal, nem possuir duas categorias principais simultâneas. Classificações secundárias, se futuramente adotadas, serão dimensão separada e não substituirão essa categoria principal.
42. **Exclusão de categoria nunca utilizada.** Uma categoria poderá ser excluída somente quando for comprovado que nunca foi utilizada, não possui produtos associados (ativos ou inativos), não integra histórico, não possui referências, vínculos ou dependências e sua remoção preserva a integridade do catálogo. O identificador excluído não poderá ser reutilizado. Havendo qualquer uso ou referência histórica, aplica-se o arquivamento, não a exclusão.

43. **Reclassificação sem alteração de operações em andamento.** A mudança da categoria principal de um produto não poderá cancelar, liberar, alterar ou reescrever pedidos, reservas, entregas, devoluções, aquisições ou demais operações em andamento ou históricas. Os vínculos operacionais deverão continuar apontando para a identidade do produto/variação e para os registros de origem, sem depender da categoria vigente para preservar seu significado.
44. **Reclassificação de produto descontinuado.** Produto descontinuado poderá ter sua categoria principal alterada para fins de organização cadastral e consulta histórica, mediante ação explícita, autorizada e rastreável. A alteração não reativará o produto, não permitirá novas aquisições/pedidos e não modificará o tratamento de estoque remanescente ou operações preexistentes.
45. **Alteração da hierarquia de categorias.** A alteração da categoria superior (pai) deverá preservar a identidade das categorias e suas referências. Não poderá reclassificar automaticamente produtos nem modificar operações, saldos ou históricos. A operação deverá respeitar o mesmo Tenant, impedir ciclos e validar a integridade da árvore antes de ser efetivada.


46. **Arquivamento de categoria com subcategorias.** O arquivamento de uma categoria não deverá arquivar automaticamente suas subcategorias ou demais descendentes. Cada categoria deverá ter seu próprio estado tratado por ação explícita, preservando as relações hierárquicas e referências históricas. A categoria arquivada não poderá receber novas associações de produtos; o estado das descendentes não será alterado por efeito cascata.
47. **Movimentação de categoria com subcategorias.** Quando uma categoria que possua descendentes mudar de posição na hierarquia, toda a subárvore deverá acompanhar a nova posição estrutural, preservando a identidade e as relações internas entre as categorias. A operação não alterará categorias principais dos produtos, associações, saldos, operações ou históricos. A movimentação deverá respeitar o Tenant e impedir ciclos.
48. **Restauração de categoria arquivada.** Uma categoria arquivada poderá ser restaurada por ação explícita e autorizada, desde que sua posição hierárquica seja válida, pertença ao mesmo Tenant e não haja conflito de integridade. A restauração não reativará produtos, não criará associações automaticamente e não modificará classificações, operações ou históricos.


49. **Unicidade de nomes entre categorias irmãs.** Dentro do mesmo Tenant, não poderão existir duas categorias ativas com o mesmo nome sob a mesma categoria superior (inclusive no nível raiz, quando não houver categoria pai). Categorias com o mesmo nome poderão existir em ramos distintos da hierarquia. A validação deverá considerar a situação da categoria e sua posição hierárquica, sem confundir identidade pelo nome.
50. **Renomeação rastreável de categoria.** O nome de uma categoria poderá ser alterado sem criar nova identidade, mediante ação explícita e autorizada. O histórico deverá preservar, no mínimo, nome anterior e novo, responsável, data/hora e justificativa. A renomeação não modificará automaticamente produtos, classificações, hierarquia, operações, saldos ou registros históricos; referências deverão continuar vinculadas à identidade estável da categoria.
51. **Ordenação de apresentação de categorias.** O sistema poderá permitir definir a ordem de apresentação de categorias e subcategorias dentro de seu contexto hierárquico. A ordenação será exclusivamente de apresentação e não alterará hierarquia, identidade, categoria principal dos produtos, saldos, reservas, operações ou históricos. A ordenação deverá respeitar o Tenant e não poderá ser interpretada como prioridade operacional ou comercial.


52. **Comparação de nomes sem distinção entre maiúsculas e minúsculas.** Para aplicar a unicidade definida na decisão 49, nomes que diferirem somente pelo uso de letras maiúsculas ou minúsculas serão considerados iguais. A regra será aplicada na criação e na renomeação e, em conjunto com a decisão 56, na restauração e movimentação. Esta regra não estabelece equivalências adicionais de caracteres.
53. **Desconsideração de espaços excedentes na comparação.** Para fins de unicidade, espaços no início e no final do nome serão desconsiderados; sequências de espaços entre palavras serão tratadas como um único espaço na comparação. O nome informado e sua apresentação deverão preservar a forma efetivamente cadastrada, sem alteração silenciosa do texto original.
54. **Comparação sem distinção de acentuação.** Para fins de unicidade, nomes que diferirem exclusivamente pela presença ou ausência de acentos nas letras serão considerados iguais. Exemplo: “Secao” e “Seção”. A regra não autoriza alterar automaticamente a grafia armazenada ou exibida.
55. **Nome obrigatório e não vazio.** Toda categoria deverá possuir nome preenchido por conteúdo diferente de espaços. A validação será aplicada na criação e na renomeação; não serão aceitos valores vazios ou compostos apenas por espaços.
56. **Revalidação de unicidade na restauração e movimentação.** Antes de restaurar uma categoria arquivada ou mover uma categoria para outro ramo, o sistema deverá verificar a unicidade do nome no Tenant e na categoria superior de destino, aplicando as regras de comparação das decisões 49 e 52 a 54. Se houver categoria ativa conflitante no destino, a operação será bloqueada até que o conflito seja resolvido por ação explícita. A validação não poderá renomear categorias nem modificar a hierarquia automaticamente.


57. **Profundidade hierárquica sem limite funcional fixo.** A árvore de categorias poderá crescer conforme a necessidade do Tenant, sem limite funcional de negócio previamente fixado; limites técnicos de segurança, desempenho e integridade deverão ser especificados.
58. **Uma categoria principal por produto no escopo atual.** Cada produto ativo terá exatamente uma categoria principal vigente do mesmo Tenant. Classificações secundárias não integram o escopo atual e exigirão especificação independente.
59. **Categoria arquivada não recebe novas subcategorias.** Não será permitida criação ou movimentação de categorias para dentro de categoria arquivada; será necessário restaurá-la antes.
60. **Restauração respeita a cadeia hierárquica.** Categoria não poderá ser restaurada enquanto sua categoria superior estiver arquivada; a restauração será explícita e de cima para baixo, sem cascata automática.
61. **Movimentação de subárvore preserva classificação dos produtos.** A movimentação não altera a categoria principal dos produtos, identidades, saldos, operações ou históricos.
62. **Movimentação inclui descendentes arquivados.** Ao mover uma categoria ativa, toda a subárvore será considerada, inclusive descendentes arquivados, preservando seus estados individuais.
63. **Categoria arquivada só é movimentada após restauração.** A própria categoria arquivada não poderá ser movimentada até ser explicitamente restaurada; isso não impede que uma categoria ativa mova uma subárvore que contenha descendentes arquivados.
64. **Movimentação para a raiz.** Será permitida mediante ação explícita e validação de Tenant, integridade, ciclos e unicidade no nível raiz.
65. **Movimentação não altera estados individuais.** Nenhum descendente será automaticamente arquivado, restaurado ou inativado pela movimentação.
66. **Movimentação integral sem parcialidade.** Todas as validações deverão ocorrer antes da efetivação; falha em qualquer validação impede toda a movimentação da subárvore.
67. **Exclusão de categoria nunca utilizada.** A exclusão definitiva somente será permitida se a categoria nunca tiver sido utilizada e não possuir associações, referências, dependências ou histórico.
68. **Identificador não reutilizável.** O identificador de categoria excluída permanecerá reservado e não poderá ser reutilizado dentro do Tenant.
69. **Arquivamento não habilita exclusão.** Categoria arquivada com histórico, referências, vínculos ou qualquer uso anterior deverá permanecer preservada; arquivamento não constitui critério suficiente para exclusão definitiva.
70. **Exclusão de categoria com descendentes vedada.** Categoria que possua qualquer descendente não poderá ser excluída, mesmo que os descendentes estejam arquivados. Eventual exclusão de categorias deverá ser individual e cada registro deverá satisfazer os critérios próprios.
71. **Proibição de exclusão em cascata.** Excluir uma categoria nunca poderá apagar, arquivar ou modificar automaticamente seus descendentes.

72. **Localizações vinculadas ao Tenant.** Cada Tenant terá seu próprio cadastro de localizações físicas, sem compartilhamento ou associação cruzada entre Tenants.
73. **Identidade própria das localizações.** Cada localização terá identificador próprio e estável, que não poderá ser reutilizado após sua exclusão ou inativação.
74. **Cadastro de diferentes tipos de localização.** O cadastro deverá permitir identificar, no mínimo, loja, depósito, almoxarifado, seção e local de guarda temporária externa. Outros tipos poderão ser configurados pelo Tenant.
75. **Saldo individual por localização.** O saldo deverá ser controlado individualmente por produto, variação comercializável e localização. Quando o controle por lote estiver habilitado, o lote também deverá ser identificado.
76. **Guarda externa como localização controlada.** Materiais sob guarda temporária externa continuarão compondo o estoque físico do Tenant, vinculados à localização e ao custodiante. A guarda não será considerada entrega definitiva nem baixa física.
77. **Transferência como evento próprio.** Toda transferência entre localizações deverá gerar evento próprio, identificando origem, destino, produto, variação, quantidade, responsável, data/hora e justificativa.
78. **Transferência dentro do mesmo Tenant.** A origem e o destino deverão pertencer ao mesmo Tenant. Não haverá transferência entre Tenants pelo fluxo ordinário de movimentação interna.
79. **Estoque em trânsito.** Após a saída da localização de origem, a quantidade transferida deverá permanecer identificada como em trânsito, sem ficar disponível para novos pedidos até a confirmação do recebimento no destino.
80. **Transferências parciais.** Uma transferência poderá ser recebida parcialmente. Cada parcela confirmada deverá gerar registro próprio, mantendo a quantidade restante em trânsito até sua conclusão ou tratamento formal de divergência.
81. **Divergência no recebimento.** Se a quantidade recebida divergir da quantidade transferida, o sistema deverá registrar a divergência e bloquear a disponibilização da parcela divergente até análise e resolução formal. Não haverá ajuste automático de estoque.

82. **Aquisição e recebimento são processos distintos.** Aquisição representa a compra ou obtenção do produto; recebimento representa a conferência física e documental do que efetivamente chegou. O registro de aquisição, por si só, não incrementa o saldo de estoque.
83. **Origem identificada da aquisição.** Cada aquisição deverá identificar sua origem, incluindo fornecedor, doação ou outra modalidade formalmente admitida pelo Tenant. A modalidade de origem deverá ser explícita e rastreável, sem presumir que toda entrada decorra de compra.
84. **Registro individual da aquisição.** Cada aquisição deverá possuir identificador próprio e registrar os documentos de origem disponíveis, os itens, produtos e variações, quantidades, valores e vínculos necessários à rastreabilidade. Os documentos e campos obrigatórios específicos de cada modalidade permanecem sujeitos à especificação.
85. **Recebimento vinculado à aquisição ou a procedimento de entrada autorizado.** O recebimento ordinário deverá referenciar a aquisição correspondente. Entradas sem aquisição vinculada somente poderão ocorrer por procedimentos próprios, formalmente definidos para doações ou outras modalidades autorizadas, preservando origem e rastreabilidade.
86. **Recebimento parcial.** Uma aquisição poderá ser recebida em parcelas. Cada parcela efetivamente conferida e validada deverá gerar registro próprio de recebimento, mantendo identificáveis as quantidades já recebidas e as ainda pendentes.
87. **Entrada no saldo somente após conferência e validação.** Apenas a quantidade efetivamente recebida, conferida e validada poderá ingressar no estoque. Quantidades adquiridas, faturadas, informadas como enviadas ou ainda não recebidas não compõem o saldo físico disponível.
88. **Divergências entre aquisição e recebimento.** Diferenças de quantidade, produto, variação, lote quando aplicável ou condição física deverão ser registradas e submetidas a análise. Não haverá correção automática da aquisição, do documento de origem ou do saldo para eliminar a divergência.
89. **Itens avariados ou não conformes.** A quantidade recebida com avaria ou não conformidade deverá ser identificada e bloqueada, sem integrar o saldo disponível, até decisão formal sobre seu destino. A quantidade conforme poderá ser validada separadamente, inclusive em um mesmo recebimento parcial.
90. **Rastreabilidade ponta a ponta do recebimento.** O registro deverá permitir relacionar aquisição, documento de origem, recebimento, produto, variação, lote quando aplicável, localização física, quantidade e responsável pela conferência/validação. A rastreabilidade deverá preservar os vínculos entre as parcelas de uma mesma aquisição.
91. **Cancelamento de aquisição com recebimento parcial.** O cancelamento da aquisição não apagará nem reverterá automaticamente parcelas já recebidas e validadas. As quantidades ainda não recebidas e os produtos já ingressados deverão receber tratamentos distintos, por eventos próprios e rastreáveis, preservando os registros de origem e recebimento.

92. **Devolução a fornecedor como evento próprio.** A devolução deverá ser registrada por evento próprio, vinculado ao recebimento e à aquisição de origem, preservando a rastreabilidade dos produtos e das quantidades envolvidos.
93. **Devolução parcial a fornecedor.** A devolução poderá abranger apenas parte dos itens recebidos. O registro deverá identificar produto, variação, lote quando aplicável e quantidade efetivamente devolvida, mantendo identificáveis as quantidades remanescentes.
94. **Bloqueio prévio dos itens destinados à devolução.** Antes da saída, os itens destinados à devolução deverão ser identificados e bloqueados para impedir sua utilização em pedidos ou outras movimentações incompatíveis.
95. **Registro da saída física da devolução.** A saída física somente será registrada quando houver confirmação da entrega ao transportador ou ao fornecedor, conforme procedimento aplicável. A definição dos comprovantes, responsáveis e estados intermediários permanece pendente.
96. **Preservação do recebimento original.** A devolução não apagará, substituirá nem alterará retroativamente o recebimento original. Deverá gerar movimentação própria, vinculada ao evento de origem e com trilha de auditoria.
97. **Avaria identificada após o recebimento.** Avarias ou não conformidades identificadas posteriormente deverão gerar ocorrência própria e avaliação do destino. A abertura da ocorrência não produzirá baixa automática nem disponibilização do item.
98. **Separação dos efeitos físicos e financeiros da devolução.** Os movimentos físicos da devolução e seus efeitos financeiros deverão ser registrados separadamente, mantendo vínculos com a aquisição e os documentos de origem. Valores, créditos, estornos, restituições, prazos e conciliação permanecem sujeitos às decisões financeiras aplicáveis.
99. **Entrada por doação com procedimento próprio.** Doações deverão ingressar por procedimento próprio, identificando o doador quando conhecido, a descrição da origem, a quantidade recebida e a conferência realizada. A entrada deverá ser rastreável e não poderá ser registrada como compra fictícia.
100. **Inventário de abertura do estoque.** O estoque inicial da implantação deverá ser reconhecido por procedimento específico de inventário de abertura, com contagem física, localização e responsável identificados. Não se deverá simular aquisição, fornecedor, documento de compra ou recebimento que não tenham ocorrido.
101. **Entradas excepcionais com justificativa e autorização.** Toda entrada que não decorra de aquisição deverá possuir justificativa, origem identificada, evento próprio e autorização conforme alçadas institucionais aplicáveis. A lista de modalidades admitidas e as respectivas alçadas permanecem pendentes de definição formal.

102. **Abertura formal e identificação do inventário.** Todo inventário deverá possuir identificador próprio e registro de abertura, contendo no mínimo seu escopo, data de abertura, responsável designado e localização ou conjunto de localizações abrangidas.
103. **Inventário geral ou parcial.** O inventário poderá abranger todo o estoque ou parte dele, com escopo delimitado por produto, categoria e/ou localização. A abrangência efetiva deverá ser registrada na abertura, sem presumir que uma contagem parcial represente todo o estoque do Tenant.
104. **Identificação da contagem física.** Cada registro de contagem deverá identificar produto, variação comercializável, lote quando o controle por lote estiver habilitado, localização e quantidade física contada, preservando a unidade de medida e a precisão configuradas para o produto.
105. **Inclusão de itens em custódia externa.** Itens mantidos sob guarda externa deverão integrar o inventário. A contagem deverá identificar a localização ou referência de guarda e o custodiante, preservando a distinção entre confirmação física direta e evidência documental ou confirmação do custodiante, conforme procedimento a especificar.
106. **Separação das dimensões de quantidade.** O inventário deverá preservar separadamente a quantidade física contada, a quantidade comprometida/reservada e a quantidade bloqueada. A contagem não libera reservas, não remove bloqueios e não transforma automaticamente quantidade física em disponibilidade.
107. **Divergência sem ajuste automático.** Diferenças entre o saldo esperado e a quantidade contada deverão gerar registro próprio de divergência para análise. A divergência, isoladamente, não altera o saldo, não caracteriza automaticamente perda e não autoriza ajuste.
108. **Recontagem quando necessária.** Divergências poderão exigir recontagem antes da decisão de ajuste. A necessidade, o resultado e a relação entre a contagem original e a recontagem deverão ser registrados. Os critérios de materialidade, obrigatoriedade e quantidade de recontagens permanecem pendentes de especificação.
109. **Ajuste como movimento próprio.** Qualquer ajuste decorrente do inventário deverá ser registrado como novo movimento de estoque, vinculado ao inventário e à divergência que o fundamentou, com quantidade, motivo, justificativa, responsável, data/hora e autorização rastreáveis. É vedada a sobrescrita do saldo ou a alteração retroativa dos movimentos originais.
110. **Encerramento e preservação do histórico.** O encerramento do inventário deverá preservar a abertura, escopo, responsáveis, snapshot/corte aplicável, contagens, recontagens, divergências, análises, decisões, ajustes e respectivos responsáveis, mantendo a trilha de auditoria e a possibilidade de reconstrução do resultado.
111. **Alçadas e segregação para ajustes.** A aprovação e execução de ajustes deverão observar alçadas institucionais e segregação de responsabilidades. Esta decisão não define perfis, permissões, dupla autorização, limites de valor ou substitutos; tais elementos dependem da MAT-036 e das decisões institucionais de autoridade ainda pendentes.

112. **Identificação própria da movimentação.** Toda movimentação de estoque deverá possuir identificador próprio e único dentro do Tenant, preservado durante todo o seu ciclo de vida e nas referências feitas por outros registros.
113. **Conteúdo mínimo do registro.** Toda movimentação deverá registrar, conforme sua natureza, tipo de evento, produto, variação comercializável, lote quando aplicável, quantidade, unidade de medida, localização de origem e/ou destino, data/hora e responsável. Campos de origem ou destino serão exigidos conforme a natureza da operação; a especificação operacional deverá detalhar os campos obrigatórios por tipo.
114. **Vínculo com o evento de origem.** A movimentação deverá referenciar o evento que a fundamenta, quando aplicável, como recebimento, transferência, entrega, devolução, perda ou ajuste. O vínculo deverá permitir rastrear a cadeia de origem e os eventos relacionados, sem confundir eventos físicos, comerciais e financeiros distintos.
115. **Preservação de movimentações confirmadas.** Movimentações confirmadas não poderão ser apagadas, sobrescritas ou alteradas retroativamente. Erros deverão ser tratados por novo evento corretivo, de reversão ou compensação, conforme a natureza e o procedimento autorizado, mantendo o vínculo com o registro original e preservando ambos no histórico.
116. **Reconstrução histórica do saldo.** O histórico deverá permitir reconstruir o saldo de produto, variação, lote quando aplicável e localização em determinado momento, a partir do registro inicial e da sequência cronológica de eventos válidos, consideradas as transferências e quantidades em trânsito.
117. **Rastreabilidade da quantidade e das conversões.** A movimentação deverá preservar a quantidade originalmente informada, sua unidade de origem e, quando houver conversão explícita cadastrada, a equivalência e o resultado aplicado. A conversão não poderá apagar o valor de origem nem reescrever movimentações anteriores.
118. **Quantidade estritamente positiva.** Eventos ordinários de movimentação deverão registrar quantidade estritamente maior que zero. Quantidades iguais a zero ou negativas serão rejeitadas. A direção e o efeito no saldo decorrerão do tipo de evento (entrada, saída, transferência, devolução, ajuste ou outro), e não do uso de sinal negativo no campo de quantidade.
119. **Imutabilidade histórica diante de alterações cadastrais.** Alterações posteriores em produto, unidade de medida, variação ou localização não poderão reescrever ou reinterpretar movimentações já registradas. A identidade e os dados necessários à compreensão histórica deverão permanecer recuperáveis.
120. **Transferência e trânsito sem duplicidade.** Transferências entre localizações deverão preservar a relação entre a saída da origem, a quantidade em trânsito e a confirmação de recebimento no destino. A quantidade em trânsito não poderá ser contada simultaneamente como saldo disponível na origem e no destino, nem ser antecipada no saldo do destino antes da confirmação correspondente.
121. **Trilha de auditoria dos eventos.** A trilha deverá permitir identificar criação, confirmação, cancelamento, correção ou compensação de cada evento, bem como o responsável e a data/hora correspondentes, respeitando identidade, Tenant, autorização, escopo e regras de retenção ainda pendentes. A auditoria deverá permanecer distinta do estado operacional e não poderá ser apagada ou alterada por quem apenas possui permissão para modificar dados operacionais.

122. **Referência obrigatória ao evento original.** Toda correção de movimentação deverá identificar expressamente o evento original a que se refere, por seu identificador próprio, preservando o vínculo entre ambos e a possibilidade de consulta conjunta.
123. **Preservação do evento original.** A correção não apagará, substituirá ou ocultará o evento original, nem alterará a história para aparentar que ele nunca ocorreu. O registro original permanecerá consultável com seu conteúdo e situação histórica, acompanhado do evento corretivo e de sua relação.
124. **Correção integral ou parcial.** O tratamento corretivo deverá indicar se alcança integral ou parcialmente a quantidade do evento original. Em correções parciais, deverá registrar a quantidade efetivamente abrangida, a quantidade ainda não corrigida e o efeito produzido, respeitando unidade, precisão, lote, variação e localização aplicáveis.
125. **Limite acumulado de correção.** A quantidade acumulada objeto de correções vinculadas não poderá ultrapassar a quantidade passível de correção do evento original. O sistema deverá considerar correções e compensações anteriores para impedir duplicidade ou excesso. O cálculo deverá respeitar a natureza do evento e não poderá presumir que eventos de entrada e saída tenham tratamento físico simétrico.
126. **Justificativa e autoria da correção.** Toda correção deverá registrar motivo, justificativa, responsável, data/hora, evento original relacionado, quantidade abrangida e autorização aplicável. A exigência de justificativa não substitui a verificação de autoridade, escopo e estado.
127. **Análise de eventos dependentes.** Antes de corrigir uma movimentação, deverá ser verificado se ela fundamentou ou afetou outros eventos ou operações, como transferências, reservas, separações, entregas, devoluções, inventários ou efeitos financeiros. As dependências identificadas deverão ser tratadas de modo coerente e rastreável antes da conclusão da correção, sem invalidar silenciosamente eventos posteriores.
128. **Vedação de edição direta após confirmação.** Movimentações confirmadas não poderão ser corrigidas por edição direta, mesmo quando o erro for identificado imediatamente após a confirmação. O tratamento deverá ocorrer por evento corretivo, reversão ou compensação formalmente registrado.
129. **Reversão vinculada ao fato físico efetivo.** A reversão será um evento próprio, vinculado ao evento original, e deverá refletir o fato físico que efetivamente ocorreu. Não se presumirá retorno físico de produto, nem será criado movimento de entrada apenas para neutralizar contabilmente uma saída quando o item não retornou. Efeitos comerciais e financeiros deverão permanecer em seus domínios e eventos próprios.
130. **Compensação como evento independente.** A compensação será registrada como evento independente, com identificador próprio e vínculo ao evento original e à correção que a motivou. Seu efeito deverá ser explícito, justificado e autorizado, sem apagar o histórico nem confundir compensação lógica/operacional com retorno físico.
131. **Reconciliação após correção ou compensação.** Após a conclusão do tratamento corretivo, deverá ser possível verificar a consistência dos saldos afetados e dos registros dependentes, registrando resultado, divergências remanescentes, responsável e data/hora da reconciliação. A reconciliação identifica e documenta a consistência ou divergência; não realiza correção silenciosa nem substitui autorização para novos movimentos.

132. **Classificação da natureza do erro.** Toda solicitação de correção deverá identificar a natureza do erro, distinguindo, no mínimo, erro cadastral, quantitativo, de localização, unidade de medida, vínculo de origem ou efeito físico. A classificação orientará as verificações necessárias, sem determinar automaticamente o tratamento ou a autorização.
133. **Distinção entre correção cadastral e patrimonial.** Correções exclusivamente cadastrais, sem efeito sobre quantidade ou localização física, deverão ser diferenciadas das correções que alterem o resultado patrimonial do estoque. A classificação como cadastral não autoriza edição de movimentação confirmada nem dispensa auditoria, vínculo e justificativa.
134. **Solicitação separada da efetivação.** A solicitação de correção deverá possuir registro próprio, separado do evento que efetiva a correção, permitindo análise e autorização prévias. A solicitação, por si só, não altera saldo, localização ou estado da movimentação original.
135. **Ausência de efeitos antes da efetivação.** Correção não autorizada ou não efetivada não poderá alterar saldos, quantidades, localização ou registros dependentes, nem ser apresentada como concluída. Seu estado deverá indicar claramente que os efeitos ainda não foram produzidos.
136. **Dependências não conciliadas.** Se houver eventos dependentes ainda não conciliados, a correção deverá permanecer pendente até que o tratamento dessas dependências seja definido. Não serão permitidos efeitos parciais silenciosos ou que deixem a cadeia de eventos em estado inconsistente.
137. **Tratamento dos registros dependentes.** Quando a correção afetar registros dependentes, estes deverão ser tratados por eventos ou registros próprios relacionados, preservando sequência histórica, vínculos e rastreabilidade. Não se presume que todos os eventos posteriores devam ser automaticamente cancelados ou refeitos.
138. **Validações de integridade e escopo.** A correção deverá respeitar as regras de validação de Tenant, produto, variação, lote, unidade, precisão, localização e quantidade aplicáveis à movimentação correspondente. A correção não poderá contornar restrições de integridade ou de estado.
139. **Isolamento entre Tenants.** Uma correção não poderá transferir efeitos entre Tenants nem utilizar movimentações, saldos ou registros de outro Tenant para compensar divergências locais. Os vínculos do evento original e de todos os eventos corretivos deverão permanecer no mesmo contexto institucional válido.
140. **Temporalidade do fato e do registro.** Deverão ser distinguidas a data/hora em que o fato físico ocorreu e a data/hora em que a solicitação, autorização e efetivação da correção foram registradas. Os registros deverão preservar os instantes efetivos de cada etapa, sem substituir um pelo outro.
141. **Períodos encerrados e efeitos retroativos.** Correções posteriores não poderão alterar silenciosamente períodos ou saldos históricos já encerrados. Qualquer efeito retroativo deverá ser identificado expressamente, justificado, autorizado conforme alçada aplicável e preservado como evento posterior vinculado ao período e ao evento de origem. Critérios de reabertura e fechamento permanecem pendentes.
142. **Identidade própria da solicitação.** Cada solicitação de correção deverá possuir identificador próprio e não reutilizável, permitindo rastrear seu ciclo de vida e reconhecer reapresentações da mesma solicitação. O identificador da solicitação será distinto do identificador do evento corretivo efetivado.
143. **Prevenção de efeitos duplicados.** A repetição de uma confirmação ou solicitação decorrente de falha de comunicação não poderá produzir duas correções ou duas movimentações físicas para o mesmo fato. O mecanismo técnico de idempotência, a chave de deduplicação e o tratamento de colisões permanecem a especificar no âmbito do DOC-041.
144. **Falha durante a correção.** Em caso de falha durante o processamento, o sistema deverá preservar e identificar o resultado conhecido, distinguindo ausência de efeitos, efetivação parcial e efetivação completa. A operação não poderá ser reapresentada como integralmente concluída sem confirmação; a recuperação deverá evitar duplicidade e permitir reconciliação.
145. **Ciclo de vida da correção.** O ciclo deverá distinguir, no mínimo, solicitação, análise, autorização, efetivação, recusa e cancelamento, mantendo histórico de transições, responsáveis, datas/horas e justificativas aplicáveis. Estados intermediários adicionais e regras de transição por tipo de correção permanecem sujeitos à especificação operacional.
146. **Critério de encerramento.** Uma correção somente poderá ser considerada encerrada após confirmação de seus efeitos e verificação dos saldos e registros dependentes, ou após registro formal das divergências remanescentes e do tratamento autorizado para sua continuidade. A reconciliação não poderá produzir ajuste silencioso nem substituir autorização de novo movimento.
147. **Decisão formal da solicitação.** Toda solicitação de correção deverá receber uma decisão formal: aprovada, aprovada parcialmente, recusada ou cancelada.
148. **Registro da recusa.** A recusa deverá registrar o motivo, a justificativa, o responsável pela decisão e a data/hora.
149. **Ausência de efeitos da solicitação recusada.** Uma solicitação recusada não poderá produzir efeitos sobre o saldo, a localização ou a movimentação original.
150. **Registro do cancelamento.** O cancelamento de uma solicitação deverá registrar quem o realizou, quando e por qual motivo.
151. **Retirada pelo solicitante.** A solicitação poderá ser retirada pelo solicitante enquanto não tiver sido efetivada, respeitadas as regras de autorização e segregação que serão definidas na MAT-036.
152. **Imutabilidade do evento corretivo efetivado.** Depois de efetivada uma correção, não será permitido cancelar retroativamente o evento corretivo; eventual necessidade de desfazer seus efeitos exigirá nova movimentação formal vinculada.
153. **Precisão da aprovação.** A aprovação deverá identificar precisamente o evento original, a natureza do erro, as quantidades e os efeitos autorizados.
154. **Limites da efetivação.** A efetivação não poderá exceder o conteúdo e os limites aprovados. Alterações relevantes na solicitação exigirão nova análise e autorização.
155. **Conteúdo da aprovação parcial.** A aprovação parcial deverá identificar expressamente o que foi aprovado, o que foi recusado e o que permanece pendente.
156. **Análise conjunta de solicitações concorrentes.** Solicitações concorrentes que pretendam corrigir a mesma quantidade do mesmo evento deverão ser identificadas e analisadas conjuntamente, evitando correções sobrepostas.
157. **Prevenção de efeitos incompatíveis ou duplicados.** O sistema deverá impedir que duas solicitações aprovadas produzam efeitos incompatíveis ou duplicados sobre a mesma parcela de uma movimentação original.
158. **Identificação de solicitações repetidas.** Quando uma solicitação nova reproduzir uma solicitação anterior já existente, o sistema deverá permitir identificar a relação e impedir processamento duplicado.
159. **Reapreciação de matéria recusada.** Uma nova solicitação sobre matéria anteriormente recusada deverá referenciar a solicitação anterior e apresentar os novos elementos ou justificativas que fundamentam a reapreciação.
160. **Vínculo e preservação de evidências.** Evidências e documentos apresentados para fundamentar uma correção deverão permanecer vinculados à solicitação e ao evento corretivo correspondente, preservando seu histórico.
161. **Rastreabilidade das responsabilidades.** O histórico deverá permitir identificar separadamente quem solicitou, quem analisou, quem autorizou, quem efetivou e quem verificou a correção. Esta decisão exige rastreabilidade individual das etapas, mas não determina segregação obrigatória entre pessoas; essa definição depende da MAT-036 e das alçadas institucionais.
162. **Estado próprio da solicitação.** Toda solicitação de correção deverá possuir estado próprio, independente do estado da movimentação original e dos efeitos patrimoniais eventualmente produzidos.
163. **Estados mínimos do ciclo de vida.** Os estados deverão distinguir, no mínimo: solicitada, em análise, aguardando informação ou evidência, aguardando autorização, aprovada, aprovada parcialmente, recusada, cancelada, em efetivação, efetivada e encerrada.
164. **Correspondência entre estado e situação efetiva.** O estado deverá representar a situação efetiva da solicitação, não podendo indicar aprovação, efetivação ou encerramento antes da ocorrência e confirmação correspondentes.
165. **Registro inicial da solicitação.** A solicitação deverá iniciar no estado de solicitada, com identificação do solicitante, data/hora, evento original e descrição da correção pretendida.
166. **Início formal da análise.** A passagem para em análise deverá registrar o início da avaliação e o responsável por essa etapa.
167. **Espera por informações ou evidências.** Quando forem necessárias informações ou evidências adicionais, a solicitação deverá permanecer identificada como aguardando informação ou evidência, registrando o que falta e a respectiva solicitação.
168. **Retorno à análise após complementação.** O recebimento das informações solicitadas deverá ser registrado, permitindo o retorno da solicitação à análise sem apagar o histórico da espera.
169. **Espera por autorização.** Quando a análise estiver concluída, mas depender de autorização, a solicitação deverá passar para aguardando autorização, preservando a conclusão da análise e sua fundamentação.
170. **Autorização delimitada.** A aprovação integral ou parcial deverá produzir uma autorização delimitada, identificando os efeitos permitidos e mantendo pendentes os itens não autorizados.
171. **Condições para iniciar a efetivação.** A solicitação aprovada somente poderá passar para em efetivação quando as condições e validações necessárias estiverem satisfeitas.
172. **Confirmação da efetivação.** A passagem para efetivada deverá ocorrer somente após confirmação dos efeitos corretivos e dos registros relacionados, sem confundir tentativa de execução com efetivação concluída.
173. **Encerramento distinto da efetivação.** O encerramento deverá ser uma etapa distinta da efetivação, realizada após verificação dos resultados, das dependências e das divergências remanescentes.
174. **Estados finais sem efeitos corretivos.** Solicitações recusadas ou canceladas deverão constituir estados finais sem efeitos corretivos, preservando integralmente a movimentação original e o histórico da solicitação.
175. **Vedação de reabertura por edição.** Uma solicitação encerrada não poderá ser reaberta por alteração direta de seu histórico. Necessidade posterior deverá gerar nova solicitação vinculada à anterior, com justificativa.
176. **Histórico das transições.** Toda mudança de estado deverá registrar estado anterior, estado novo, responsável, data/hora e justificativa ou motivo, preservando a sequência completa das transições.
177. **Identificação própria da operação de efetivação.** Toda operação de efetivação corretiva deverá possuir identificação própria, vinculada à solicitação e à autorização correspondente.
178. **Classificação das falhas por etapa.** O sistema deverá distinguir falha anterior ao início da efetivação, falha durante o processamento e falha após possível conclusão dos efeitos.
179. **Verificação antes de concluir pela não efetivação.** Uma falha não poderá ser interpretada automaticamente como ausência de efetivação; o sistema deverá verificar o resultado antes de permitir nova tentativa.
180. **Resultado de execução não confirmado.** Quando não for possível determinar o resultado de uma operação, a tentativa deverá permanecer identificada como execução não confirmada, sem permitir repetição que possa duplicar efeitos. Esse estado pertence à tentativa/operação de efetivação e não substitui nem altera, por si só, o estado da solicitação corretiva definido nas decisões 162 a 176.
181. **Retomada vinculada à tentativa original.** A retomada de uma operação interrompida deverá utilizar a identificação original da tentativa, preservando o histórico da falha e da retomada.
182. **Verificação de efeitos antes de nova tentativa.** Uma nova tentativa deverá verificar se os efeitos já foram produzidos, evitando duplicidade de movimentos, correções ou compensações.
183. **Confirmação tardia sem duplicação.** A confirmação tardia de uma operação deverá atualizar seu resultado de forma rastreável, sem criar uma segunda efetivação.
184. **Encaminhamento para reconciliação quando a retomada não for segura.** Se uma operação não puder ser retomada com segurança, deverá ser encaminhada para análise e reconciliação, sem correção automática do saldo.
185. **Identificação dos registros dependentes afetados.** Falhas que afetem registros dependentes deverão identificar quais registros foram concluídos, quais permaneceram pendentes e quais precisam de reconciliação.
186. **Ordem lógica e pré-requisitos.** A recuperação deverá preservar a ordem lógica dos eventos e impedir que registros dependentes sejam concluídos antes dos respectivos pré-requisitos.
187. **Tratamento explícito de efetivação parcial.** Uma operação parcialmente efetivada deverá ter seus efeitos identificados individualmente, sem ser apresentada como integralmente concluída.
188. **Compensação de efeitos parciais.** A compensação de efeitos parciais deverá exigir evento próprio, justificativa e autorização aplicável, preservando a operação original.
189. **Registro de falhas e retomadas.** O sistema deverá registrar falhas técnicas relevantes, tentativas, retomadas, resultados e responsáveis, sem permitir que registros técnicos substituam a auditoria institucional.
190. **Reconciliação de operações interrompidas.** A reconciliação deverá comparar o resultado esperado com os efeitos efetivamente registrados, identificando divergências sem ajuste automático.
191. **Condição para encerramento da operação interrompida.** Uma operação interrompida somente poderá ser encerrada após confirmação de conclusão, cancelamento válido ou tratamento formal das divergências remanescentes.
192. **Vínculo da retentativa à operação original.** Toda retentativa deverá estar vinculada à operação original e à solicitação corretiva que a originou.
193. **Preservação dos limites da autorização.** Uma retentativa não poderá criar nova autorização nem ampliar os efeitos autorizados originalmente.
194. **Validade das condições autorizadas.** A retentativa deverá respeitar os limites da autorização original e as condições ainda válidas no momento da execução.
195. **Bloqueio diante de autorização inválida.** Se a autorização original tiver sido cancelada, revogada ou se tornado inválida, a retentativa deverá ser bloqueada até nova decisão formal.
196. **Distinção entre retentativa automática e retomada humana.** O sistema deverá distinguir retentativa automática, quando tecnicamente segura e previamente autorizada pela regra aplicável, de retomada que exija intervenção humana.
197. **Vedação de retentativa automática com resultado incerto.** Nenhuma retentativa automática poderá ocorrer quando houver dúvida sobre a efetivação dos efeitos anteriores.
198. **Parâmetros de tentativas sujeitos à especificação.** A quantidade de tentativas e os critérios de interrupção deverão ser configuráveis e formalmente especificados, sem estabelecer agora valores numéricos.
199. **Esgotamento sem encerramento automático da solicitação.** O esgotamento das tentativas permitidas deverá encaminhar a operação para análise, sem produzir encerramento automático da solicitação corretiva.
200. **Registro de intervenção humana.** A intervenção humana para retomada deverá registrar responsável, justificativa, análise do resultado anterior e decisão tomada.
201. **Revalidação antes da retomada.** A retomada deverá revalidar Tenant, autorização, integridade dos registros, dependências e condições de negócio aplicáveis.
202. **Mudança de condições e bloqueio da retomada automática.** Alterações nas condições originais da operação deverão impedir a retomada automática quando puderem modificar os efeitos autorizados.
203. **Cancelamento da tentativa sem efeitos implícitos sobre a solicitação.** O cancelamento de uma tentativa não poderá ser tratado como cancelamento da solicitação corretiva nem como reversão automática de efeitos já produzidos.
204. **Preservação de tentativas abandonadas ou interrompidas.** Tentativas abandonadas ou definitivamente interrompidas deverão permanecer no histórico, com motivo, resultado conhecido e vínculos preservados.
205. **Resultado explícito no encerramento da tentativa.** O encerramento de uma tentativa deverá registrar se houve conclusão integral, conclusão parcial, ausência de efeitos ou resultado inconclusivo.
206. **Independência entre conclusão da tentativa e encerramento da solicitação.** A conclusão da tentativa não encerrará automaticamente a solicitação corretiva; esta deverá seguir as verificações e condições de encerramento já definidas.
207. **Identificação própria da autorização.** Toda autorização de correção deverá possuir identificação própria e vínculo inequívoco com a solicitação, os itens e os efeitos autorizados.
208. **Conteúdo e rastreabilidade da autorização.** A autorização deverá registrar seu escopo, limites, condições, responsável, data/hora e justificativa.
209. **Correspondência entre autorização e execução.** A execução deverá validar se a autorização corresponde exatamente à operação e aos efeitos pretendidos.
210. **Vedação de reutilização da autorização.** A autorização não poderá ser reutilizada para outra solicitação, outro evento original ou efeitos não abrangidos.
211. **Histórico imutável da autorização.** A autorização deverá preservar seu histórico, inclusive alterações, restrições, cancelamentos e revogações, sem sobrescrita retroativa.
212. **Reavaliação de alterações posteriores à autorização.** Qualquer alteração da solicitação após a autorização deverá ser avaliada para determinar se permanece dentro do escopo autorizado.
213. **Nova autorização para ampliação material.** Alteração que amplie ou modifique materialmente os efeitos pretendidos deverá exigir nova análise e autorização formal.
214. **Registro de alteração sem impacto material.** Alteração meramente descritiva, sem impacto sobre escopo, efeitos ou risco, deverá ser registrada sem modificar retroativamente a autorização.
215. **Validação da autorização no momento da efetivação.** A execução deverá validar a autorização no momento da efetivação, não bastando que estivesse válida na data da análise.
216. **Condições temporais expressas.** A autorização deverá respeitar eventuais condições temporais expressamente definidas, sem presumir prazo de validade quando não houver decisão aplicável.
217. **Revalidação após mudança de Tenant ou contexto.** Mudança de Tenant ou de contexto operacional deverá invalidar a tentativa em curso até que o contexto correto seja novamente validado.
218. **Vinculação da autorização ao Tenant e contexto concedentes.** A autorização deverá permanecer vinculada ao Tenant e ao contexto em que foi concedida, sem transferência automática entre Tenants.
219. **Bloqueio por perda de condição necessária.** A perda de vínculo, permissão ou condição necessária deverá bloquear a execução ainda não efetivada, sem apagar a autorização ou o histórico.
220. **Registro próprio de revogação ou cancelamento.** A revogação ou o cancelamento da autorização deverá produzir registro próprio, com responsável, data/hora, motivo e efeitos sobre operações pendentes.
221. **Nova decisão após revogação.** Após revogação, qualquer continuidade deverá depender de nova decisão formal, sem reaproveitamento automático da autorização anterior.


222. **Identificação de solicitações corretivas concorrentes.** O sistema deverá identificar solicitações corretivas simultâneas que incidam sobre a mesma movimentação original ou sobre efeitos dela dependentes.
223. **Visibilidade de solicitações relacionadas em análise.** A existência de solicitação corretiva em análise deverá ser apresentada às demais solicitações relacionadas, sem produzir bloqueio automático não previsto.
224. **Verificação de decisões anteriores relacionadas.** Antes da autorização, deverá ser verificado se outra solicitação relacionada já foi autorizada, efetivada, cancelada ou recusada.
225. **Análise de incompatibilidade material.** Solicitações com efeitos incompatíveis sobre o mesmo evento ou saldo deverão ser encaminhadas para análise de conflito antes da autorização.
226. **Respeito aos efeitos corretivos já efetivados.** Uma autorização não poderá produzir efeitos que contrariem correção ou compensação já efetivada sobre o mesmo evento, sem análise formal da relação entre elas.
227. **Escopo da análise de conflito.** A análise de conflito deverá considerar o evento original, correções anteriores, compensações, dependências e situação atual dos registros afetados.
228. **Registro dos elementos do conflito.** A identificação de conflito deverá registrar as solicitações envolvidas, os efeitos potencialmente incompatíveis e o responsável pela análise.
229. **Bloqueio enquanto houver conflito material não resolvido.** Enquanto conflito material não resolvido puder alterar a validade da decisão, a efetivação deverá permanecer bloqueada.
230. **Decisão formal de resolução do conflito.** A resolução do conflito deverá indicar qual solicitação prossegue, quais são canceladas ou ajustadas e quais autorizações precisam ser reavaliadas.
231. **Histórico de solicitações retiradas ou alteradas.** A alteração ou retirada de uma solicitação conflitante deverá ser registrada sem apagar sua participação no histórico do conflito.
232. **Revalidação dos registros relacionados antes da efetivação.** A efetivação deverá revalidar a situação dos registros relacionados para impedir que mudanças ocorridas após a autorização produzam efeitos incompatíveis.
233. **Proteção contra concorrência na efetivação.** A verificação de conflito e a efetivação deverão possuir proteção contra concorrência que permita duplicidade ou aplicação de decisões incompatíveis.
234. **Mudança de condição entre validação e efetivação.** Se a condição dos registros mudar entre a validação e a efetivação, a operação deverá ser interrompida ou reavaliada antes de produzir efeitos.
235. **Preservação dos eventos confirmados na resolução de conflito.** A resolução de conflito não poderá alterar retroativamente movimentações confirmadas; eventuais correções deverão utilizar novos eventos vinculados aos originais.
236. **Encerramento rastreável do conflito.** O encerramento de conflito deverá preservar análise, decisão, autorizações, solicitações relacionadas, efeitos efetivados e justificativas, com rastreabilidade completa.


237. **Identificação de dependências das solicitações corretivas.** Toda solicitação corretiva deverá identificar os registros e eventos dos quais depende para produzir seus efeitos.
238. **Classificação das relações entre registros.** O sistema deverá distinguir dependências obrigatórias de relações meramente informativas entre registros.
239. **Validação dos pré-requisitos obrigatórios.** Uma correção não poderá ser efetivada enquanto seus pré-requisitos obrigatórios não estiverem concluídos e válidos.
240. **Análise dos efeitos sobre operações posteriores.** A análise deverá identificar se a correção pretendida altera a validade ou os efeitos de operações posteriores.
241. **Identificação de operações posteriores dependentes.** Operações posteriores dependentes de evento sob correção deverão ser identificadas antes da autorização.
242. **Análise, sem cancelamento automático, das operações posteriores.** A existência de operações posteriores não implicará cancelamento automático; deverá haver análise dos efeitos e das alternativas de tratamento.
243. **Análise de dependências diretas e indiretas.** A análise deverá considerar dependências diretas e indiretas, evitando limitar a avaliação apenas ao primeiro evento relacionado.
244. **Respeito à ordem lógica das dependências.** A ordem de tratamento deverá respeitar as dependências identificadas e impedir a efetivação de efeitos incompatíveis com seus pré-requisitos.
245. **Registro da sequência necessária à efetivação.** Quando uma correção exigir tratamento prévio de registros dependentes, a solicitação deverá registrar essa sequência como condição de efetivação.
246. **Bloqueio por dependência não satisfeita.** A impossibilidade de concluir uma dependência deverá manter bloqueados os efeitos que dela dependam, sem produzir conclusão fictícia.
247. **Reavaliação após mudança de dependência.** A alteração do estado de uma dependência após a autorização deverá provocar reavaliação antes da efetivação.
248. **Rastreabilidade entre eventos relacionados.** A correção deverá preservar a rastreabilidade entre o evento original, os eventos dependentes e os novos eventos corretivos ou compensatórios.
249. **Reconciliação do conjunto de efeitos relacionados.** A reconciliação deverá avaliar o conjunto de efeitos relacionados, não apenas o registro diretamente corrigido.
250. **Registro das condições das dependências no encerramento.** O encerramento da solicitação deverá registrar quais dependências foram satisfeitas, recusadas, canceladas ou permaneceram pendentes.
251. **Vedação de declaração de consistência integral com dependências pendentes.** A conclusão de uma correção não deverá declarar consistência integral quando ainda houver efeitos dependentes sem tratamento ou reconciliação.


252. **Critérios prévios de encerramento.** Toda solicitação corretiva deverá possuir critérios de encerramento definidos antes de sua conclusão.
253. **Abrangência dos critérios de encerramento.** Os critérios de encerramento deverão considerar os efeitos físicos, operacionais, financeiros e cadastrais envolvidos, conforme aplicabilidade.
254. **Distinção entre efeitos realizados e não realizados.** A conclusão deverá distinguir efeitos efetivamente realizados daqueles apenas autorizados, planejados ou pendentes.
255. **Verificação dos efeitos autorizados.** O encerramento deverá verificar se todos os efeitos autorizados foram efetivados ou formalmente tratados como não realizados.
256. **Bloqueio de encerramento com efeitos obrigatórios sem confirmação.** A solicitação não poderá ser encerrada como concluída enquanto houver efeito obrigatório sem confirmação ou reconciliação.
257. **Identificação da conclusão parcial.** A conclusão parcial deverá ser identificada expressamente, indicando efeitos concluídos e pendências remanescentes.
258. **Vínculo das evidências aos efeitos corretivos.** A solicitação deverá preservar evidências suficientes para demonstrar o fundamento, a autorização, a execução e o resultado de cada efeito corretivo.
259. **Evidências vinculadas sem substituir registros oficiais.** As evidências deverão ser vinculadas aos eventos e às tentativas correspondentes, sem substituir os registros operacionais oficiais.
260. **Bloqueio por insuficiência de evidência obrigatória.** A ausência ou insuficiência de evidência obrigatória deverá impedir a declaração de conclusão integral.
261. **Registro formal do encerramento.** O encerramento deverá registrar responsável, data/hora, justificativa, resultado e situação final de cada efeito tratado.
262. **Reconstrução do estado anterior e resultante.** A conclusão deverá permitir reconstruir o estado anterior, os efeitos corretivos realizados e o estado resultante.
263. **Reconciliação final multidimensional.** A reconciliação final deverá considerar saldos, registros dependentes, obrigações e compensações aplicáveis, sem presumir equivalência entre eles.
264. **Preservação de divergências remanescentes.** Divergências remanescentes deverão permanecer identificadas e vinculadas ao tratamento pendente, sem serem ocultadas pelo encerramento administrativo.
265. **Preservação dos registros e evidências anteriores.** O encerramento não poderá apagar, sobrescrever ou alterar retroativamente solicitações, autorizações, tentativas, eventos ou evidências anteriores.
266. **Declaração delimitada de conclusão integral.** A declaração de conclusão integral deverá indicar expressamente o escopo verificado e as limitações que ainda permaneçam fora dele.


267. **Vedação de reabertura por edição.** Solicitação corretiva encerrada não deverá ser reaberta por simples edição de seu conteúdo original.
268. **Registro próprio de erro, omissão ou nova evidência.** A identificação de erro, omissão ou nova evidência após o encerramento deverá gerar registro próprio vinculado à solicitação anterior.
269. **Fundamentação da reapreciação.** A reapreciação deverá indicar expressamente o motivo, os fatos novos e os registros potencialmente afetados.
270. **Ausência de alteração automática da decisão anterior.** A existência de nova evidência não deverá alterar automaticamente a decisão ou os efeitos da solicitação encerrada.
271. **Verificação dos efeitos anteriores.** A reapreciação deverá verificar se os efeitos anteriores permanecem válidos, se exigem correção adicional ou se precisam de reconciliação.
272. **Identidade e autorização próprias da nova solicitação.** A nova solicitação deverá preservar vínculo com a anterior, sem reutilizar sua identidade, autorização ou tentativa de efetivação.
273. **Análise multidimensional dos efeitos já produzidos.** A análise deverá considerar os efeitos físicos, operacionais, financeiros e cadastrais já produzidos pela solicitação encerrada.
274. **Consideração de efeitos irreversíveis ou consumados.** A existência de efeitos irreversíveis ou já consumados deverá ser explicitamente considerada antes de autorizar qualquer correção adicional.
275. **Vedação de presumir reversibilidade.** A reapreciação não poderá presumir que a reversão física ou financeira ainda seja possível apenas porque o registro original foi corrigido.
276. **Novos eventos para correções posteriores.** Toda correção posterior deverá utilizar novos eventos, vinculados aos registros anteriores e às respectivas justificativas.
277. **Reavaliação de conflitos, dependências e autorizações.** A nova análise deverá identificar conflitos, dependências e autorizações anteriores que possam ser afetados pela reapreciação.
278. **Registro da manutenção da decisão anterior.** Se a reapreciação não alterar o resultado anterior, a decisão de manutenção deverá ser formalmente registrada e justificada.
279. **Nova solicitação para ação adicional.** Se a reapreciação identificar necessidade de nova ação, deverá ser aberta solicitação própria, sujeita às regras vigentes de análise e autorização.
280. **Histórico completo da reapreciação.** O histórico deverá permitir distinguir a solicitação original, a reapreciação, as decisões posteriores e os efeitos efetivamente produzidos.
281. **Preservação do encerramento anterior.** A reapreciação deverá preservar o encerramento anterior como fato histórico, sem substituí-lo ou apagá-lo.


282. **Registro próprio da ocorrência posterior.** Toda ocorrência identificada após o encerramento de uma correção deverá receber registro próprio, com identificação e data/hora de conhecimento.
283. **Classificação da natureza da ocorrência.** O registro deverá distinguir erro novo, omissão anterior, evidência superveniente e divergência decorrente de efeitos já produzidos.
284. **Vínculo com registros potencialmente relacionados.** A ocorrência deverá identificar os registros, eventos, solicitações e encerramentos potencialmente relacionados.
285. **Avaliação inicial de risco e impacto.** A avaliação inicial deverá determinar se há risco de novos efeitos físicos, operacionais, financeiros ou cadastrais incompatíveis.
286. **Medidas preventivas sem alteração patrimonial presumida.** A identificação de risco deverá permitir a adoção de medidas preventivas autorizadas, sem presumir que a ocorrência, por si só, autorize alterar saldos ou movimentações.
287. **Rastreabilidade das medidas preventivas.** Medidas preventivas deverão possuir registro próprio, justificativa, responsável, escopo e duração ou condição de encerramento, quando aplicável.
288. **Abrangência e Tenants potencialmente afetados.** A ocorrência deverá ser classificada quanto à abrangência dos registros e Tenants potencialmente afetados, sem presumir impacto além das evidências disponíveis.
289. **Separação entre fatos, hipóteses e pendências.** A análise deverá distinguir fatos confirmados, hipóteses, informações pendentes e conclusões ainda não verificadas.
290. **Preservação das evidências desde a identificação.** Evidências relacionadas deverão ser preservadas desde a identificação da ocorrência, mantendo origem, vínculo, responsável e histórico de inclusão.
291. **Registro de insuficiência de evidência.** A ausência de evidência suficiente deverá ser registrada como limitação da análise, sem ser interpretada como prova de inexistência do problema.
292. **Encaminhamento fundamentado da ocorrência.** A ocorrência deverá indicar se exige reapreciação da solicitação anterior, nova solicitação corretiva ou apenas acompanhamento, com justificativa.
293. **Individualização de registros e contextos.** Quando houver múltiplas solicitações ou Tenants potencialmente afetados, a análise deverá preservar a individualização dos respectivos registros e contextos.
294. **Rastreabilidade das comunicações.** A comunicação da ocorrência aos responsáveis deverá registrar destinatários, conteúdo essencial, responsável pela comunicação e data/hora, conforme regras institucionais aplicáveis.
295. **Encerramento formal da triagem.** O encerramento da ocorrência de triagem deverá registrar a classificação final, as decisões tomadas, os encaminhamentos e as pendências remanescentes.
296. **Distinção entre triagem e resolução.** O encerramento da triagem não deverá ser confundido com a resolução do erro, a efetivação de correção ou a reconciliação dos efeitos afetados.


297. **Classificação fundamentada de gravidade.** Toda ocorrência deverá receber classificação de gravidade fundamentada nos efeitos reais ou potenciais identificados.
298. **Dimensões independentes de impacto.** A classificação deverá considerar separadamente impactos físicos, operacionais, financeiros, cadastrais, de auditoria e de integridade dos dados.
299. **Gravidade não restrita ao valor financeiro.** A gravidade não deverá ser determinada exclusivamente pelo valor financeiro envolvido; riscos à integridade do estoque e à rastreabilidade também deverão ser considerados.
300. **Prioridade distinta da gravidade.** A prioridade de tratamento deverá ser registrada separadamente da gravidade, considerando urgência, abrangência e dependências.
301. **Critérios documentados e consistentes.** Os critérios de classificação deverão ser documentados e aplicados de maneira consistente, sem criar alçadas de autorização por inferência.
302. **Revisão da classificação diante de novas evidências.** A classificação inicial deverá poder ser revista quando surgirem fatos ou evidências que alterem a avaliação de risco.
303. **Histórico das alterações de classificação.** Toda alteração de gravidade ou prioridade deverá registrar valor anterior, novo valor, responsável, data/hora e justificativa.
304. **Encaminhamento preventivo para risco à integridade dos saldos.** Ocorrências que possam comprometer a integridade dos saldos deverão receber encaminhamento preventivo compatível com o risco identificado.
305. **Tratamento separado do risco financeiro.** A existência de risco financeiro deverá ser comunicada e tratada sem confundir a ocorrência operacional com o reconhecimento de obrigação, receita, custo ou estorno.
306. **Individualização de localizações afetadas.** Ocorrências que envolvam mais de uma localização deverão identificar separadamente os saldos e custodias potencialmente afetados.
307. **Verificação de guarda externa.** Ocorrências que envolvam guarda externa deverão considerar a confirmação da localização, do custodiante e da condição física dos itens.
308. **Responsável e situação do acompanhamento.** Toda ocorrência deverá possuir responsável pelo acompanhamento e situação atual identificável.
309. **Histórico das providências de acompanhamento.** O acompanhamento deverá registrar providências, responsáveis, datas, resultados e impedimentos, preservando o histórico das atualizações.
310. **Encaminhamento de ocorrências sem progresso.** A ausência de progresso ou a impossibilidade de tratamento deverá ser registrada e encaminhada para avaliação institucional, sem encerramento automático.
311. **Resultado explícito do acompanhamento.** O encerramento do acompanhamento deverá indicar se o risco foi eliminado, reduzido, aceito por decisão formal ou permanece pendente, sem confundir essa situação com a resolução definitiva dos efeitos operacionais.

## 2.1 Decisões 312 a 341 — integração comercial, financeira e econômica

Em 2026-12-05, o proprietário aprovou integralmente as 30 recomendações deste bloco. As decisões são conceituais e orientam a revisão dos documentos DOC-021, DOC-023, DOC-024 e DOC-026, em articulação com DOC-015, DOC-022, DOC-025 e MAT-036. A aprovação não define política contábil, prazos, taxas, meios de pagamento, alçadas ou permissões que não tenham sido expressamente deliberados.

### FIN-P01 — geração e individualização da obrigação
312. A obrigação financeira deverá ser identificada individualmente por associado, inclusive quando o pedido for coletivo.
313. A criação do pedido não será confundida automaticamente com a geração definitiva da obrigação; o evento gerador deverá ser formalmente especificado.
314. A obrigação preservará vínculos com pedido, associado, itens, quantidades, valores, responsável financeiro e eventos posteriores, mantendo sua origem histórica.

### FIN-P02 — confirmação de pagamento e conciliação
315. O registro de informação de pagamento será distinto da confirmação de recebimento efetivo.
316. A confirmação preservará valor, data, meio, identificação da origem, evidência disponível e responsável pelo registro ou validação.
317. Divergências entre valor esperado e recebido serão registradas separadamente, sem quitação automática ou correção silenciosa.

### FIN-P03 — vencimento e inadimplência
318. As condições de vencimento e cobrança serão definidas por política do Tenant, respeitados os limites institucionais aplicáveis.
319. Os estados financeiros deverão distinguir, no mínimo conceitualmente, obrigação pendente, parcialmente paga, quitada, vencida, em contestação e encerrada por evento formal; a nomenclatura e as transições finais permanecem a especificar.
320. Inadimplência não produzirá automaticamente perda, baixa física, cancelamento, liberação de reserva ou transferência de custódia.

### FIN-P04 — excedentes e créditos
321. Valores recebidos acima da obrigação serão registrados como excedentes, sem alterar o valor original da obrigação ou o valor efetivamente devido.
322. Todo crédito preservará titular, pagador de origem, valor, origem, data e motivo.
323. Utilização de crédito em outra obrigação ou transferência a outro titular dependerá de operação explícita, autorizada e rastreável; fica vedada compensação automática entre associados.

### FIN-P05 — restituições
324. A restituição será evento financeiro próprio, vinculado ao pagamento original e ao motivo.
325. O destinatário será o pagador identificado no pagamento original, salvo exceção formalmente autorizada e documentada.
326. Serão admitidas restituições parciais, com registro separado de solicitações, valores devolvidos, pendências, falhas e confirmação adequada; tentativa não equivale a restituição concluída.

### FIN-P06 — cancelamento após pagamento
327. O cancelamento preservará os registros de pagamento, obrigação e eventos anteriores, sem apagamento ou alteração retroativa.
328. O cancelamento após pagamento exigirá definição explícita do destino financeiro — restituição, crédito ou outra solução formalmente prevista — sem destino presumido.
329. Efeitos físicos e financeiros serão tratados separadamente. O cancelamento comercial não libera estoque ainda sob guarda externa ou cuja condição física não tenha sido confirmada.

### FIN-P07 — venda e reconhecimento de receita
330. Venda, geração de obrigação, pagamento, entrega física e reconhecimento de receita são conceitos e eventos distintos; nenhum substituirá automaticamente os demais.
331. Entregas parciais serão individualizadas, preservando quantidades e valores correspondentes. O reconhecimento econômico não será presumido automaticamente a partir de cada entrega parcial.
332. O momento de reconhecimento da venda e da receita dependerá de regra própria, validação institucional e compatibilidade com os critérios contábeis aplicáveis.

### FIN-P08 — efeitos financeiros de devoluções, avarias, perdas e ajustes
333. Devolução, avaria, perda e ajuste terão registros físicos e financeiros relacionados, porém independentes; o evento físico não modificará valores financeiros sem regra correspondente.
334. Na devolução de cliente, o retorno físico deverá ser confirmado e avaliado antes da definição dos efeitos sobre estoque, obrigação, pagamento, restituição, crédito e resultado.
335. Na perda, preserva-se a decisão anterior: somente a efetivação formal e autorizada produz baixa patrimonial, encerramento da obrigação vinculada e reconhecimento do custo da perda. Havendo pagamento, registra-se restituição ao pagador. A abertura da ocorrência, isoladamente, não produz esses efeitos.

### FIN-P09 — descontos, preços excepcionais e produtos gratuitos
336. Preço de venda, desconto concedido e custo de aquisição serão informações distintas; desconto comercial não altera retroativamente o custo médio do estoque.
337. Descontos excepcionais exigirão justificativa e registro do valor original, valor concedido e responsável. Alçadas dependem da MAT-036.
338. Produtos recebidos gratuitamente serão registrados conforme sua origem real, sem simulação de compra ou fornecedor fictício. O tratamento de custo e eventual preço de venda dependerá de política econômica específica.

### FIN-P10 — estornos, reabertura e conciliação
339. Estornos serão eventos próprios vinculados à operação original, preservando o registro de origem.
340. A reabertura não reverterá automaticamente efeitos físicos ou financeiros; cada efeito será analisado e tratado por evento próprio, conforme as regras de correção já deliberadas.
341. Operações concluídas deverão passar por verificação dos vínculos entre pedido, obrigação, pagamento, entrega, baixa, devolução, restituição, custo e resultado. Divergências pendentes impedem declaração de conciliação integral.

**Limites e pendências remanescentes:** as decisões 312–341 resolvem princípios e separações conceituais, mas não encerram FIN-P01 a FIN-P10. Permanecem pendentes, entre outros pontos, evento gerador e cálculo da obrigação, calendário e critérios de vencimento, meios e evidências de pagamento, política de crédito e restituição, regras comerciais e contábeis de reconhecimento, fórmulas e lançamentos de devoluções/ajustes, documentação e conciliação, alçadas, permissões, segregação e retenção. A tradução operacional depende das revisões integrais dos documentos aplicáveis e, para autorizações, da MAT-036 definitiva e das pendências PEN-009, PEN-010 e PEN-011.

## 3. Pendências que bloqueiam a especificação física e operacional do estoque

| ID | Matéria pendente | Documento(s) principal(is) | Impacto |
|---|---|---|---|
| EST-P01 | Modelo definitivo das dimensões do estoque, estados, precedência e transições, evitando dupla dedução entre bloqueio, reserva, separação e custódia | DOC-015 | **Parcialmente resolvida conceitualmente:** decisões 342–366 distinguem quantidade física, trânsito, localização, custódia, reserva, bloqueio, separação, guarda e entrega; decisões 372–399 detalham alocação por pedido, parcelas por localização/lote, elegibilidade, separação parcial, substituição formal, realocação e atendimento parcial. Permanecem pendentes a matriz integral de estados/transições, precedência em situações simultâneas, critérios definitivos de seleção de unidades/lotes/localizações, política de prioridade, nomenclatura técnica e especificação operacional dos eventos. |
| EST-P02 | Unidade de controle do produto: unidade de medida, tamanho/variação, lote e eventual número de série; definir quais dimensões são obrigatórias por tipo de produto | DOC-015, DOC-022, DOC-025 | **Parcialmente resolvida:** variações comercializáveis terão identificação e saldo próprios; unidade de medida definida por produto; conversões explícitas; fracionamento e precisão condicionados/configurados por produto; lote configurável. Permanecem pendentes embalagens e kits, versionamento e alteração de conversões, critérios para variações não dimensionais, número de série e critérios objetivos para exigir/ativar lote por produto. A identificação única por Tenant, a geração automática do código interno e a não reutilização foram decididas; identificadores externos complementares poderão ser cadastrados. Permanecem pendentes os formatos concretos, regras de unicidade/colisão dos identificadores externos e integração operacional, versionamento e efeitos das variações nos documentos próprios. A composição e os critérios de identidade das variações abrangidas pela ESP-M3-ATR-001 v1.0 estão definidos; não devem permanecer registrados como pendência cadastral. |
| EST-P03 | Catálogo e hierarquia de localizações; identificação de locais, guarda externa e custodiante; granularidade necessária | DOC-022, DOC-025 | **Parcialmente resolvida conceitualmente:** decisões 343–346, 348–349, 365–366 e 370 reforçam saldo por localização, estoque em trânsito e guarda externa com custodiante. Permanecem pendentes catálogo/hierarquia, granularidade de endereçamento, ciclo de vida de localizações, critérios de encerramento e tratamento de unidades sem localização confirmada. |
| EST-P04 | Ciclo de aquisição/recebimento: estados técnicos, documentos obrigatórios por modalidade, critérios detalhados de conferência/aceite e tratamento de entradas excepcionais | DOC-022, DOC-021, DOC-024 | **Parcialmente resolvida:** decisões 82–91 e 99–101 definem distinção entre aquisição e recebimento, origem, vínculo, parcelas, validação, divergências, avarias, rastreabilidade, cancelamento parcial, procedimento de doação e exigência de justificativa/evento/autorização para entradas excepcionais. Permanecem pendentes estados técnicos, documentos e campos obrigatórios por modalidade, critérios detalhados de aceite, catálogo de modalidades excepcionais e alçadas aplicáveis. Devolução a fornecedor foi detalhada nas decisões 92–98 e permanece relacionada a EST-P06 e FIN-P05/06. |
| EST-P05 | Fórmula operacional definitiva de disponibilidade e tratamento de sobreposição entre unidades bloqueadas, comprometidas, em separação ou sob custódia | DOC-015, DOC-022, DOC-025 | **Parcialmente resolvida conceitualmente:** decisões 347–361 e 367–371 definem disponibilidade como resultado calculado a partir de quantidade física, utilização, compromisso e restrições, com dedução única por unidade e apuração por variação/localização/lote. Permanecem pendentes fórmula matemática formal, precedência para sobreposições, critérios de elegibilidade e regras técnicas de concorrência/consistência do cálculo. |
| EST-P06 | Regras de retorno de fornecedor e de cliente, inspeção, recuperação, avaria e destino das unidades devolvidas | DOC-021, DOC-022, DOC-024 | **Parcialmente resolvida:** decisões 92–97 definem devolução a fornecedor como evento próprio vinculado à aquisição/recebimento, admitem devolução parcial, exigem bloqueio prévio, preservam o recebimento original e distinguem ocorrência de avaria de baixa física. Permanecem pendentes critérios de inspeção/aceite, estados intermediários, comprovantes e responsáveis pela confirmação da saída, tratamento de devoluções de clientes, recuperação e destino final das unidades. |
| EST-P07 | Efeito de devoluções e ajustes no Custo Médio, precisão interna e arredondamento | DOC-021, DOC-022, DOC-024, DOC-025 | Bloqueia valorização confiável de saídas e saldos |
| EST-P08 | Processo de perda: etapas, evidências, apuração, critérios de caracterização, documentos e registro de não retorno | DOC-021, DOC-024, DOC-025, DOC-026 | Bloqueia baixa patrimonial excepcional e efeitos financeiros |
| EST-P09 | Ajustes ordinários: motivos, classificação, limites, materialidade, aprovação e eventual dupla autorização | DOC-024, DOC-025, MAT-036 | **Parcialmente resolvida:** decisões 107, 109 e 111 estabelecem que divergência não ajusta saldo automaticamente, que o ajuste será novo movimento vinculado ao inventário/divergência com justificativa e rastreabilidade, e que a autorização seguirá alçadas e segregação institucionais. Permanecem pendentes motivos e classificações completas, limites, materialidade, perfis, permissões, dupla autorização e alçadas, dependentes da MAT-036. |
| EST-P10 | Inventário: responsáveis, dupla contagem, critérios de recontagem, classificação de divergências e retenção dos registros | DOC-025 | **Parcialmente resolvida:** decisões 100 e 102–110 definem inventário de abertura, identificação própria, abertura formal, escopo geral/parcial, dados da contagem por produto/variação/lote/localização, inclusão de custódia externa, separação de quantidades físicas/comprometidas/bloqueadas, divergência sem ajuste automático, recontagem rastreável, ajuste como movimento próprio e preservação do histórico. Permanecem pendentes dupla contagem, critérios de materialidade e obrigatoriedade de recontagem, classificação de divergências, política de retenção e detalhamento das responsabilidades. |
| EST-P11 | Corte do inventário: tratamento técnico de concorrência, movimentações excepcionais, bloqueios e reconciliação do saldo esperado | DOC-025, DOC-041 | **Parcialmente resolvida:** decisões 102–110 exigem escopo e abertura formal, preservação do snapshot/corte aplicável, registro de movimentações posteriores, conciliação para o momento da contagem e trilha completa de divergências/recontagens/ajustes. Permanecem pendentes mecanismos técnicos de concorrência, bloqueios operacionais, tratamento de exceções e integridade transacional do corte. |
| EST-P12 | Prevenção técnica de saldo negativo e concorrência entre saídas, reservas, transferências e ajustes | DOC-015, DOC-022, DOC-025, DOC-041 | Bloqueia integridade transacional |
| EST-P13 | Tratamento de doações, produtos gratuitos e procedimentos comerciais/operacionais específicos para produtos descontinuados | DOC-021, DOC-022, DOC-024, MAT-036 | **Parcialmente resolvida:** a v1.4 define preservação do estoque remanescente, das operações preexistentes e a reativação explícita. Permanecem pendentes doações, produtos gratuitos, procedimento autorizado para venda/destinação do saldo remanescente e alçadas/permissões aplicáveis. |
| EST-P14 | Especificação operacional e técnica de identidade dos eventos, correções/compensações, idempotência, reconstrução histórica, integridade da auditoria, retenção, concorrência, dependências e encerramento das correções | DOC-017, DOC-022, DOC-024, DOC-025, DOC-041 | **Parcialmente resolvida:** decisões 112–311 estabelecem identidade e conteúdo dos eventos, vínculo e preservação do original, classificação e ciclo de vida das correções, operações e tentativas de efetivação, limites e condições das autorizações e retentativas, identificação e resolução conceitual de conflitos, dependências diretas e indiretas, pré-requisitos, ordem lógica, revalidação, reconciliação conjunta, critérios de encerramento, distinção entre efeitos realizados e pendentes, conclusão parcial, vínculo e suficiência de evidências, preservação de divergências, declaração delimitada de conclusão, reapreciação posterior, triagem de ocorrências, avaliação de gravidade e prioridade, impactos, preservação de evidências, acompanhamento e encaminhamento institucional sem confundir triagem com resolução. Permanecem pendentes a matriz completa de estados e transições, critérios técnicos de concorrência, atomicidade e proteção contra duplicidade, modelagem e avaliação técnica de dependências, mecanismos de idempotência/deduplicação, formatos e critérios de evidências, política de retenção, alçadas e segregação, reconstrução/reconciliação e garantias técnicas de integridade da auditoria, conforme DOC-017, DOC-022, DOC-024, DOC-025 e DOC-041. |

## 4. Pendências de integração comercial, financeira e econômica

Estas matérias não devem ser resolvidas artificialmente dentro da máquina de estoque, mas precisam ser harmonizadas para que os eventos de estoque não gerem efeitos comerciais ou financeiros indevidos.

| ID | Matéria pendente | Documento(s) principal(is) | Dependência |
|---|---|---|---|
| FIN-P01 | Momento e unidade de geração da obrigação financeira | DOC-023, DOC-026 | Regra comercial e individualização por associado |
| FIN-P02 | Critérios de confirmação do pagamento e conciliação | DOC-026 | Evidências, responsáveis e fluxo financeiro |
| FIN-P03 | Vencimento, prazo, inadimplência e estados financeiros | DOC-026 | Política financeira do Tenant |
| FIN-P04 | Tratamento de pagamento excedente, créditos e transferência de crédito | DOC-024, DOC-026 | Titularidade, escopo e autorização |
| FIN-P05 | Forma, prazo e procedimento de restituição ao pagador | DOC-024, DOC-026 | Evento de devolução financeira e conciliação |
| FIN-P06 | Política de cancelamento após pagamento e efeitos sobre obrigação, crédito, estorno e restituição | DOC-023, DOC-024, DOC-026 | Regras comerciais e financeiras |
| FIN-P07 | Momento de reconhecimento da venda e da receita, inclusive pagamento posterior e entrega parcial | DOC-021, DOC-023, DOC-026 | Política econômica/contábil |
| FIN-P08 | Efeitos de devoluções, perdas, avarias e ajustes sobre receita, custo e resultado | DOC-021, DOC-023, DOC-024, DOC-026 | Política econômica/contábil |
| FIN-P09 | Descontos, preços excepcionais, doações e produtos recebidos gratuitamente | DOC-021, DOC-023, DOC-024 | Política comercial e de custo |
| FIN-P10 | Estornos, reabertura e conciliação de operações concluídas | DOC-024, DOC-026 | Política financeira e segregação |

## 5. Pendências de autoridade e segregação

A MAT-036 mestre v0.1 permanece preservada e as revisões de trabalho não constituem matriz definitiva. Portanto, as seguintes matérias não podem ser inferidas dos nomes dos perfis ou das responsabilidades conceituais:

1. atribuição definitiva de permissões para reservar, liberar, separar, entregar, ajustar, inventariar, classificar avaria e efetivar perda;
2. alçadas e limites para ajustes ordinários;
3. composição e independência da dupla custódia para perda e demais operações críticas;
4. responsáveis pela contagem, recontagem, aprovação e encerramento de inventário;
5. segregação entre execução física, autorização, confirmação e auditoria;
6. escopos organizacionais e de dados aplicáveis a cada operação.

A dupla custódia da perda já foi definida conceitualmente pelo proprietário, mas a tradução em perfis, permissões, escopos e controles técnicos depende da conclusão da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011.

## 6. Sequência de consolidação proposta

1. **Consolidar o modelo físico:** unidade de controle, variações/lotes, localizações, dimensões, disponibilidade e reserva.
2. **Consolidar entradas e saídas:** aquisição, recebimento, transferências, separação, guarda, entrega/baixa, devolução e perda.
3. **Consolidar custo e integridade:** Custo Médio, devoluções, ajustes, estoque negativo e concorrência.
4. **Consolidar inventário:** periodicidade, corte, contagem, recontagem, conciliação, ajustes e retenção.
5. **Harmonizar os eventos financeiros/comerciais:** obrigação, pagamento, venda, receita, estorno, crédito e restituição.
6. **Compatibilizar alçadas:** MAT-036, segregação de funções e auditoria.
7. **Emitir revisões integrais dos sete documentos**, preservando as versões v0.1 e as minutas delta v0.2. As versões integrais permanecerão como minutas para revisão e aprovação do proprietário; não serão tratadas como documentos oficiais aprovados antes dessa aprovação.
8. **Revisar a coerência cruzada** entre DOC-015 e DOC-021 a DOC-026, documentos mestres e backlog. Somente após deliberação e aprovação formal das regras aplicáveis poderá ser avaliada a autorização de implementação.

## 7. Critério de bloqueio de implementação

A implementação do fluxo de estoque permanece **NÃO AUTORIZADA** enquanto:
- existirem pendências EST-P01 a EST-P12 que afetem saldo, disponibilidade, reserva, movimentação, devolução, perda ou inventário;
- permanecerem sem solução os requisitos bloqueadores de integridade, idempotência, prevenção de duplicidade, tratamento de falhas e reconciliação registrados na EST-P14;
- regras financeiras/comerciais pendentes forem necessárias para determinar os efeitos de entrega, cancelamento, perda, restituição ou reconhecimento econômico;
- alçadas críticas não estiverem compatibilizadas com a MAT-036;
- as revisões integrais não tiverem sido revisadas e aprovadas pelo proprietário.

Este mapa não altera o Roadmap Mestre, não antecipa gates e não autoriza início de implementação por sua publicação.

## 8. Fontes consultadas e ressalvas de leitura

Foram consultados no repositório institucional:
- quatro RTFs correspondentes aos documentos mestres 000_1 a 000_4, como apoio de leitura;
- DOC-015 e DOC-021 a DOC-026 em extrações TXT disponíveis;
- Consolidação de Trabalho do Fluxo de Estoque v0.1;
- ADENDO-FLUXO-ESTOQUE-001 v0.1;
- revisões de trabalho DOC-015, DOC-022 e DOC-025 v0.2;
- MAT-036 revisões de trabalho v0.2 a v0.5 e índice documental;
- Backlog Controlado F1 e Roadmap institucional.

Os PDFs dos quatro documentos mestres permanecem as fontes oficiais. A consulta textual aos RTFs e às extrações TXT serviu como apoio; não se declara nesta revisão uma validação visual/integral de cada página dos PDFs. As extrações TXT não substituem os PDFs nem integram a baseline documental oficial.

**Conclusão:** o fluxo já possui decisões conceituais relevantes aprovadas, mas ainda existem pendências de especificação física, financeira, econômica e de autoridade. A consolidação integral e a resolução das pendências bloqueadoras precedem qualquer implementação.



Para a atualização v1.15, foram reconsultados o Mapa v1.14, as quatro cópias RTF dos documentos mestres, DOC-015 revisão de trabalho v0.2, DOC-022 revisão de trabalho v0.2, DOC-025 revisão de trabalho v0.2, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem as fontes oficiais; a recuperação nesta operação confirmou sua presença no repositório, mas não constituiu leitura integral validada de seu conteúdo.


Para a atualização v1.16, foram reconsultados os quatro RTFs dos documentos mestres, o Mapa v1.15, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, as revisões de trabalho DOC-015 v0.2, DOC-022 v0.2 e DOC-025 v0.2, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem fontes oficiais; sua presença foi confirmada, mas não houve validação de leitura integral de seu conteúdo nesta operação.


Para a atualização v1.17, foram reconsultados os quatro RTFs dos documentos mestres, o Mapa v1.16, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, as revisões de trabalho DOC-015 v0.2, DOC-022 v0.2 e DOC-025 v0.2, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem fontes oficiais; sua presença foi confirmada, mas não houve validação de leitura integral de seu conteúdo nesta operação.


Para a atualização v1.18, foram reconsultados os quatro RTFs dos documentos mestres, o Mapa v1.17, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, as revisões de trabalho DOC-015 v0.2, DOC-021 v0.2, DOC-022 v0.2, DOC-024 v0.2, DOC-025 v0.2 e DOC-026 v0.2, os textos DOC-017 v0.1 e DOC-041 v0.1, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem fontes oficiais; sua presença foi confirmada, mas não houve validação de leitura integral de seu conteúdo nesta operação.


Para a atualização v1.19, foram reconsultados os quatro RTFs dos documentos mestres, o Mapa v1.18, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, as revisões de trabalho DOC-015 v0.2, DOC-021 v0.2, DOC-022 v0.2, DOC-024 v0.2, DOC-025 v0.2 e DOC-026 v0.2, os textos DOC-017 v0.1 e DOC-041 v0.1, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem fontes oficiais; sua presença foi confirmada, mas não houve validação de leitura integral de seu conteúdo nesta operação.


Para a atualização v1.20, foram reconsultados os quatro RTFs dos documentos mestres, o Mapa v1.19, a Consolidação de Trabalho do Fluxo de Estoque v0.1, o Adendo de Harmonização v0.1, as revisões de trabalho DOC-015 v0.2, DOC-022 v0.2, DOC-024 v0.2 e DOC-025 v0.2, os textos DOC-017 v0.1 e DOC-041 v0.1, o Backlog Controlado F1 v1.3 e o índice `docs/README.md`. Os PDFs mestres permanecem fontes oficiais; sua presença foi confirmada, mas não houve validação de leitura integral de seu conteúdo nesta operação.

## 9. Histórico de deliberações

### v1.20 — Ciclo de vida e controle das correções

O proprietário aprovou conjuntamente as decisões 132 a 146:

1. Classificar a natureza do erro (cadastral, quantitativo, localização, unidade, origem ou efeito físico).
2. Diferenciar correção cadastral sem efeito patrimonial de correção que altera quantidade/localização, sem dispensar auditoria.
3. Manter solicitação própria, separada da efetivação, com análise e autorização prévias.
4. Não produzir efeitos antes da autorização e efetivação; não apresentar solicitação pendente como concluída.
5. Manter correção pendente quando houver dependências não conciliadas, sem efeitos parciais silenciosos.
6. Tratar registros dependentes por eventos/registros próprios relacionados, sem cancelamento ou reprocessamento automático presumido.
7. Aplicar validações de Tenant, produto, variação, lote, unidade, precisão, localização, quantidade e estado.
8. Impedir transferência ou compensação de efeitos entre Tenants.
9. Distinguir instante do fato físico, solicitação, autorização e efetivação.
10. Impedir alteração silenciosa de períodos encerrados; efeitos retroativos exigem identificação, justificativa e autorização, permanecendo critérios de reabertura pendentes.
11. Atribuir identificador próprio e não reutilizável à solicitação, distinto do evento corretivo.
12. Impedir efeitos duplicados por repetição de solicitações/confirmações; mecanismo técnico permanece pendente no DOC-041.
13. Distinguir falha sem efeitos, efetivação parcial e completa, com recuperação sem duplicidade.
14. Registrar ciclo de vida mínimo: solicitação, análise, autorização, efetivação, recusa e cancelamento.
15. Encerrar somente após confirmação dos efeitos e reconciliação, ou registro formal de divergências remanescentes e tratamento autorizado.

A EST-P14 permanece parcialmente resolvida. Não foram definidos mecanismos técnicos de idempotência, deduplicação, transação/recuperação, estados detalhados, critérios de reabertura de períodos, política de retenção ou alçadas/permissões. PEN-009, PEN-010 e PEN-011 e a MAT-036 permanecem aplicáveis.

A atualização complementa DOC-017 (autorização, integridade de transições e auditoria), DOC-022 (movimentos e localização), DOC-024 (eventos corretivos e exceções), DOC-025 (ajustes e reconciliação) e DOC-041 (idempotência, falhas, retentativas e reconciliação). Não altera esses documentos originais nem autoriza implementação do fluxo de estoque.



### v1.19 — Correção, reversão, compensação e reconciliação de movimentações

O proprietário aprovou conjuntamente as decisões 122 a 131:

1. Toda correção identifica expressamente o evento original por seu identificador.
2. O evento original permanece preservado e consultável; a correção não apaga, substitui ou oculta o fato histórico.
3. O tratamento indica correção integral ou parcial e registra a quantidade abrangida e remanescente.
4. Correções acumuladas não podem ultrapassar a quantidade passível de correção do evento original, considerando correções/compensações anteriores e a natureza do evento.
5. Toda correção registra motivo, justificativa, responsável, data/hora, quantidade e autorização aplicável.
6. Antes da correção, são identificados eventos e operações dependentes, cujo tratamento deverá manter coerência e rastreabilidade.
7. É vedada edição direta de movimentação confirmada, mesmo quando o erro é identificado imediatamente.
8. A reversão é evento próprio e reflete o fato físico efetivo; não presume retorno de item que não retornou e não mistura efeitos comerciais/financeiros.
9. A compensação é evento independente, identificado, justificado e vinculado ao original e à correção.
10. Após correção/compensação, deve ser possível reconciliar saldos e registros dependentes, documentando resultado e divergências remanescentes, sem correção silenciosa.

A EST-P14 permanece parcialmente resolvida. As decisões não estabelecem alçadas, perfis, permissões, critérios completos de correção, estados/transições técnicos, idempotência, política de retenção ou mecanismos de integridade. A reconciliação não substitui autorização para novo movimento.

A atualização complementa DOC-017 (proteção de alterações e auditoria), DOC-024 (cancelamentos, devoluções, estornos e exceções), DOC-025 (ajustes e conciliação) e DOC-041 (reconciliação, idempotência e prevenção de duplicidade). Não altera esses documentos originais nem MAT-036, não encerra pendências bloqueadoras e não autoriza implementação do fluxo de estoque.



### v1.18 — Identidade, rastreabilidade e integridade das movimentações

O proprietário aprovou conjuntamente as decisões 112 a 121:

1. Cada movimentação terá identificador próprio e único por Tenant.
2. O registro conterá os dados essenciais conforme sua natureza: tipo, produto, variação, lote quando aplicável, quantidade, unidade, origem/destino quando pertinentes, data/hora e responsável.
3. Movimentações serão vinculadas ao evento de origem quando aplicável, mantendo a distinção entre eventos físicos, comerciais e financeiros.
4. Movimentações confirmadas não serão apagadas, sobrescritas ou alteradas retroativamente; correções ocorrerão por novos eventos corretivos, de reversão ou compensação, vinculados ao original.
5. O histórico deverá permitir reconstruir saldos por produto, variação, lote quando aplicável e localização em determinado momento.
6. Quantidade originalmente informada, unidade de origem e conversão explícita aplicada permanecerão rastreáveis.
7. Eventos ordinários exigirão quantidade estritamente positiva; direção e efeito no saldo decorrerão do tipo de evento, não de sinal negativo.
8. Alterações cadastrais posteriores não reescreverão movimentações históricas.
9. Transferências preservarão a saída, o trânsito e o recebimento, sem duplicidade nem antecipação do saldo no destino.
10. A trilha de auditoria identificará criação, confirmação, cancelamento, correção/compensação, responsáveis e data/hora, respeitando as regras de acesso e retenção ainda pendentes.

A decisão 121 reforça os princípios já previstos no DOC-017 sobre auditoria independente do estado operacional e proteção dos registros. As decisões 114–116 e 120 complementam os vínculos entre eventos e a reconstrução de saldos já tratados conceitualmente no DOC-022 e no DOC-041. A EST-P14 é incluída como pendência parcial para detalhamento operacional e técnico de estados, correções, idempotência, duplicidade, reconciliação, integridade e retenção.

A v1.18 não define tecnologia, modelo físico de dados, mecanismo de auditoria, política de retenção, idempotência técnica ou alçadas. Não altera MAT-036, não encerra pendências bloqueadoras e não autoriza implementação do fluxo de estoque.



### v1.17 — Inventário, divergências, recontagem e ajustes

O proprietário aprovou conjuntamente as decisões 102 a 111:

1. Todo inventário terá identificador próprio e abertura formal com escopo, data, responsável e localizações abrangidas.
2. O inventário poderá ser geral ou parcial, por produto, categoria e/ou localização, com abrangência registrada.
3. A contagem identificará produto, variação, lote quando habilitado, localização, quantidade e unidade/precisão aplicáveis.
4. O estoque em custódia externa integrará o inventário, identificando referência de guarda e custodiante, com distinção entre confirmação física e evidência documental.
5. Quantidade física, comprometida/reservada e bloqueada permanecerão dimensões separadas; contagem não libera reserva ou bloqueio.
6. Divergências serão registradas para análise, sem alteração automática de saldo ou caracterização automática de perda.
7. Recontagens poderão ser exigidas, com registro e vínculo à contagem original; critérios de exigência permanecem pendentes.
8. Ajustes serão novos movimentos vinculados ao inventário e à divergência, justificados e rastreáveis, sem sobrescrita ou alteração retroativa.
9. O encerramento preservará abertura, escopo, corte/snapshot, contagens, recontagens, divergências, análises, decisões, ajustes e responsáveis.
10. Aprovação e execução de ajustes observarão alçadas e segregação institucionais, sem definir perfis ou permissões ainda pendentes na MAT-036.

EST-P09, EST-P10 e EST-P11 passam a parcialmente resolvidas, mantendo suas pendências remanescentes. A versão não define critérios de materialidade, dupla contagem, regras completas de recontagem, perfis, permissões, dupla autorização ou alçadas. Não altera MAT-036, não encerra pendências bloqueadoras e não autoriza implementação do fluxo de estoque.



### v1.16 — Devolução a fornecedor, avarias, doações e inventário de abertura

O proprietário aprovou conjuntamente as decisões 92 a 101:

1. Devolução a fornecedor como evento próprio vinculado à aquisição e ao recebimento de origem.
2. Admissão de devolução parcial, individualizada por produto, variação, lote quando aplicável e quantidade.
3. Bloqueio dos itens destinados à devolução antes da saída física.
4. Registro da saída física somente após confirmação da entrega ao transportador ou fornecedor, conforme procedimento aplicável; comprovantes, responsáveis e estados intermediários permanecem pendentes.
5. Preservação integral do recebimento original, sem apagamento ou alteração retroativa.
6. Registro próprio de avarias ou não conformidades identificadas após o recebimento, sem baixa automática.
7. Separação dos registros físicos e financeiros da devolução, sem antecipar regras de valores, créditos, estornos, restituições ou conciliação.
8. Procedimento próprio para doações, com origem, doador quando conhecido, quantidade e conferência, sem caracterização fictícia como compra.
9. Inventário de abertura para reconhecimento do estoque inicial, com contagem, localização e responsável, sem simular aquisição ou recebimento inexistente.
10. Entradas excepcionais com justificativa, origem, evento próprio e autorização conforme alçadas institucionais, ainda pendentes de definição.

EST-P04, EST-P06 e EST-P10 passam a parcialmente resolvidas, preservando suas pendências remanescentes. Os efeitos financeiros continuam subordinados às decisões aplicáveis e às pendências FIN-P; esta versão não define lançamentos, valores, créditos, estornos, restituições ou alçadas. As decisões não alteram DOCs originais, não encerram as pendências bloqueadoras e não autorizam implementação do fluxo de estoque.



### v1.15 — Aquisição, recebimento e entrada de produtos

O proprietário aprovou conjuntamente as decisões 82 a 91:

1. Aquisição e recebimento são processos distintos.
2. A origem da aquisição deve ser identificada, incluindo fornecedor, doação ou modalidade formalmente admitida.
3. Cada aquisição possui registro e identificador próprios, com itens, quantidades, valores e documentos de origem disponíveis.
4. O recebimento ordinário é vinculado à aquisição; entradas sem vínculo dependem de procedimento próprio autorizado.
5. Recebimentos parciais geram registros individualizados, preservando quantidades recebidas e pendentes.
6. Somente quantidades recebidas, conferidas e validadas ingressam no saldo.
7. Divergências entre aquisição e recebimento são registradas e analisadas, sem correção automática.
8. Itens avariados ou não conformes permanecem bloqueados até decisão formal de destino; parcelas conformes podem ser validadas separadamente.
9. A rastreabilidade relaciona aquisição, documentos, recebimento, produto, variação, lote quando aplicável, localização, quantidade e responsável.
10. O cancelamento de aquisição com recebimento parcial não apaga nem reverte automaticamente as parcelas já recebidas; quantidades pendentes e produtos ingressados recebem tratamento próprio.

A atualização torna EST-P04 parcialmente resolvida, mantendo pendentes os estados técnicos, documentos e campos obrigatórios por modalidade, critérios detalhados de aceite, devoluções a fornecedor e procedimentos específicos de entrada excepcional. As decisões não encerram as demais pendências, não alteram a MAT-036 e não autorizam implementação do fluxo de estoque.

### v1.14 — Localizações físicas e transferências internas

O proprietário aprovou as decisões 72 a 81. Cada Tenant terá cadastro próprio de localizações; cada localização terá identidade estável; serão admitidos tipos configuráveis, incluindo locais de guarda temporária externa; o saldo será individualizado por localização; guarda externa continuará integrando o estoque físico; transferências serão eventos próprios restritos ao mesmo Tenant; quantidades transferidas permanecerão em trânsito até confirmação; recebimentos parciais serão registrados por parcela; divergências ficarão bloqueadas para análise, sem ajuste automático. As decisões detalham parcialmente EST-P03 e aspectos de movimentação relacionados a EST-P05, EST-P11 e EST-P12, sem encerrar essas pendências.

### v1.13 — Exclusão e retenção de categorias

O proprietário aprovou conjuntamente as decisões 67 a 71. A exclusão definitiva fica restrita a categorias nunca utilizadas e sem associações, referências, dependências ou histórico. Identificadores não são reutilizáveis; arquivamento não habilita exclusão; categorias com descendentes não podem ser excluídas; e não existe exclusão em cascata. As regras são complementares às decisões 38, 40 e 42 e preservam a identidade e a rastreabilidade do catálogo.

### v1.12 — Regras complementares para movimentação de subárvores

O proprietário aprovou conjuntamente:

1. **Inclusão de descendentes arquivados na movimentação.** Ao movimentar uma categoria ativa, toda a sua subárvore será considerada, incluindo descendentes arquivados. A operação preservará a identidade, as relações internas e o estado individual (ativo ou arquivado) de cada descendente. A inclusão de descendentes arquivados não os restaura nem altera seu estado.
2. **Movimentação de categoria arquivada somente após restauração.** Uma categoria que esteja arquivada não poderá ser movimentada enquanto permanecer nesse estado. Sua movimentação dependerá de restauração explícita e válida, respeitando a regra de restauração da cadeia hierárquica. Esta restrição não impede que uma categoria ativa mova sua subárvore e carregue descendentes arquivados, conforme a decisão 62.
3. **Movimentação para a raiz.** Será permitido mover uma categoria para a raiz do catálogo, isto é, deixá-la sem categoria superior, desde que a ação seja explícita e autorizada e que sejam satisfeitas as validações de Tenant, integridade, ciclos e unicidade de nomes aplicáveis ao nível raiz.
4. **Preservação dos estados individuais.** A movimentação de uma subárvore não arquivará, restaurará ou inativará automaticamente seus descendentes. O estado de cada categoria permanecerá inalterado, independentemente de sua posição antes ou depois da movimentação.
5. **Validação integral e ausência de movimentação parcial.** Antes de efetivar a movimentação, o sistema deverá validar o Tenant, a prevenção de ciclos, a integridade de todas as relações da subárvore, a elegibilidade do destino, a unicidade de nomes ativos no destino e a preservação das referências. Se qualquer validação falhar, nenhuma categoria da subárvore será movimentada. A operação deverá produzir resultado integral: ou a subárvore inteira é movimentada, ou nenhuma alteração estrutural é efetivada.

Estas decisões complementam as versões v1.5 a v1.11. A decisão 62 aplica-se à movimentação de uma categoria ativa e inclui descendentes arquivados sem alterar seus estados; a decisão 63 impede movimentar diretamente uma categoria arquivada; portanto, não há contradição entre as duas regras. A decisão 64 reconhece a raiz como destino válido, sujeita às regras de unicidade do nível raiz. A decisão 66 estabelece atomicidade como requisito de negócio; o mecanismo técnico para garanti-la deverá ser especificado posteriormente, sem presumir tecnologia ou implementação. As decisões não definem alçadas/permissões da MAT-036, não autorizam implementação do fluxo de estoque e não alteram documentos mestres ou especificações originais.

### v1.11 — Profundidade hierárquica, classificação principal e integridade de categorias arquivadas

O proprietário aprovou conjuntamente:

1. **Profundidade sem limite funcional fixo.** A hierarquia de categorias poderá possuir tantos níveis quantos forem necessários ao Tenant, sem limite funcional de negócio previamente fixado. Permanecem obrigatórios os limites técnicos de segurança, desempenho e integridade que vierem a ser especificados; esses limites não poderão ser apresentados como uma restrição conceitual arbitrária nem definidos silenciosamente na implementação.
2. **Uma única categoria principal no escopo atual.** Cada produto ativo continuará associado a exatamente uma categoria principal vigente do mesmo Tenant. Não haverá associação simultânea a múltiplas categorias secundárias no escopo atual do catálogo. Eventuais etiquetas ou dimensões complementares de classificação deverão ser tratadas em especificação independente, sem substituir nem multiplicar a categoria principal.
3. **Categoria arquivada não recebe novas subcategorias.** Não será permitida a criação ou movimentação de categorias para dentro de uma categoria arquivada. Para utilizá-la como categoria superior de destino, será necessário restaurá-la previamente, mediante ação explícita e validação de integridade.
4. **Restauração respeita a cadeia hierárquica.** Uma categoria não poderá ser restaurada enquanto sua categoria superior estiver arquivada. A restauração deverá ocorrer de cima para baixo: primeiro a categoria superior e, depois, a categoria descendente, cada qual por ação explícita e sujeita às validações aplicáveis. Não haverá restauração automática em cascata.
5. **Movimentação de subárvore preserva classificação dos produtos.** Mover uma categoria e suas descendentes entre ramos não altera a categoria principal atribuída aos produtos, mesmo que a posição hierárquica da subárvore seja modificada. Identidades, relações internas da subárvore, classificações dos produtos, saldos, operações e históricos permanecem preservados, respeitados o Tenant e a prevenção de ciclos.

Estas decisões complementam as regras das versões v1.5 a v1.10. A decisão 57 resolve a pendência conceitual de profundidade máxima: não haverá limite funcional fixo, embora limites técnicos ainda devam ser especificados. A decisão 58 delimita o catálogo atual a uma categoria principal por produto, sem classificações secundárias neste escopo; eventual mecanismo de etiquetas/classificações complementares exigirá especificação própria. As decisões não definem alçadas/permissões da MAT-036, não autorizam implementação do fluxo de estoque e não alteram os documentos mestres ou as especificações originais.

### v1.10 — Validação e comparação de nomes de categorias

O proprietário aprovou conjuntamente:

1. **Comparação sem distinção de maiúsculas/minúsculas:** nomes que diferirem apenas pela caixa das letras serão considerados iguais para unicidade.
2. **Tratamento de espaços:** espaços iniciais e finais serão desconsiderados e sequências de espaços entre palavras serão tratadas como um único espaço na comparação. A grafia cadastrada não será alterada silenciosamente.
3. **Comparação sem distinção de acentuação:** nomes que diferirem apenas pela presença/ausência de acentos serão considerados iguais para unicidade, sem alterar a grafia armazenada ou exibida.
4. **Nome obrigatório:** toda categoria deverá possuir nome não vazio e diferente de espaços, tanto na criação quanto na renomeação.
5. **Revalidação em restauração/movimentação:** a unicidade será novamente verificada no Tenant e na categoria superior de destino. Conflito com categoria ativa bloqueará a operação até resolução explícita, sem renomeação ou reorganização automática.

As regras de comparação complementam a decisão 49 e serão aplicadas conjuntamente. Não definem algoritmo, biblioteca, locale ou representação técnica de normalização; esses detalhes permanecem sujeitos à especificação técnica. Não alteram as regras de identidade, arquivamento e hierarquia já aprovadas, não definem permissões/alçadas da MAT-036 e não autorizam implementação do fluxo de estoque.

### v1.9 — Nomenclatura, renomeação e ordenação de categorias

O proprietário aprovou conjuntamente:

1. **Unicidade de nomes entre categorias irmãs.** Não poderão existir categorias ativas com o mesmo nome sob o mesmo pai e Tenant; no nível raiz, a regra considera o conjunto de categorias sem pai. Nomes iguais poderão existir em ramos distintos.
2. **Renomeação rastreável.** A categoria poderá ser renomeada sem alteração de identidade. Nome anterior e novo, responsável, data/hora e justificativa deverão ser preservados. A renomeação não altera produtos, hierarquia, operações, saldos ou históricos; referências permanecem vinculadas à identidade da categoria.
3. **Ordenação de apresentação.** Será possível ordenar categorias e subcategorias para apresentação, sem efeito sobre hierarquia, identidade, classificação de produtos ou operações. A ordenação respeitará o Tenant e não representará prioridade operacional/comercial.

A aprovação não define permissões/alçadas da MAT-036, algoritmo de normalização/comparação de nomes, nem autoriza implementação do fluxo de estoque.

### v1.8 — Ciclo de vida de categorias com descendentes e restauração

O proprietário aprovou conjuntamente:

1. **Arquivamento sem cascata.** Arquivar uma categoria não arquiva automaticamente suas subcategorias ou descendentes. O estado de cada categoria será tratado explicitamente, preservando relações hierárquicas e referências históricas. A categoria arquivada não recebe novas associações de produtos; as descendentes não mudam de estado automaticamente.
2. **Movimentação de subárvore.** Ao mover uma categoria que possua descendentes, toda a subárvore acompanha a nova posição estrutural, preservando identidades e relações internas. Não há reclassificação de produtos nem alteração de saldos, operações ou históricos. A movimentação respeita o Tenant e não pode criar ciclos.
3. **Restauração de categoria arquivada.** A restauração exige ação explícita e autorizada, posição hierárquica válida, mesmo Tenant e validação de integridade. Não reativa produtos, não cria associações automaticamente e não altera classificações, operações ou históricos.

A aprovação não define as alçadas/permissões da MAT-036, não autoriza restauração automática de descendentes e não libera a implementação do fluxo de estoque.

### v1.7 — Reclassificação, operações em andamento e hierarquia de categorias

O proprietário aprovou conjuntamente:

1. **Preservação das operações em andamento.** Alterar a categoria principal de um produto não cancela, libera, altera ou reescreve pedidos, reservas, entregas, devoluções, aquisições ou operações históricas/em andamento. A continuidade e a rastreabilidade das operações permanecem vinculadas à identidade do produto/variação e aos respectivos registros de origem.
2. **Reclassificação de produto descontinuado.** Produto descontinuado poderá ter sua categoria alterada para organização cadastral e consulta histórica, mediante ação explícita, autorizada e rastreável. Isso não reativa o produto nem permite novas aquisições/pedidos, tampouco altera o tratamento de estoque remanescente ou operações preexistentes.
3. **Alteração da hierarquia.** Mudar a categoria pai preservará a identidade das categorias e referências, sem reclassificar produtos ou modificar operações, saldos ou históricos automaticamente. A validação deverá respeitar o Tenant e impedir ciclos antes da efetivação.

A aprovação não define alçadas ou permissões da MAT-036, não autoriza alteração automática de produtos e não libera a implementação do fluxo de estoque.

### v1.6 — Inativação, categoria principal obrigatória e exclusão de categorias

O proprietário aprovou conjuntamente:

1. **Inativação/arquivamento sem produtos ativos.** Categoria sem produtos ativos associados poderá ser inativada/arquivada por ação explícita. Sua identidade, código e histórico serão preservados; o identificador não será reutilizado e a categoria arquivada não aceitará novas associações. Se houver referências históricas, não poderá ser excluída definitivamente.
2. **Categoria principal obrigatória.** Todo produto ativo deverá possuir exatamente uma categoria principal vigente do mesmo Tenant. Não poderá ficar sem categoria principal nem possuir duas categorias principais simultâneas. Eventuais classificações secundárias serão dimensão distinta.
3. **Exclusão excepcional de categoria nunca utilizada.** A exclusão somente será admitida se a categoria nunca tiver sido utilizada e não possuir associação, referência, vínculo, histórico ou dependência de qualquer tipo, mediante validação de integridade. O identificador excluído permanecerá reservado e não poderá ser reutilizado. Qualquer uso ou referência histórica exige arquivamento, não exclusão.

A decisão não fixa alçadas/permissões da MAT-036, não define classificações secundárias e não autoriza implementação do fluxo de estoque.




### v1.5 — Estrutura, arquivamento e reclassificação de categorias

O proprietário aprovou conjuntamente:

1. **Hierarquia em árvore por Tenant.** Cada categoria poderá ter no máximo uma categoria superior (pai), formando uma árvore sem ciclos. Relações entre categorias deverão respeitar o limite do Tenant. A profundidade máxima não foi fixada e permanece pendente.
2. **Arquivamento de categorias utilizadas.** Categorias já utilizadas/referenciadas não poderão ser excluídas definitivamente. O arquivamento preservará identidade e referências históricas e impedirá novas associações. Caso existam produtos ativos associados, estes deverão ser reclassificados explicitamente para categorias vigentes antes do arquivamento. Não haverá reclassificação automática.
3. **Mudança da categoria principal.** A reclassificação será explícita e rastreável, registrando categoria anterior e nova, responsável, data/hora e justificativa. Não poderá alterar retroativamente movimentos, saldos, reservas, custos ou documentos históricos.

Permanecem pendentes o limite máximo de profundidade da hierarquia e eventual suporte a múltiplas classificações secundárias. As regras complementares de inativação, categoria principal obrigatória e exclusão restrita a categorias nunca utilizadas foram definidas na v1.6. A decisão não altera os documentos mestres, não define permissões/alçadas na MAT-036 e não autoriza implementação do fluxo de estoque.




### v1.4 — Estoque remanescente, operações preexistentes e reativação

O proprietário aprovou conjuntamente:

1. **Estoque remanescente.** A descontinuação preserva o saldo físico existente e sua rastreabilidade. O saldo permanece visível, mas não poderá ser destinado a novos pedidos ordinários. Venda ou outra destinação dependerá de procedimento explícito e autorizado, sem baixa, transferência, liquidação ou descarte automáticos.
2. **Operações preexistentes.** Reservas, pedidos e demais operações formalmente iniciadas antes da descontinuação serão preservados. Poderão ser concluídos, cancelados ou tratados por procedimento formal, conforme suas condições físicas, comerciais e financeiras. Não haverá cancelamento, liberação de reserva ou reversão automática pela simples descontinuação.
3. **Reativação.** A reativação exigirá ação explícita e autorizada. O produto será reativado com o mesmo código interno, identificadores, variações, vínculos e histórico, sem criação de novo produto ou reescrita retroativa de operações.

Permanecem pendentes a definição das alçadas e permissões de autorização na MAT-036, os procedimentos operacionais para venda/destinação do saldo remanescente, os critérios de conclusão ou cancelamento das operações preexistentes e os controles técnicos de reativação. A decisão não altera a MAT-036, não concede permissões e não autoriza implementação do fluxo de estoque.



### v0.2 — Controle individual por variação

O proprietário confirmou que cada variação comercializável deverá possuir saldo próprio. Para produtos com tamanhos, cores ou outras variações que alterem a unidade efetivamente comercializada, o saldo, a reserva, os movimentos e a contagem deverão identificar a variação. A visão agregada do produto poderá somar suas variações, mas não poderá permitir que uma variação compense a falta física de outra.

A decisão não define, por si só, o modelo de SKU/código interno, unidade de medida, lote, série ou quais atributos serão tratados como variação controlada. Esses pontos permanecem para consolidação documental.




### v0.4 — Unidade de medida por produto

O proprietário confirmou que a unidade de medida de estoque será definida por produto, conforme sua natureza (por exemplo: unidade, par, pacote, caixa, metro ou quilograma). Entradas, saídas, reservas e inventários deverão respeitar a unidade definida, impedindo agregações ou comparações entre unidades incompatíveis.

Permanecem pendentes: conversões entre unidades, fracionamento e precisão decimal, equivalência entre embalagens e unidade-base, produtos compostos/kits e eventuais mudanças de unidade após movimentações. A decisão não presume conversão automática nem define como tratar saldos históricos quando uma unidade for alterada.

### v0.3 — Controle por lote configurável

O proprietário confirmou que o sistema deverá oferecer controle por lote, configurável conforme a necessidade de cada produto. Quando habilitado, o lote deverá permitir rastrear unidades desde a aquisição/recebimento e relacioná-las a movimentações e localizações, apoiando a identificação de origem, custo histórico e qualidade. Produtos para os quais essa rastreabilidade não seja necessária poderão operar sem controle por lote.

Esta decisão não define a política de obrigatoriedade por categoria/produto, o identificador e a composição do lote, o tratamento de lotes recebidos parcialmente, nem o detalhamento de inspeção e qualidade. Esses pontos permanecem pendentes de especificação. O controle por lote não substitui o Custo Médio nem determina FIFO/PEPS.


### v0.5 — Conversões explícitas por produto

O proprietário confirmou que o sistema poderá converter unidades somente com base em equivalências objetivas cadastradas explicitamente para cada produto. Exemplo: para um produto específico, uma caixa pode ser cadastrada como equivalente a 12 unidades. O sistema não deverá presumir equivalências nem aplicar conversões genéricas sem cadastro.

A unidade originalmente informada na aquisição/recebimento deverá permanecer rastreável. Permanecem pendentes a forma de versionar conversões, o tratamento de alterações após movimentações, a precisão e o arredondamento, o fracionamento e as regras de embalagens e kits. Esta decisão não define conversão automática entre produtos distintos nem autoriza aproximações de quantidade.


### v0.6 — Fracionamento conforme a unidade de medida

O proprietário confirmou que o sistema permitirá quantidades fracionadas apenas para produtos cuja unidade de medida comporte essa representação, como quilograma e metro. Produtos cuja unidade represente item indivisível, como camisetas e distintivos, deverão operar com quantidades inteiras.

A regra vale para as operações de estoque, inclusive recebimento, reserva, movimentação, entrega, devolução e inventário. Permanecem pendentes a precisão decimal, a escala admitida por unidade, os limites mínimos de quantidade e o método de arredondamento. A decisão não autoriza frações arbitrárias nem define automaticamente quantas casas decimais serão utilizadas.


### v0.7 — Precisão decimal configurável por produto

O proprietário confirmou que a precisão das quantidades deverá ser configurável por produto, respeitando a unidade de medida e a necessidade operacional. Exemplos ilustrativos: um produto controlado em quilogramas poderá admitir três casas decimais; um produto controlado em metros poderá admitir duas. Esses exemplos não fixam valores universais nem obrigatórios.

A configuração deverá ser coerente com a regra de fracionamento: produtos indivisíveis permanecem com quantidades inteiras; produtos fracionáveis utilizam a precisão definida para aquele produto. A precisão deverá ser aplicada consistentemente às operações de recebimento, reserva, movimentação, entrega, devolução e inventário.

Permanecem pendentes a definição dos limites mínimo e máximo de precisão por unidade, quantidade mínima operacional, política para resíduos de cálculo e tratamento de diferenças em cálculos internos. É vedado arredondamento silencioso.


### v0.8 — Bloqueio de arredondamento silencioso

O proprietário confirmou que o sistema não poderá arredondar silenciosamente quantidades que excedam a precisão configurada para o produto. Quando uma quantidade informada ou calculada não respeitar a precisão admitida, a operação deverá ser bloqueada e o usuário deverá receber indicação clara para corrigir explicitamente o valor antes de prosseguir.

O valor originalmente informado deverá permanecer identificável para fins de rastreabilidade; uma correção não poderá ser apresentada como se fosse o valor original. Não haverá truncamento, arredondamento automático ou alteração oculta da quantidade. Permanecem pendentes a política para resíduos de cálculos internos, limites de precisão e quantidade mínima operacional, além de regras específicas para operações compostas.


### v0.9 — Validação de quantidades, conversões e alteração de precisão

O proprietário aprovou conjuntamente as seguintes regras:

1. **Quantidade positiva por movimentação.** Toda movimentação deverá informar quantidade estritamente maior que zero. Quantidade zero ou negativa será rejeitada. A natureza da operação (entrada, saída, transferência, devolução, ajuste ou outra) determinará o efeito sobre o saldo; não se utilizará sinal negativo no campo de quantidade para representar uma saída. Estornos, devoluções e correções deverão ser registrados por eventos próprios, identificados conforme sua natureza e vinculados ao evento de origem quando aplicável.
2. **Conversões e cálculos compatíveis com a precisão.** Conversões entre unidades e cálculos operacionais deverão respeitar a precisão configurada para o produto. Se o resultado não puder ser representado nessa precisão sem arredondamento ou truncamento silencioso, a operação deverá ser bloqueada e exigir resolução explícita antes de prosseguir. O sistema deverá preservar a rastreabilidade dos valores de origem e do resultado calculado.
3. **Alteração prospectiva da precisão.** Havendo movimentações registradas para o produto, a alteração da precisão valerá somente para operações futuras. Deverá ser registrada com autor, data/hora e justificativa. Valores, eventos e saldos históricos não poderão ser recalculados ou modificados retroativamente em razão dessa alteração.

A aprovação dessas regras não define limites numéricos de precisão, quantidade mínima operacional além de ser maior que zero, método de resolução de resultados incompatíveis ou requisitos técnicos de auditoria. Esses detalhes permanecem sujeitos à especificação e às alçadas aplicáveis. A decisão não autoriza implementação do fluxo de estoque.


### v1.0 — Identificação, variações e ciclo de vida do produto

O proprietário aprovou conjuntamente as seguintes regras:

1. **Identificador único por Tenant.** Cada produto deverá possuir código/identificador único dentro do respectivo Tenant. O identificador não poderá ser reutilizado após a inativação ou exclusão do produto. A unicidade é contextual ao Tenant, não necessariamente global entre todos os Tenants. Formato, geração e códigos alternativos de pesquisa permanecem pendentes.
2. **Identificação e saldo independentes por variação.** Cada variação comercializável deverá possuir identificação própria e saldo independente. Reservas, movimentações, entregas, devoluções e inventários deverão referenciar a variação específica. O produto principal poderá exibir total agregado, sem eliminar a visão individual por variação.
3. **Inativação e exclusão.** Produto com movimentações ou histórico não poderá ser excluído definitivamente; deverá ser inativado, preservando seu histórico. Produto sem movimentações poderá ser excluído somente após verificação de inexistência de referências, vínculos ou dependências. O identificador utilizado permanecerá reservado e não poderá ser atribuído a outro produto. A modalidade técnica de exclusão e os critérios de retenção deverão ser especificados sem comprometer rastreabilidade e integridade referencial.

Essas decisões não definem o formato do código, a estratégia de geração, a estrutura técnica de variações nem o mecanismo físico de exclusão. Também não autorizam implementação do fluxo de estoque.


### v1.1 — Identificação cadastral, variações e histórico de alterações

O proprietário aprovou conjuntamente:

1. **Código interno automático e identificadores externos.** Cada produto receberá código interno gerado automaticamente, único por Tenant e não reutilizável. Códigos de fornecedor, fabricante e código de barras poderão ser mantidos como identificadores externos complementares, sem substituir o código interno.
2. **Atributos e variações.** O cadastro poderá representar tamanho, cor, modelo e outras características. Somente atributos que distingam uma variação comercializável e alterem a unidade efetivamente controlada gerarão identificação e saldo independentes. Atributos meramente descritivos não criarão saldos separados.
3. **Histórico cadastral.** Alterações cadastrais deverão preservar histórico rastreável, incluindo dado alterado, valores anterior e novo, responsável, data/hora e justificativa. Alterações de unidade, conversões e demais dados que afetem a integridade do estoque não poderão modificar retroativamente movimentos, saldos ou documentos registrados.

### v1.2 — Unicidade de código de barras, duplicidades e identidade de produto movimentado

O proprietário aprovou conjuntamente:

1. **Código de barras único entre produtos ativos do Tenant.** Um código de barras não poderá estar associado a dois produtos ativos no mesmo Tenant.
2. **Alerta de possível duplicidade.** Semelhanças relevantes de nome, referência externa ou combinação de atributos deverão gerar alerta para análise. O alerta não autoriza exclusão, fusão ou sobrescrita automática.
3. **Mudança controlada de identidade/composição.** Alterações que modifiquem a identidade comercial ou a composição de variações de produto já movimentado exigirão procedimento controlado, preservando o registro original, identificadores, movimentações e histórico. Não haverá reclassificação retroativa silenciosa.

As decisões não definem normalização de códigos, algoritmos de similaridade, limiares de alerta ou critérios técnicos para escolher entre nova versão cadastral, novo produto ou inativação. Esses detalhes permanecem sujeitos à especificação. A aprovação não autoriza implementação do fluxo de estoque.


### v1.3 — Organização do catálogo, descontinuação e substituição

O proprietário aprovou conjuntamente:

1. **Categorias hierárquicas configuráveis por Tenant.** O catálogo permitirá categorias e subcategorias hierárquicas. Cada produto terá uma categoria principal. Categoria não se confunde com variação comercializável nem com saldo.
2. **Descontinuação preservando histórico.** Produtos descontinuados não poderão integrar novas aquisições ou novos pedidos. Cadastro, identificadores, movimentações e histórico serão preservados. Permanecerão consultáveis e poderão participar da conclusão de operações preexistentes quando autorizada e compatível com as regras aplicáveis.
3. **Produto substituto como relação informativa.** Será possível indicar produto substituto, sem transferência automática de saldo, reservas, pedidos, custos, obrigações, identificadores ou histórico. Substituições em operações já iniciadas exigirão procedimento explícito e rastreável.

Permanecem pendentes os limites máximos de profundidade da hierarquia e eventual suporte a classificações secundárias. O tratamento do estoque e das reservas remanescentes, devoluções e reativação foi detalhado na v1.4; as regras de estrutura, arquivamento e reclassificação de categorias foram detalhadas nas versões v1.5 e v1.6; os efeitos da reclassificação sobre operações, produtos descontinuados e hierarquia foram complementados na v1.7; o ciclo de vida das categorias com descendentes e a restauração foram detalhados na v1.8. Também permanece pendente o procedimento de substituição em operações em andamento. Estas decisões não autorizam implementação.


---

## 7. Decisões aprovadas pelo proprietário — v1.33

**Aprovação:** o proprietário aprovou integralmente as recomendações 342 a 371.  
**Escopo:** estrutura das quantidades, dimensões operacionais independentes, reserva, bloqueio, separação, guarda, entrega e cálculo da disponibilidade.  
**Limite:** decisões conceituais; não constituem especificação técnica final, não encerram integralmente EST-P01/EST-P03/EST-P05 e não autorizam implementação.

### 7.1 Estrutura das quantidades de estoque

**342. Saldo físico como referência fundamental.** O saldo físico representa a quantidade efetivamente existente e reconhecida no controle do Tenant; não é alterado diretamente por operações comerciais.

**343. Saldo individualizado.** O saldo é identificado por Tenant, produto, variação comercializável, unidade de medida, localização e lote, quando aplicável.

**344. Estoque em trânsito separado.** Quantidades transferidas e ainda não recebidas permanecem identificadas como estoque em trânsito e não ficam disponíveis na localização de destino antes da confirmação do recebimento.

**345. Custódia externa integrada.** Unidades sob guarda temporária externa continuam compondo o estoque físico do Tenant, identificadas por localização externa, custodiante e condição operacional.

**346. Aquisições pendentes não integram o saldo físico.** Pedidos de compra, aquisições e recebimentos ainda não conferidos não são somados ao estoque físico disponível.

### 7.2 Dimensões operacionais independentes

**347. Separação entre quantidade e estado.** A quantidade física é representada conceitualmente de forma distinta dos estados operacionais que qualificam suas unidades.

**348. Localização não é estado.** Loja, depósito, almoxarifado, seção e guarda externa são localizações, não estados do produto.

**349. Custódia não é disponibilidade.** A identificação de quem guarda ou responde fisicamente pelas unidades não determina, isoladamente, se podem atender a outro pedido.

**350. Reserva não é bloqueio.** Reserva destina unidades a um pedido; bloqueio impede sua utilização por restrição física, operacional ou administrativa.

**351. Separação não cria novo estoque.** A separação física não aumenta nem diminui o saldo físico total; representa condição operacional das unidades existentes.

### 7.3 Reserva e comprometimento

**352. Reserva vinculada a pedido.** Toda reserva identifica pedido de origem, solicitante, produto, variação, quantidade e localização de origem.

**353. Exclusividade da reserva.** Unidade reservada não pode ser destinada a outro pedido enquanto o compromisso original estiver ativo.

**354. Reserva parcial.** Um pedido pode reservar parte da quantidade solicitada, mantendo identificadas as quantidades reservadas e ainda não atendidas.

**355. Reserva sem expiração automática.** A reserva não expira pelo simples decurso do tempo; sua liberação exige evento formal.

**356. Reserva independente do pagamento.** Pagamento confirmado não libera automaticamente as unidades reservadas.

### 7.4 Bloqueios e condições de utilização

**357. Bloqueio identificado por motivo.** Todo bloqueio registra motivo, origem, quantidade atingida, responsável pelo registro e data/hora.

**358. Bloqueio parcial.** Somente parte do saldo pode ser bloqueada, sem impedir automaticamente a utilização das unidades não afetadas.

**359. Bloqueio não altera saldo físico.** O bloqueio impede a utilização da quantidade atingida, mas não produz baixa ou desaparecimento do estoque físico.

**360. Bloqueio e reserva simultâneos.** Uma unidade comprometida também pode ser bloqueada quando surgir restrição, preservando ambos os motivos sem descontá-la duas vezes da disponibilidade.

**361. Liberação formal do bloqueio.** A retirada de bloqueio exige registro do motivo, responsável, data/hora e condição que autorizou a liberação.

### 7.5 Separação, guarda e entrega

**362. Separação vinculada à reserva.** A separação é vinculada ao pedido e à reserva correspondente, evitando separações sem destinação identificada.

**363. Separação incompleta.** É permitida separação parcial, preservando quantidade separada e quantidade ainda pendente.

**364. Separação não equivale a entrega.** Produtos separados continuam integrando o estoque físico até a efetivação do evento único de entrega definitiva e baixa física ordinária.

**365. Guarda temporária preserva a identidade da reserva.** A transferência para guarda temporária preserva o vínculo com o pedido e a identificação das unidades, sem criar nova reserva ou saída física.

**366. Retorno da guarda temporária.** O retorno é registrado como evento próprio de movimentação, com confirmação física, localização de destino e avaliação da condição das unidades.

### 7.6 Cálculo da disponibilidade

**367. Disponibilidade como resultado calculado.** A disponibilidade não é saldo independente alterado manualmente; é resultado calculado a partir das quantidades físicas e restrições vigentes.

**368. Dedução única por unidade.** Cada unidade indisponível é considerada uma única vez no cálculo, mesmo quando apresentar simultaneamente reserva, separação e bloqueio.

**369. Exclusão das quantidades em trânsito.** Unidades em transferência ainda não recebidas não compõem a disponibilidade da localização de destino.

**370. Disponibilidade por localização e variação.** A disponibilidade é calculada individualmente por produto, variação, localização e lote, quando aplicável, sem que saldo agregado esconda indisponibilidade de uma dimensão específica.

**371. Proibição de disponibilidade presumida.** O sistema não considera disponível quantidade cuja existência, condição física, localização ou situação operacional não possa ser confirmada conforme as regras aplicáveis.

### 7.7 Pendências preservadas após a aprovação

A aprovação das decisões 342–371 não encerra integralmente as seguintes matérias:

1. matriz completa de estados, transições e precedência entre dimensões simultâneas;
2. fórmula matemática formal da disponibilidade e regras detalhadas para sobreposições;
3. critérios de alocação de unidades por variação, lote e localização;
4. catálogo, hierarquia e granularidade das localizações;
5. ciclo de vida de localizações e tratamento de unidades sem localização confirmada;
6. nomenclatura técnica e especificação dos eventos de reserva, bloqueio, separação, guarda e retorno;
7. mecanismos técnicos de concorrência, atomicidade e consistência do cálculo;
8. alçadas, perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011.

As decisões 342–371 não alteram as decisões anteriores sobre reserva sem expiração, independência entre reserva e obrigação financeira, guarda temporária, entrega/baixa em evento único, entregas parciais, devoluções, inventário e vedação de saldo negativo em operação válida. Em caso de interpretação conjunta, devem ser preservadas as decisões anteriores e a hierarquia documental institucional.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra as pendências bloqueadoras nem substitui a revisão integral e aprovação dos documentos de origem.


---

## 8. Decisões aprovadas pelo proprietário — v1.34

**Aprovação:** o proprietário aprovou integralmente as recomendações 372 a 401.  
**Escopo:** alocação de estoque aos pedidos, seleção de unidades, separação, substituição, realocação, atendimento parcial e rastreabilidade da fila.  
**Limite:** decisões conceituais; não estabelecem políticas automáticas de FIFO/FEFO ou prioridade, não definem alçadas e não autorizam implementação.

### 8.1 Alocação das unidades

**372. Quantidades individualizadas por etapa.** Para cada item do pedido, devem permanecer separadas as quantidades solicitadas, reservadas, separadas, entregues, canceladas e ainda pendentes.

**373. Alocação identificável.** Cada alocação identifica produto, variação, unidade de medida, lote quando aplicável, localização, quantidade e pedido de destino.

**374. Alocação entre diferentes localizações.** Um mesmo item de pedido pode ser atendido por mais de uma localização, desde que cada parcela possua identificação e rastreabilidade próprias.

**375. Alocação restrita ao Tenant.** A alocação ordinária utiliza exclusivamente estoque pertencente ao Tenant do pedido.

**376. Proibição de apropriação de reservas alheias.** A alocação de um pedido não pode utilizar unidades comprometidas com outro pedido.

**377. Reserva e separação independentes.** A existência de reserva não significa que a separação física ocorreu.

### 8.2 Seleção das unidades para separação

**378. Pré-condição para separação.** A separação depende de reserva ativa e de unidades elegíveis para utilização.

**379. Identificação da origem física.** Cada separação identifica a localização de onde as unidades serão retiradas.

**380. Rastreabilidade de lote.** Quando o controle por lote estiver habilitado, a separação identifica os lotes efetivamente utilizados.

**381. Não presumir FIFO.** Não se impõe automaticamente a retirada do lote mais antigo sem decisão específica sobre política de saída.

**382. Não presumir FEFO.** Não se impõe automaticamente a retirada pelo vencimento mais próximo sem política aprovada para produtos sujeitos a validade.

**383. Política de seleção explícita.** Critérios de seleção de unidades, lotes e localizações devem decorrer de regra formal, não de comportamento oculto do sistema.

**384. Ausência de critério aplicável.** Quando não houver política de seleção definida, o sistema não inventa prioridade automática e encaminha a decisão para tratamento explícito.

### 8.3 Execução da separação

**385. Limite quantitativo da separação.** É impedida a separação de quantidade superior à reserva ativa e à quantidade elegível existente.

**386. Separação parcial por parcela.** A separação pode ocorrer em parcelas, mantendo identificado o saldo não separado.

**387. Divergência na separação.** Divergências entre quantidade reservada e quantidade fisicamente encontrada são registradas, sem correção automática da reserva ou do saldo.

**388. Unidade reservada não localizada.** A ausência física de unidade reservada gera ocorrência própria e análise, sem liberação automática do compromisso.

**389. Avaria durante a separação.** Unidade identificada como avariada durante a separação é bloqueada e encaminhada para avaliação, sem substituição ou baixa automática.

### 8.4 Substituições e realocações

**390. Substituição não automática.** O sistema não substitui automaticamente produto ou variação reservada por outro produto ou variação.

**391. Substituição formalmente identificada.** Eventual substituição depende de decisão explícita e registra produto original, substituto, quantidade, motivo, responsável e vínculo com o pedido.

**392. Realocação como evento próprio.** A mudança das unidades destinadas a um pedido entre localizações é registrada como operação identificável, preservando o histórico da alocação anterior.

**393. Estoque em trânsito não pode ser separado no destino.** É impedida a separação de unidades transferidas enquanto o recebimento no destino não estiver confirmado.

**394. Preservação da reserva em transferência.** A transferência de unidades reservadas preserva o vínculo com o pedido e não libera a destinação original por efeito automático.

**395. Reserva distribuída por localização.** Quando uma reserva abranger mais de uma localização, cada parcela é identificada separadamente, mantendo coerente a quantidade total comprometida.

### 8.5 Alterações, cancelamentos e atendimento parcial

**396. Cancelamento quantitativo individualizado.** O cancelamento parcial de item identifica exatamente a quantidade cancelada e preserva a situação das demais unidades do pedido.

**397. Entrega parcial preserva o saldo pendente.** A quantidade reservada e ainda não entregue permanece comprometida, salvo liberação formal correspondente.

**398. Baixa limitada à quantidade efetivamente entregue.** O evento único de entrega definitiva e baixa física ordinária alcança somente a quantidade cuja entrega foi confirmada.

**399. Encerramento do item condicionado à resolução das quantidades.** Um item não é considerado integralmente atendido enquanto houver quantidade pendente, salvo cancelamento ou outro encerramento formal.

### 8.6 Priorização e rastreabilidade do atendimento

**400. Não presumir prioridade por ordem de chegada.** A data de criação do pedido não é automaticamente critério institucional de prioridade sem política aprovada.

**401. Histórico da fila de atendimento.** A ordem de atendimento, alterações de prioridade e intervenções manuais são registradas com responsável, data/hora, justificativa e critério aplicado.

### 8.7 Pendências preservadas após a aprovação

Permanecem pendentes:
1. critérios formais de seleção e alocação de unidades, lotes e localizações;
2. políticas de FIFO, FEFO e outras regras de saída, caso venham a ser adotadas;
3. política de prioridade entre pedidos e critérios de exceção;
4. procedimento, condições comerciais e autorizações para substituição;
5. matriz completa de estados e transições e precedência entre reserva, bloqueio, separação e custódia;
6. tratamento operacional de divergências, indisponibilidade e unidades reservadas não localizadas;
7. mecanismos técnicos de concorrência, atomicidade e prevenção de dupla alocação;
8. alçadas, perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011.

As decisões 372–401 preservam as decisões anteriores sobre reserva sem expiração automática, reserva independente da obrigação financeira, saldo por localização, estoque em trânsito, separação sem baixa, evento único de entrega/baixa, entrega parcial e proibição de estoque negativo em operação válida. Não presumem FIFO, FEFO, prioridade por antiguidade nem substituição automática.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra as pendências bloqueadoras nem substitui a revisão integral e aprovação dos documentos de origem.


## 8.7 Ciclo de vida das reservas, reprogramação e indisponibilidades — decisões 402 a 431

### 8.7.1 Ciclo de vida e identidade

**402. Identidade própria da reserva.** Cada reserva possui identificador próprio, estável e vinculado ao Tenant, ao pedido e ao item correspondente.

**403. Reserva como registro de compromisso.** A reserva representa formalmente a destinação de quantidade de estoque a determinado pedido, sem substituir o pedido ou a obrigação financeira.

**404. Histórico de alterações.** É preservado o histórico integral de criação, alteração, ampliação, redução, transferência e encerramento da reserva.

**405. Reserva por parcelas.** Uma reserva pode ser composta por parcelas originadas em diferentes localizações ou lotes, com identificação individual de cada parcela.

**406. Limite da reserva.** A quantidade total reservada não pode ultrapassar a quantidade solicitada e ainda elegível para atendimento.

**407. Ampliação da reserva.** O aumento da quantidade reservada depende de disponibilidade confirmada e gera registro próprio, sem alterar retroativamente a reserva anterior.

### 8.7.2 Alterações e reprogramação

**408. Redução da quantidade solicitada.** A redução de um item exige identificar as quantidades já reservada, separada, entregue e ainda pendente antes de determinar seus efeitos sobre o estoque.

**409. Alteração da variação.** A mudança de tamanho, cor ou outra variação comercializável não transforma automaticamente a reserva original em reserva da nova variação.

**410. Alteração do produto.** A troca do produto solicitado depende de procedimento explícito, preservando a identidade e o histórico do item original.

**411. Alteração da localização de atendimento.** A mudança da localização prevista para atendimento é registrada como realocação, sem apagar a origem da alocação anterior.

**412. Reprogramação sem liberação automática.** Mudanças de prazo ou programação do pedido não liberam automaticamente as unidades reservadas.

**413. Reavaliação da elegibilidade.** Qualquer alteração relevante do pedido exige revalidação da reserva, das quantidades e das condições físicas das unidades.

### 8.7.3 Indisponibilidade e atendimento incompleto

**414. Indisponibilidade posterior à reserva.** A constatação de inexistência física de unidades reservadas gera ocorrência própria, preservando o compromisso até decisão formal.

**415. Divergência entre reserva e saldo físico.** Divergência entre quantidade reservada e estoque físico confirmado bloqueia novas alocações afetadas até análise.

**416. Atendimento parcial sem encerramento automático.** O atendimento de apenas parte do pedido mantém o restante pendente, salvo decisão formal de cancelamento ou encerramento.

**417. Reposição de quantidade indisponível.** A reposição de estoque não altera automaticamente reservas anteriores sem revalidação da origem, elegibilidade e prioridade.

**418. Ausência de substituto.** A indisponibilidade de produto ou variação não autoriza substituição automática por item semelhante.

**419. Pendência sem previsão de atendimento.** O sistema permite registrar ausência de previsão sem inventar prazo, cancelar o pedido ou liberar automaticamente a reserva.

### 8.7.4 Liberação e encerramento de reservas

**420. Liberação por quantidade.** A liberação parcial identifica precisamente a quantidade liberada e preserva as parcelas que continuam comprometidas.

**421. Liberação vinculada a evento.** Toda liberação está vinculada a evento formal, como cancelamento, redução aprovada, entrega definitiva ou outra hipótese autorizada.

**422. Cancelamento sem baixa física presumida.** O cancelamento do pedido não produz baixa física nem elimina registros de separação, guarda ou custódia ainda existentes.

**423. Cancelamento com unidades separadas.** Unidades já separadas são identificadas e têm seu destino físico definido antes de eventual retorno à disponibilidade.

**424. Cancelamento com guarda externa.** O cancelamento de item sob guarda temporária exige análise e retorno físico confirmado pelo responsável pelo estoque antes de eventual liberação.

**425. Encerramento integral da reserva.** A reserva somente é considerada integralmente encerrada quando todas as suas parcelas tiverem destino formalmente resolvido.

### 8.7.5 Conflitos e consistência

**426. Conflito entre reservas.** A identificação de reservas incompatíveis para a mesma quantidade física impede novas operações sobre as unidades afetadas até resolução do conflito.

**427. Concorrência na ampliação de reservas.** Solicitações simultâneas não podem comprometer a mesma quantidade disponível além do saldo elegível.

**428. Revalidação antes da efetivação.** Alterações de reserva são novamente validadas imediatamente antes de sua efetivação, considerando o estado atualizado do estoque.

**429. Falha com resultado desconhecido.** Falha técnica cujo resultado não possa ser confirmado não provoca nova reserva ou liberação automática; exige reconciliação com a operação original.

### 8.7.6 Auditoria e responsabilização

**430. Justificativa para intervenção manual.** Alterações manuais em reservas registram motivo, responsável, data/hora, valores anteriores e posteriores e pedido relacionado.

**431. Histórico de encerramento.** O encerramento preserva a quantidade originalmente comprometida, as parcelas atendidas, liberadas, canceladas ou ainda pendentes e seus eventos de origem.

### 8.8 Pendências preservadas após a aprovação

Permanecem pendentes:
1. modelo definitivo de identidade, estados e transições do ciclo de vida da reserva;
2. critérios e efeitos operacionais de ampliação, redução, alteração de produto/variação e reprogramação;
3. tratamento de indisponibilidade, divergência física e unidades reservadas não localizadas;
4. política de prioridade e revalidação de reservas após reposição;
5. hipóteses, procedimentos e alçadas para liberação parcial ou integral;
6. critérios de inspeção, retorno e reentrada na disponibilidade de unidades separadas ou sob guarda externa;
7. mecanismos técnicos de concorrência, atomicidade, idempotência e reconciliação;
8. matriz definitiva de perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011.

As decisões 402–431 complementam as decisões 342–401 e preservam as regras anteriores: reserva sem expiração automática, independência entre reserva física e obrigação financeira, ausência de liberação automática por pagamento, separação sem baixa, entrega/baixa ordinária em evento único, entrega parcial, retorno físico confirmado para guarda externa e vedação de baixa patrimonial presumida por cancelamento ou inadimplência.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra as pendências bloqueadoras, não substitui a revisão integral e aprovação dos documentos de origem e não autoriza implementação.


## 8.9 Guarda temporária, cadeia de custódia e controle de responsabilidade — decisões 432 a 461

### 8.9.1 Constituição da guarda temporária

**432. Registro próprio de guarda.** Cada guarda temporária possui identificador próprio, vinculado ao Tenant e aos produtos envolvidos.

**433. Identificação individualizada dos itens.** O registro identifica produto, variação, lote quando aplicável, quantidade, unidade de medida e localização de origem.

**434. Identificação do custodiante.** Cada guarda identifica a pessoa ou função responsável pela custódia física, sem presumir que essa pessoa tenha autorização para movimentar ou baixar estoque.

**435. Identificação do destinatário e beneficiário.** São distinguidos quem recebe fisicamente a guarda, quem é beneficiário do uso e a qual associado ou pedido o item está relacionado.

**436. Finalidade da guarda.** Toda guarda temporária possui finalidade declarada, como utilização durante encontro escoteiro, atividade de seção ou outra finalidade formalmente admitida.

**437. Autorização anterior à transferência.** A guarda somente é efetivada após autorização do responsável pelo estoque, preservando o registro da solicitação e da decisão.

### 8.9.2 Transferência e cadeia de custódia

**438. Transferência física identificada.** A saída para guarda temporária é registrada como movimentação própria, com origem, destino, quantidade, responsável e momento.

**439. Confirmação de recebimento pelo custodiante.** O custodiante confirma o recebimento físico da quantidade transferida, sem que essa confirmação represente entrega definitiva ou baixa patrimonial.

**440. Divergência no recebimento.** Diferenças entre quantidade autorizada e recebida são registradas como ocorrência, sem ajuste automático.

**441. Mudança de custodiante.** Toda transferência de responsabilidade entre custodiantes é registrada como evento próprio, com confirmação de entrega e recebimento.

**442. Proibição de custódia sem identificação.** O sistema não permite concluir transferência para guarda temporária sem identificação do custodiante e do destino físico.

### 8.9.3 Uso durante a guarda

**443. Uso condicionado à autorização.** A autorização de guarda indica expressamente se o item pode ser utilizado e quais condições de uso foram estabelecidas.

**444. Guarda não é entrega definitiva.** A guarda temporária não produz baixa física ordinária nem encerra a obrigação financeira.

**445. Consumo ou dano durante a guarda.** Consumo, dano, extravio ou outra ocorrência durante a guarda gera registro próprio, sem presumir automaticamente perda ou baixa patrimonial.

**446. Quantidade sob guarda parcialmente utilizada.** A quantidade utilizada e a quantidade ainda sob custódia são individualizadas, preservando o histórico do total originalmente transferido.

**447. Proibição de nova destinação.** Unidades sob guarda temporária permanecem vinculadas à destinação original e não podem ser reservadas para outro pedido enquanto não houver retorno ou evento formal de encerramento.

### 8.9.4 Acompanhamento da guarda

**448. Situação da guarda independente do pedido.** O estado da guarda é controlado separadamente do estado comercial do pedido e da obrigação financeira.

**449. Guarda sem prazo presumido.** Não há expiração automática da guarda enquanto não existir política institucional aprovada.

**450. Consulta de itens sob custódia externa.** É permitida consulta consolidada dos produtos, quantidades, localizações e custodiantes externos por Tenant.

**451. Alteração de localização externa.** A mudança do local físico de guarda é registrada, preservando a localização anterior e a nova.

**452. Verificação de existência física.** Podem ser solicitadas formalmente confirmação da existência e condição dos itens sob guarda, com resposta registrada pelo custodiante.

### 8.9.5 Retorno e encerramento da guarda

**453. Solicitação de retorno restrita ao responsável pelo estoque.** Somente o responsável pelo estoque solicita formalmente a devolução de itens sob guarda temporária.

**454. Confirmação física do retorno.** O encerramento da guarda depende da confirmação física do retorno pelo responsável pelo estoque, com identificação da quantidade recebida e localização de destino.

**455. Retorno parcial.** É permitido retorno parcial, mantendo abertas as parcelas que ainda permanecem sob custódia externa.

**456. Divergência no retorno.** Quantidade ausente, danificada ou divergente é registrada separadamente, sem encerramento integral automático da guarda.

**457. Avaliação da condição física.** Os itens retornados são avaliados antes de voltarem à disponibilidade, permanecendo bloqueados ou em avaliação quando necessário.

### 8.9.6 Auditoria e responsabilização

**458. Histórico completo da custódia.** São preservadas todas as transferências, confirmações, mudanças de custodiante, solicitações de retorno e avaliações físicas.

**459. Responsabilidade por ocorrência.** Cada ocorrência durante a guarda identifica quem registrou, quem era o custodiante, quando ocorreu e quais quantidades foram afetadas.

**460. Guarda encerrada sem retorno físico.** Uma guarda não é considerada encerrada apenas por cancelamento do pedido, decurso de tempo ou alteração cadastral; a ausência de retorno segue procedimento formal de ocorrência e eventual perda.

**461. Conciliação de custódia.** O sistema permite comparar, a qualquer momento, a quantidade originalmente transferida, a quantidade confirmada pelo custodiante, a quantidade retornada, a quantidade utilizada e a quantidade ainda sob guarda, sem duplicidade ou baixa presumida.

### 8.10 Pendências preservadas após a aprovação

Permanecem pendentes:
1. modelo definitivo de estados e transições da guarda temporária e da cadeia de custódia;
2. catálogo de finalidades admitidas e condições específicas de uso;
3. definição institucional de pessoas/funções elegíveis como custodiantes e de como sua identidade será validada;
4. regras para consumo, uso, dano, extravio e demais ocorrências durante a guarda, inclusive efeitos físicos, comerciais e financeiros;
5. procedimentos de confirmação, verificação periódica, retorno parcial, divergência e encerramento;
6. critérios de avaliação física e reentrada de itens na disponibilidade;
7. alçadas, perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011;
8. mecanismos técnicos de integridade, concorrência, confirmação, idempotência, auditoria e reconciliação.

As decisões 432–461 complementam as decisões anteriores sobre localizações, estoque em trânsito, reserva física, custódia externa, cancelamento sob guarda temporária, retorno confirmado pelo responsável pelo estoque, dupla custódia na efetivação de perda e distinção entre entrega definitiva e transferência de custódia. Não autorizam baixa automática, encerramento por decurso de prazo ou reutilização das unidades sem resolução formal de sua custódia.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.11 Ocorrências durante a guarda temporária, danos, extravios e conclusão da responsabilidade — decisões 462 a 491

### 8.11.1 Registro de ocorrências durante a guarda

**462. Ocorrência vinculada à guarda.** Toda ocorrência envolvendo produto sob guarda temporária possui registro próprio vinculado à guarda e aos itens afetados.

**463. Identificação da natureza da ocorrência.** A ocorrência é classificada conforme sua natureza: dano, avaria, consumo, extravio, ausência de retorno, divergência de quantidade, uso não autorizado ou outra categoria formalmente admitida.

**464. Identificação quantitativa.** São identificadas a quantidade total sob custódia, a quantidade afetada e a quantidade cuja condição permanece confirmada.

**465. Registro temporal.** São registrados quando a ocorrência foi percebida, quando foi comunicada e, se conhecida, quando efetivamente aconteceu, sem confundir essas datas.

**466. Comunicação pelo custodiante.** O custodiante pode comunicar ocorrência, sem que essa comunicação lhe conceda autorização para alterar saldo ou efetivar baixa.

**467. Registro por terceiros.** O responsável pelo estoque ou outro agente autorizado pode registrar ocorrência identificada por terceiros, preservando a origem da informação.

### 8.11.2 Avaliação e preservação das evidências

**468. Separação entre fato e hipótese.** O registro distingue fatos confirmados, informações declaradas, hipóteses e pontos ainda não esclarecidos.

**469. Evidências associadas.** Podem ser anexados documentos, fotografias, declarações e outros elementos relacionados à ocorrência, preservando autoria e data de inclusão.

**470. Preservação do histórico.** A atualização ou complementação da ocorrência não apaga a informação originalmente registrada.

**471. Avaliação da condição física.** Produtos danificados ou com condição desconhecida permanecem bloqueados até avaliação formal.

**472. Quantidade não afetada.** É possível preservar a utilização de unidades cuja existência e condição física estejam confirmadas, desde que possam ser individualizadas e separadas das unidades afetadas.

### 8.11.3 Extravio e ausência de retorno

**473. Ausência de confirmação não é perda efetivada.** A falta de resposta do custodiante ou de confirmação física não é automaticamente reconhecida como perda patrimonial.

**474. Divergência de quantidade sob custódia.** São registradas separadamente a quantidade transferida, confirmada pelo custodiante, localizada e efetivamente retornada.

**475. Solicitação de esclarecimento.** Pode ser solicitada formalmente informação ao custodiante, com registro do responsável, conteúdo, data e resposta recebida.

**476. Reiteração sem encerramento automático.** Novas solicitações de esclarecimento ou retorno não encerram a ocorrência nem produzem baixa por si mesmas.

**477. Ausência persistente de localização.** A situação é encaminhada para análise formal de ocorrência, preservando a quantidade não localizada e seu vínculo com a guarda original.

### 8.11.4 Uso, consumo e danos

**478. Uso autorizado registrado.** A utilização autorizada durante a guarda é registrada por quantidade, finalidade, responsável e vínculo com a autorização correspondente.

**479. Uso não autorizado.** A utilização fora das condições autorizadas gera ocorrência própria, sem presumir automaticamente responsabilidade ou perda patrimonial.

**480. Consumo efetivo diferenciado de extravio.** Consumo comprovado e autorizado é distinguido de quantidade não localizada ou sem comprovação de utilização.

**481. Dano reparável.** Produtos danificados, mas potencialmente recuperáveis, permanecem em avaliação até decisão sobre sua condição e destinação.

**482. Dano sem recuperação.** Produtos considerados irrecuperáveis são encaminhados ao procedimento formal de perda, sem efetivar baixa apenas pela classificação inicial da ocorrência.

### 8.11.5 Encaminhamento e decisão

**483. Ocorrência não equivale a decisão patrimonial.** O registro ou encerramento da análise de uma ocorrência não produz automaticamente baixa, ajuste de saldo ou encerramento de obrigação financeira.

**484. Encaminhamento fundamentado.** Cada ocorrência possui conclusão de análise com fatos apurados, evidências, quantidades afetadas, justificativa e encaminhamento proposto.

**485. Separação entre análise e autorização.** São distinguidos quem registra e analisa a ocorrência e quem possui competência para autorizar eventual ajuste ou baixa patrimonial.

**486. Perda submetida à dupla custódia.** A efetivação formal da perda exige responsável pelo estoque e um diretor, respeitadas as alçadas definitivas ainda dependentes da MAT-036.

**487. Efeitos da perda efetivada.** Somente a perda formalmente efetivada e autorizada produz baixa patrimonial, encerramento da obrigação vinculada e reconhecimento do custo; se já houve pagamento, deve ocorrer restituição ao pagador.

### 8.11.6 Encerramento e conciliação

**488. Ocorrência com efeitos pendentes.** A ocorrência não é encerrada definitivamente enquanto houver quantidade, custódia, retorno ou efeito patrimonial ainda sem resolução formal.

**489. Encerramento sem perda.** É permitido encerrar ocorrência quando a quantidade for localizada, retornada, recuperada ou tiver outra destinação formalmente resolvida, preservando os eventos correspondentes.

**490. Histórico de responsabilização.** São preservadas as pessoas e funções envolvidas, comunicações, decisões, autorizações, evidências e efeitos produzidos, sem presumir culpa a partir da condição de custodiante.

**491. Conciliação final da guarda.** O encerramento da guarda permite demonstrar a conciliação entre quantidade transferida, recebida pelo custodiante, utilizada, danificada, não localizada, retornada e ainda pendente, sem duplicidade e sem baixa presumida.

### 8.12 Pendências preservadas após a aprovação

Permanecem pendentes:
1. taxonomia definitiva de ocorrências e critérios de classificação;
2. requisitos técnicos de evidências, anexos, integridade, autoria, retenção e acesso;
3. procedimentos e prazos institucionais para comunicação, esclarecimento e retorno, sem expiração automática presumida;
4. critérios para distinguir consumo autorizado, dano, extravio e perda, com efeitos físicos, comerciais e financeiros;
5. critérios de avaliação, recuperação, bloqueio e destinação de produtos danificados;
6. fluxo formal de análise, autorização, dupla custódia, efetivação e conciliação da perda;
7. alçadas, perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011;
8. mecanismos técnicos de integridade, concorrência, idempotência, auditoria e reconciliação.

As decisões 462–491 complementam as decisões anteriores sobre guarda temporária, cadeia de custódia, retorno físico confirmado, ocorrência pós-encerramento, gravidade e acompanhamento, dupla custódia na perda e separação entre efeitos físicos, comerciais e financeiros. Não presumem culpa, perda, baixa ou encerramento financeiro pela mera abertura de ocorrência, falta de resposta ou ausência de localização.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.13 Investigação, recuperação e regularização de ocorrências patrimoniais e de custódia — decisões 492 a 521

### 8.13.1 Abertura e condução da investigação

**492. Processo de investigação próprio.** Ocorrências que exijam apuração possuem processo de investigação próprio, vinculado ao registro original.

**493. Preservação da ocorrência original.** A abertura da investigação não substitui, reclassifica silenciosamente ou elimina a ocorrência que lhe deu origem.

**494. Escopo da investigação.** O processo identifica produtos, quantidades, localizações, custodiantes, operações e períodos abrangidos.

**495. Responsável pela condução.** Cada investigação possui responsável formalmente designado, sem presumir competência a partir de sua função operacional.

**496. Objetivo e questões pendentes.** São registrados os fatos a esclarecer, as evidências faltantes e as perguntas ainda sem resposta.

**497. Investigação com múltiplas ocorrências.** É permitido vincular ocorrências relacionadas a uma mesma investigação, preservando a identidade e o histórico individual de cada uma.

### 8.13.2 Coleta e análise de informações

**498. Solicitações formais de informação.** Cada solicitação de informação registra destinatário, conteúdo, responsável, data e resposta.

**499. Respostas parciais.** Respostas incompletas são registradas como parciais, mantendo explícitos os pontos ainda não esclarecidos.

**500. Evidências contraditórias.** Divergências entre evidências e declarações são registradas sem escolher automaticamente uma versão como verdadeira.

**501. Origem e confiabilidade da informação.** A origem de cada informação é identificada, distinguindo documento original, declaração, relato indireto e constatação física.

**502. Complementação de evidências.** Novas evidências podem ser anexadas durante a investigação, preservando versões e datas anteriores.

**503. Ausência de evidências suficientes.** A insuficiência de evidências é uma conclusão possível, sem obrigar o sistema a presumir perda, recuperação ou responsabilidade.

### 8.13.3 Providências de contenção e recuperação

**504. Medida preventiva sem baixa.** São permitidas medidas temporárias de proteção ou contenção sem alterar automaticamente o saldo patrimonial.

**505. Localização de unidades.** Diligências para localização física dos itens são registradas com resultado, responsável e data.

**506. Recuperação parcial.** A localização ou recuperação de apenas parte das unidades é registrada por quantidade, preservando o restante pendente.

**507. Recuperação em outra localização.** Produtos encontrados em local diferente do registrado têm sua localização confirmada por movimentação própria, sem correção retroativa do histórico.

**508. Recuperação com condição física alterada.** Itens recuperados com avaria ou condição diferente da original permanecem bloqueados até avaliação.

**509. Retorno ao custodiante original ou a novo destino.** A recuperação identifica o destino físico definido e o responsável pelo recebimento, sem presumir retorno à localização original.

### 8.13.4 Conclusões e encaminhamentos

**510. Relatório de investigação.** A conclusão da investigação produz relatório vinculado à ocorrência, com escopo, fatos, evidências, quantidades e limitações.

**511. Conclusões individualizadas.** Cada item e quantidade afetados têm conclusão própria quando os resultados da investigação forem diferentes.

**512. Classificação do resultado.** São admitidos resultados como localizado, recuperado, danificado, consumido comprovadamente, não localizado, inconclusivo ou encaminhado para procedimento de perda.

**513. Separação entre conclusão e decisão patrimonial.** A conclusão da investigação não efetiva, por si só, baixa, ajuste de estoque ou encerramento financeiro.

**514. Encaminhamento para procedimento de perda.** Somente quantidades não recuperadas e devidamente analisadas são encaminhadas ao procedimento formal de perda, sem antecipar sua autorização.

**515. Encaminhamento para regularização física.** Divergências de localização, condição ou quantidade são encaminhadas ao procedimento físico correspondente, com vínculo à investigação.

### 8.13.5 Regularização e encerramento

**516. Efetivação vinculada à conclusão.** Qualquer regularização decorrente da investigação identifica a conclusão e a autorização que a fundamentaram.

**517. Regularização parcial.** É permitido efetivar providências para parte das quantidades enquanto outras permanecem em investigação, sem encerrar indevidamente o processo integral.

**518. Investigação inconclusiva.** É permitido encerramento administrativo como inconclusivo, quando fundamentado, sem converter automaticamente a quantidade não localizada em perda efetivada.

**519. Reabertura por novas evidências.** Investigação encerrada pode ser reaberta quando surgirem evidências relevantes, preservando o encerramento e os efeitos anteriores.

**520. Histórico de providências e decisões.** É mantida sequência cronológica de diligências, evidências, conclusões, autorizações, recusas e regularizações.

**521. Conciliação final da investigação.** O encerramento demonstra, por produto e quantidade, o que foi localizado, recuperado, regularizado, encaminhado à perda, permanece pendente ou foi encerrado sem conclusão material, preservando vínculos e efeitos.

### 8.14 Pendências preservadas após a aprovação

Permanecem pendentes:
1. critérios institucionais para determinar quais ocorrências exigem investigação formal e quais podem ser resolvidas em procedimento simplificado;
2. catálogo de responsáveis elegíveis, forma de designação, impedimentos e substituições, subordinados à MAT-036;
3. prazos, canais, destinatários e regras de comunicação e coleta de informações;
4. critérios de admissibilidade, integridade, origem, confiabilidade, retenção e acesso às evidências;
5. procedimentos para diligências, recuperação parcial, transferência e confirmação de localização;
6. critérios de conclusão, classificação, reabertura e encerramento administrativo inconclusivo;
7. alçadas, perfis, permissões e segregação dependentes da MAT-036 e das pendências PEN-009, PEN-010 e PEN-011;
8. mecanismos técnicos de integridade, concorrência, idempotência, auditoria e reconciliação.

As decisões 492–521 complementam as decisões 282–311 sobre triagem, gravidade, prioridade e acompanhamento de ocorrências, e as decisões 462–491 sobre análise, evidências, perda e conciliação. Investigação não presume culpa, perda ou baixa; conclusão não substitui autorização; regularização não apaga eventos anteriores.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.15 Prevenção de recorrências, controles preventivos e melhoria institucional — decisões 522 a 551

### 8.15.1 Aprendizado institucional

**522. Registro de causa identificada.** A conclusão de uma investigação permite registrar causas identificadas, distinguindo causa confirmada, causa provável e causa não determinada.

**523. Separação entre causa e responsabilidade individual.** A identificação de uma causa não implica automaticamente atribuição de culpa ou responsabilidade individual.

**524. Causas múltiplas.** É permitido registrar mais de uma causa para uma ocorrência, preservando a relação de cada uma com os fatos e evidências correspondentes.

**525. Fatores contribuintes.** São distinguidos causa principal, fatores contribuintes e condições que facilitaram a ocorrência.

**526. Classificação institucional de causas.** Pode ser adotado catálogo institucional de categorias de causa, administrável institucionalmente, sem impor categorias definitivas antes da validação.

**527. Histórico de causas.** Alterações de classificação e suas justificativas são preservadas, sem reescrever a conclusão original da investigação.

### 8.15.2 Medidas preventivas e corretivas

**528. Plano de ação preventivo.** É permitido criar plano de ação vinculado à ocorrência ou investigação, com medidas, responsáveis, prazos e resultados esperados.

**529. Ação corretiva distinta de medida preventiva.** São distinguidas ações destinadas a corrigir uma condição existente e ações destinadas a evitar recorrência futura.

**530. Medidas sem alteração patrimonial.** Ações preventivas não alteram saldo, reserva, localização ou condição financeira sem evento próprio e autorização correspondente.

**531. Responsável por cada ação.** São identificados o responsável pela execução e o responsável pelo acompanhamento, sem presumir que sejam a mesma pessoa.

**532. Prazos e justificativas.** São registrados prazo previsto, alterações de prazo, justificativas e data efetiva de conclusão de cada ação.

**533. Ação não executada.** Ações não executadas, impedimentos e justificativas são registrados, sem marcar o plano como concluído.

### 8.15.3 Acompanhamento e verificação de eficácia

**534. Evidência de execução.** O resultado e a evidência adequada são registrados para considerar uma ação concluída.

**535. Verificação de eficácia.** A conclusão de uma ação não significa automaticamente que a medida foi eficaz; sua eficácia deve ser avaliada separadamente.

**536. Resultado ineficaz.** É permitido classificar uma medida como ineficaz, parcialmente eficaz ou eficaz, com fundamentação.

**537. Reabertura do plano de ação.** É permitido reabrir plano de ação quando novas evidências demonstrarem que a recorrência não foi evitada ou que a medida foi insuficiente.

**538. Risco residual.** São registrados os riscos que permanecem após as medidas, sem considerá-los eliminados apenas porque o plano foi encerrado.

**539. Aceitação formal de risco.** Eventual aceitação de risco residual depende de decisão formal de autoridade competente, com justificativa, abrangência e prazo de revisão.

### 8.15.4 Controles preventivos do estoque

**540. Verificações preventivas de custódia.** É permitido programar verificações de produtos sob guarda externa, sem criar expiração automática da guarda.

**541. Alertas de divergência.** São permitidos alertas quando informações de custódia, localização ou quantidade divergirem dos registros esperados, sem ajuste automático de saldo.

**542. Verificação antes da reutilização.** Unidades recuperadas ou retornadas de guarda são avaliadas antes de nova reserva ou disponibilização.

**543. Prevenção de compromissos incompatíveis.** Os controles de disponibilidade consideram simultaneamente reservas, bloqueios, separações e custódias, evitando destinação duplicada.

**544. Revisão de procedimentos.** Ocorrências relevantes podem resultar em proposta de revisão de procedimento, sem alterar automaticamente documentos oficiais.

**545. Teste de controles preventivos.** É permitido registrar verificações da eficácia dos controles, com escopo, responsável, resultado e evidências.

### 8.15.5 Gestão de recorrência e indicadores

**546. Identificação de recorrência.** É permitido relacionar ocorrências com causas ou padrões semelhantes, sem fundir registros independentes.

**547. Indicadores de recorrência.** São permitidos indicadores por tipo de ocorrência, produto, localização, processo e período, respeitando escopo e acesso autorizado.

**548. Indicadores sem julgamento automático.** Indicadores não produzem automaticamente classificação de desempenho, responsabilização ou sanção de pessoas.

**549. Tendências e concentração de ocorrências.** É permitido identificar concentração de ocorrências por localização, processo ou categoria, sem presumir causa apenas pela correlação.

**550. Revisão periódica institucional.** Deve ser prevista revisão periódica dos planos de ação, riscos residuais e padrões de recorrência, com periodicidade a definir.

**551. Registro de melhoria institucional.** Melhorias aprovadas são registradas com origem, justificativa, autoridade decisória, documentos afetados e situação de implementação.

### 8.16 Pendências preservadas após a aprovação

Permanecem pendentes:
1. taxonomia institucional de causas, fatores contribuintes e critérios de classificação;
2. critérios para determinar quando uma ocorrência exige plano de ação corretivo ou preventivo;
3. catálogo de responsáveis elegíveis, autoridades de aprovação, impedimentos e segregação, subordinados à MAT-036;
4. critérios, evidências e metodologia para verificar eficácia das ações;
5. critérios de avaliação, aceitação, prazo de revisão e acompanhamento de riscos residuais;
6. periodicidade e escopo das verificações preventivas, sem criar expiração automática da guarda;
7. definição, cálculo, acesso, retenção e interpretação dos indicadores de recorrência;
8. procedimento de revisão e aprovação de documentos oficiais e mecanismos técnicos de auditoria e rastreabilidade.

As decisões 522–551 complementam as decisões 282–311 sobre triagem, gravidade, prioridade e acompanhamento de ocorrências, e 492–521 sobre investigação, conclusões e regularização. A identificação de causa não presume culpa; plano de ação não altera automaticamente patrimônio; indicador não constitui avaliação individual; melhoria institucional depende de aprovação própria.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.17 Gestão operacional contínua, monitoramento, alertas e tratamento de exceções — decisões 552 a 581

### 8.17.1 Monitoramento operacional

**552. Painel de pendências operacionais.** É disponibilizada visão consolidada de pendências de estoque, reservas, recebimentos, transferências, entregas, devoluções, inventários e custódias.

**553. Separação por natureza.** Pendências físicas, comerciais, financeiras, cadastrais e de autorização são identificadas separadamente.

**554. Visibilidade conforme escopo.** Cada usuário visualiza apenas informações compatíveis com seu contexto e suas permissões formalmente autorizadas.

**555. Atualização do estado das pendências.** O painel reflete os eventos efetivamente registrados, sem criar ou encerrar operações por simples visualização.

**556. Identificação da origem.** Cada pendência permite identificar a operação, evento ou ocorrência que a originou.

**557. Histórico de acompanhamento.** Consultas, encaminhamentos e atualizações relevantes de acompanhamento são preservados, sem confundi-los com os eventos patrimoniais originais.

### 8.17.2 Alertas e notificações

**558. Alertas por condição objetiva.** Alertas são gerados a partir de condições previamente definidas e verificáveis.

**559. Destinatários autorizados.** Cada tipo de alerta possui destinatários definidos conforme responsabilidade e escopo autorizado.

**560. Registro de envio.** São registrados geração, destinatário, canal, data e resultado do envio da notificação.

**561. Falha de entrega da notificação.** Falha no envio é registrada e acompanhada, sem alterar automaticamente o estado da operação que originou o alerta.

**562. Reenvio controlado.** É permitido reenviar notificações, preservando o histórico das tentativas e evitando duplicidade de operações.

**563. Reconhecimento de alerta.** São distinguidos alerta gerado, enviado, recebido quando tecnicamente confirmado e reconhecido pelo destinatário.

### 8.17.3 Priorização e tratamento de pendências

**564. Critérios de prioridade.** Pendências são classificadas por critérios objetivos de impacto, urgência e risco, a serem formalmente definidos.

**565. Pendências críticas.** São destacadas situações que possam comprometer integridade do saldo, custódia, rastreabilidade ou conciliação.

**566. Responsável pelo acompanhamento.** É permitido designar responsável para acompanhar cada pendência, sem conceder automaticamente autorização para efetivar operações.

**567. Encaminhamento entre responsáveis.** Encaminhamentos registram origem, destino, justificativa e momento da transferência de acompanhamento.

**568. Pendência sem responsável.** Pendências ainda sem responsável designado são identificadas, sem atribuir responsabilidade por inferência.

**569. Pendência sem resolução.** Pendências sem resolução formal permanecem visíveis, mesmo quando antigas ou reiteradamente notificadas.

### 8.17.4 Exceções e indisponibilidade operacional

**570. Registro de indisponibilidade.** Indisponibilidades que impeçam consulta ou execução de operações essenciais do estoque são registradas.

**571. Separação entre falha técnica e evento de negócio.** Falhas técnicas não são interpretadas como confirmação, cancelamento ou efetivação de operação patrimonial.

**572. Operação com resultado desconhecido.** Operações cujo resultado não possa ser confirmado permanecem identificadas como resultado desconhecido até reconciliação.

**573. Retomada após indisponibilidade.** A retomada verifica operações pendentes e resultados incertos antes de permitir novas efetivações incompatíveis.

**574. Procedimento excepcional.** Eventual procedimento operacional excepcional possui escopo, responsáveis, autorização, registro e posterior conciliação formal.

**575. Proibição de regularização informal.** Anotações externas ou comunicações informais não alteram saldo ou histórico sem posterior registro pelo procedimento autorizado.

### 8.17.5 Encerramento e governança das pendências

**576. Critérios de encerramento.** Cada categoria de pendência possui critérios explícitos de encerramento, vinculados à resolução efetiva de sua causa.

**577. Encerramento parcial.** É permitido resolver parte de uma pendência quando itens ou quantidades forem individualizáveis, preservando o restante em aberto.

**578. Reabertura por inconsistência.** É permitido reabrir acompanhamento quando surgir evidência de que a resolução registrada foi incompleta ou inconsistente.

**579. Indicadores de pendências.** São permitidos indicadores de volume, idade, prioridade, recorrência e tempo de resolução, sem transformar esses indicadores em avaliação automática de pessoas.

**580. Revisão de pendências críticas.** É prevista revisão periódica das pendências críticas por responsáveis institucionalmente autorizados, com registro das conclusões.

**581. Conciliação do monitoramento.** O sistema permite demonstrar que as pendências acompanhadas correspondem aos eventos e estados reais registrados, sem criar saldo, baixa ou encerramento por inferência.

### 8.18 Pendências preservadas após a aprovação

Permanecem pendentes:
1. taxonomia e critérios objetivos de classificação de pendências, impacto, urgência e criticidade;
2. definição de painéis, filtros, agrupamentos, frequência de atualização e regras de consulta;
3. destinatários, canais, preferências, confirmação de entrega, reconhecimento e políticas de reenvio;
4. catálogo de responsáveis elegíveis, regras de designação, encaminhamento, substituição e segregação, subordinados à MAT-036;
5. critérios de indisponibilidade, operação excepcional, resultado desconhecido, retomada e reconciliação;
6. critérios específicos de encerramento parcial, reabertura e revisão de pendências;
7. definição, cálculo, acesso, retenção e interpretação dos indicadores;
8. mecanismos técnicos de monitoramento, idempotência, auditoria, integridade e conciliação.

As decisões 552–581 complementam as decisões 282–311 sobre acompanhamento de ocorrências, 522–551 sobre prevenção e melhoria institucional, e 112–206 sobre integridade, correções, tentativas e reconciliação. Alertas e painéis não são eventos patrimoniais; falhas técnicas não confirmam operações; notificações não entregues não encerram pendências.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.19 Integridade dos dados, segurança operacional e proteção dos registros — decisões 582 a 611

### 8.19.1 Integridade dos registros

**582. Identidade persistente dos registros.** Cada registro operacional relevante possui identificador próprio, persistente e não reutilizável dentro do Tenant.

**583. Integridade dos vínculos.** Vínculos entre produtos, variações, lotes, localizações, eventos, operações e documentos são validados antes da efetivação.

**584. Referências inexistentes.** É impedida a efetivação de operação que dependa de registro obrigatório inexistente ou inválido.

**585. Preservação de origem.** A origem de cada registro é preservada, distinguindo criação manual, geração por operação, importação e integração externa.

**586. Integridade temporal.** São registrados data e hora dos eventos relevantes, distinguindo momento de ocorrência, registro, confirmação e efetivação.

**587. Histórico cadastral.** Alterações relevantes em cadastros que afetem a interpretação de movimentações e saldos históricos são preservadas.

### 8.19.2 Proteção contra alterações indevidas

**588. Imutabilidade dos eventos confirmados.** É impedida edição ou exclusão direta de eventos patrimoniais confirmados; correções ocorrem por operações próprias e vinculadas.

**589. Separação de rascunho e efetivação.** Registros em elaboração são distinguidos de eventos efetivamente confirmados, sem antecipar efeitos patrimoniais.

**590. Cancelamento antes da efetivação.** É permitido cancelar registros ainda não efetivados, preservando autoria, data, justificativa e histórico.

**591. Correção após efetivação.** Correções de eventos confirmados dependem de procedimento formal, análise de efeitos e autorização correspondente.

**592. Proteção contra exclusão em cascata.** A exclusão de cadastro ou registro auxiliar não pode apagar eventos, documentos ou históricos patrimoniais relacionados.

**593. Retenção de registros.** Deve ser estabelecida política de retenção e preservação de registros históricos, documentos e evidências, a ser definida institucionalmente.

### 8.19.3 Segurança de acesso e execução

**594. Validação de contexto no servidor.** Operações patrimoniais validam no servidor identidade, Tenant e contexto operacional efetivo, sem confiar apenas na interface.

**595. Autorização por operação.** Cada operação verifica autorização correspondente à ação e ao escopo, sem inferir permissão pela simples visualização de uma tela.

**596. Revalidação na efetivação.** Identidade, contexto, vínculo, autorização e condições do registro são revalidados no momento da efetivação.

**597. Alteração de contexto.** Mudança de Tenant ou contexto durante uma operação impede preservar autorização anterior sem nova validação.

**598. Acesso negado rastreável.** Recusas relevantes de acesso e efetivação são registradas, preservando motivo, operação, contexto e momento.

**599. Proteção contra acesso cruzado.** Consultas, referências, documentos e operações são validados para não expor registros de outro Tenant sem autorização institucional expressa.

### 8.19.4 Consistência e concorrência

**600. Integridade de operações simultâneas.** Operações concorrentes não podem produzir saldos, reservas ou movimentações incompatíveis.

**601. Validação final de disponibilidade.** A disponibilidade é validada novamente no momento da efetivação, e não apenas na abertura da operação.

**602. Atomicidade de operações relacionadas.** Operações que dependam de múltiplos efeitos relacionados são efetivadas integralmente ou não produzem efeitos parciais indevidos.

**603. Detecção de conflito.** Conflitos entre alterações concorrentes são identificados e encaminhados para tratamento controlado.

**604. Prevenção de duplicidade.** Tentativas repetidas de efetivação são identificadas, sem duplicar movimentações ou efeitos comerciais e financeiros.

**605. Reconciliação após falha.** Falhas com resultado incerto são reconciliadas antes de permitir nova efetivação incompatível.

### 8.19.5 Auditoria e governança da integridade

**606. Registro de ações relevantes.** Operações de criação, consulta sensível, alteração, autorização, recusa, efetivação e correção possuem rastreabilidade compatível com sua natureza.

**607. Separação entre auditoria e estado operacional.** Registros de auditoria não se confundem com o estado atual da operação e não podem ser alterados por rotinas operacionais comuns.

**608. Identificação do agente.** O agente humano ou processo técnico responsável por cada ação relevante é identificado, preservando a origem da execução.

**609. Integridade da trilha de auditoria.** São estabelecidos mecanismos para detectar alteração, remoção ou inconsistência dos registros de auditoria.

**610. Revisão de acessos e ações críticas.** É permitida revisão periódica de acessos, recusas, autorizações e operações críticas por responsáveis formalmente autorizados.

**611. Conciliação de integridade.** O sistema permite verificar coerência entre registros, vínculos, movimentações, saldos, autorizações e trilha de auditoria, sem declarar integridade apenas pela ausência de alertas.

### 8.20 Pendências preservadas após a aprovação

Permanecem pendentes:
1. política de identidade, geração, unicidade, retenção e não reutilização de identificadores por Tenant;
2. regras detalhadas de integridade referencial, origem dos registros, temporalidade e histórico cadastral;
3. política de retenção documental, prazos, descarte autorizado, preservação e requisitos legais aplicáveis;
4. catálogo definitivo de perfis, permissões, escopos, alçadas e segregação, subordinado à MAT-036 e às pendências PEN-009, PEN-010 e PEN-011;
5. mecanismos técnicos de validação de contexto, autorização no servidor e proteção entre Tenants;
6. estratégias técnicas para concorrência, atomicidade, idempotência, prevenção de duplicidade e reconciliação;
7. arquitetura, proteção, retenção, consulta e verificação da integridade da trilha de auditoria;
8. critérios e procedimentos de revisão periódica de acessos e operações críticas.

As decisões 582–611 complementam as decisões 112–206 sobre identidade, integridade, correções e tentativas; 207–236 sobre autorização, contexto e concorrência; 594–599 devem ser lidas em conjunto com DEC-F1-002 e DEC-F1-003. Não definem tecnologia, provedor de autenticação, banco, ORM ou mecanismo criptográfico. As exigências institucionais não significam que controles reais já estejam implementados.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.21 Continuidade operacional, recuperação de dados, contingência e retomada segura — decisões 612 a 641

### 8.21.1 Continuidade operacional

**612. Política de continuidade.** O sistema possui política institucional de continuidade operacional, contemplando indisponibilidade, perda de dados, falhas de infraestrutura e interrupção de serviços essenciais.

**613. Classificação de incidentes de continuidade.** Incidentes são classificados por abrangência, impacto operacional, integridade dos dados e necessidade de recuperação.

**614. Serviços essenciais.** São identificadas as operações do estoque consideradas essenciais e aquelas que podem aguardar a retomada normal do sistema.

**615. Responsáveis pela continuidade.** São definidos responsáveis pela avaliação, comunicação, autorização de contingência e retomada, conforme alçadas institucionais.

**616. Registro do incidente.** Cada incidente de continuidade possui registro próprio, com início, identificação, impacto, responsáveis, providências e encerramento.

**617. Comunicação institucional.** Comunicações relevantes sobre indisponibilidade, limitações operacionais e retomada são registradas, identificando destinatários e horários.

### 8.21.2 Proteção e recuperação de dados

**618. Política de cópias de segurança.** É estabelecida política de cópias de segurança dos dados e documentos essenciais, com abrangência, periodicidade e responsáveis a definir.

**619. Separação das cópias de segurança.** As cópias de segurança são protegidas contra alteração ou exclusão indevida que também comprometa os dados originais.

**620. Identificação das cópias.** Cada cópia é identificada por origem, data, horário, abrangência e resultado da geração.

**621. Verificação de integridade.** A integridade das cópias de segurança é verificada, sem presumir que a geração bem-sucedida garante sua possibilidade de restauração.

**622. Teste de restauração.** São realizados testes controlados de restauração, registrando escopo, resultado, limitações e responsável.

**623. Histórico de restaurações.** É preservado histórico de restaurações, incluindo origem dos dados, período recuperado, autorização e efeitos identificados.

### 8.21.3 Recuperação e reconciliação

**624. Restauração controlada.** Qualquer restauração em ambiente operacional depende de autorização formal, escopo definido e avaliação dos efeitos sobre os registros existentes.

**625. Preservação do estado anterior.** São preservadas evidências e registros do estado anterior à restauração, sempre que tecnicamente possível.

**626. Identificação de lacunas temporais.** São identificados períodos e operações que possam não estar presentes nos dados recuperados.

**627. Reconciliação pós-restauração.** Após restauração, são conciliados saldos, movimentações, reservas, pedidos, pagamentos, entregas, custódias e auditoria.

**628. Dados conflitantes.** Conflitos entre dados recuperados e registros posteriores são analisados formalmente, sem sobrescrita automática.

**629. Recuperação parcial.** É permitida recuperação parcial controlada, identificando dados recuperados, não recuperados e ainda inconclusivos.

### 8.21.4 Operação em contingência

**630. Autorização de contingência.** Operação excepcional fora do fluxo normal depende de autorização formal, com escopo, prazo e responsáveis.

**631. Registro externo provisório.** São permitidos registros provisórios em procedimento de contingência, com identificação inequívoca de seu caráter não integrado ao saldo oficial.

**632. Proibição de saldo paralelo oficial.** Controles provisórios não são considerados saldo oficial nem substituem o registro institucional no sistema.

**633. Numeração e rastreabilidade provisória.** Cada registro de contingência possui identificador próprio, responsável, data, horário e vínculo ao incidente.

**634. Limites da contingência.** São definidos quais operações podem ser realizadas durante contingência e quais devem permanecer suspensas por risco de duplicidade ou inconsistência.

**635. Encerramento da contingência.** O encerramento depende de registro formal, conciliação dos atos provisórios e identificação de pendências remanescentes.

### 8.21.5 Retomada e governança

**636. Verificação prévia à retomada.** Antes da retomada operacional são verificados integridade dos dados, operações pendentes, resultados desconhecidos e condições de segurança.

**637. Retomada por etapas.** É permitida retomada gradual de funcionalidades, conforme validação de cada domínio operacional.

**638. Bloqueio preventivo de operações.** Permanecem bloqueadas operações afetadas por inconsistências até sua análise e regularização formal.

**639. Aprovação da retomada.** A retomada de operações críticas depende de autorização de responsáveis formalmente competentes.

**640. Avaliação posterior ao incidente.** É produzida avaliação posterior com causa, impacto, dados afetados, medidas tomadas, recuperação e melhorias necessárias.

**641. Conciliação final da continuidade.** É demonstrado que o estado operacional retomado corresponde aos registros recuperados, aos eventos ocorridos durante a contingência e às regularizações autorizadas.

### 8.22 Pendências preservadas após a aprovação

Permanecem pendentes:
1. classificação de incidentes, catálogo de serviços essenciais e critérios de impacto e prioridade;
2. responsáveis elegíveis, alçadas, segregação, comunicação e autorização de contingência e retomada, subordinados à MAT-036;
3. política de cópias de segurança, abrangência, periodicidade, retenção, proteção e localização;
4. objetivos de recuperação, incluindo RPO, RTO e critérios de perda de dados tolerável, a serem definidos institucionalmente;
5. mecanismos técnicos de integridade, teste, restauração, recuperação parcial e preservação do estado anterior;
6. regras de conciliação de lacunas temporais, dados conflitantes e operações realizadas após o ponto de recuperação;
7. modalidades, limites, formulários, identificadores e controles dos registros provisórios de contingência;
8. critérios técnicos e institucionais de validação, retomada gradual e encerramento de incidentes.

As decisões 612–641 complementam as decisões 552–581 sobre indisponibilidade, resultados desconhecidos e retomada; 582–611 sobre integridade, proteção e auditoria; e 112–206 sobre correções, tentativas e reconciliação. Cópia de segurança não equivale a restauração validada; registro provisório não é saldo oficial; restauração não autoriza sobrescrita silenciosa; retomada não equivale a homologação do fluxo.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.23 Governança de configurações e políticas operacionais do estoque por Tenant — decisões 642 a 671

### 8.23.1 Princípios de configuração

**642. Configurações próprias por Tenant.** Configurações operacionais do estoque são individualizadas por Tenant, respeitando os limites institucionais.

**643. Separação entre configuração e operação.** Parâmetros de configuração são distinguidos dos eventos operacionais que efetivamente alteram estoque, reservas ou obrigações.

**644. Valores institucionais e valores do Tenant.** São distinguidos parâmetros obrigatórios institucionais daqueles que podem ser definidos pelo Tenant.

**645. Valores padrão.** São permitidos valores padrão institucionais quando aplicáveis, sem impedir configurações específicas autorizadas do Tenant.

**646. Ausência de configuração obrigatória.** São impedidas operações dependentes de configuração obrigatória inexistente, inválida ou não vigente.

**647. Escopo da configuração.** Cada parâmetro identifica expressamente se se aplica ao Tenant inteiro, a uma categoria, a um produto, a uma localização ou a uma operação específica.

### 8.23.2 Ciclo de vida das configurações

**648. Identidade da configuração.** Cada configuração possui identificador persistente e não reutilizável.

**649. Versão da configuração.** São preservadas versões sucessivas de cada configuração, sem sobrescrever silenciosamente valores anteriores.

**650. Vigência inicial.** São registradas a data e hora a partir das quais cada configuração passa a produzir efeitos.

**651. Encerramento de vigência.** O encerramento da vigência é registrado formalmente, preservando versões e períodos anteriores.

**652. Alteração prospectiva.** Alterações de configuração produzem efeitos prospectivos, sem reescrever operações já efetivadas.

**653. Alteração programada.** É permitido programar mudança de configuração para data futura, com validação prévia e registro da autorização.

**654. Configurações incompatíveis.** É impedido que duas configurações simultaneamente vigentes produzam regras contraditórias para o mesmo escopo.

### 8.23.3 Validação e aplicação

**655. Validação antes da ativação.** Consistência, formato, domínio permitido e compatibilidade são validados antes da ativação de uma configuração.

**656. Dependências entre parâmetros.** Dependências entre parâmetros são verificadas para impedir combinações inválidas ou contraditórias.

**657. Alteração com operações em andamento.** O impacto de uma alteração sobre reservas, pedidos, recebimentos, transferências, inventários e demais operações abertas é avaliado.

**658. Preservação das operações existentes.** Alterações de configuração não modificam automaticamente operações já iniciadas, salvo procedimento formal específico.

**659. Aplicação da versão vigente.** A versão da configuração aplicada é identificada em cada operação que dela dependa.

**660. Rejeição de configuração inválida.** É impedida a ativação de configuração que comprometa integridade de saldo, rastreabilidade ou consistência operacional.

**661. Simulação prévia.** É permitida simulação dos efeitos de uma configuração antes de sua ativação, sem produzir eventos patrimoniais ou financeiros.

### 8.23.4 Governança e rastreabilidade

**662. Registro da alteração.** São registrados valor anterior, valor novo, justificativa, responsável, data e hora de cada alteração.

**663. Autorização da mudança.** Mudanças de parâmetros dependem de autorização compatível com sua natureza e impacto, conforme matriz institucional de alçadas.

**664. Segregação de responsabilidades.** Configurações críticas observam regras de segregação definidas institucionalmente, sem presumir perfis ou permissões ainda pendentes.

**665. Histórico consultável.** É permitida consulta ao histórico de configurações, versões, vigências e responsáveis.

**666. Restauração de configuração anterior.** A reativação de versão anterior depende de nova decisão formal, com nova vigência e preservação do histórico intermediário.

**667. Desativação de configuração.** A desativação preserva o histórico e identifica operações que ainda dependam daquela configuração.

### 8.23.5 Monitoramento e integridade institucional

**668. Identificação de configurações divergentes.** São identificados parâmetros incompatíveis com regras institucionais ou com outras configurações vigentes.

**669. Monitoramento de mudanças críticas.** São acompanhadas alterações em parâmetros que afetem saldo, reserva, custo, entrega, inventário e conciliação.

**670. Revisão periódica.** É estabelecida revisão periódica das configurações ativas, com registro das conclusões e providências.

**671. Conciliação das configurações aplicadas.** É possível demonstrar que cada operação utilizou configuração válida para seu Tenant, escopo e momento de efetivação.

### 8.24 Pendências preservadas após a aprovação

Permanecem pendentes:
1. catálogo dos parâmetros configuráveis, valores permitidos, limites institucionais e respectivos escopos;
2. classificação dos parâmetros institucionais obrigatórios e dos parâmetros delegados ao Tenant;
3. regras de precedência entre valores padrão, configurações do Tenant, categoria, produto, localização e operação;
4. identidade, versionamento, vigência, agendamento, sobreposição e encerramento das configurações;
5. critérios de validação, dependências e tratamento de incompatibilidades;
6. regras de impacto sobre operações em andamento e critérios de adoção da configuração aplicável;
7. matriz definitiva de alçadas, perfis, permissões e segregação, subordinada à MAT-036 e às pendências PEN-009, PEN-010 e PEN-011;
8. mecanismos técnicos de simulação, auditoria, monitoramento, consulta histórica e conciliação.

As decisões 642–671 complementam as decisões 582–611 sobre integridade, rastreabilidade e auditoria; 612–641 sobre continuidade e recuperação; e as decisões relativas a Tenant e contexto institucional, especialmente DEC-F1-002 e DEC-F1-003. Configuração não equivale a autorização; ativação de parâmetro não efetiva operação patrimonial; mudança prospectiva não reescreve eventos anteriores. Nenhuma tecnologia ou modelo físico de armazenamento é definido por este bloco.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


## 8.25 Governança do catálogo de produtos, ciclo de vida comercial e integridade cadastral — decisões 672 a 701

### 8.25.1 Identidade e estrutura do produto

**672. Identidade própria do produto.** Cada produto possui identidade persistente e exclusiva dentro do Tenant, sem reutilização após exclusão permitida.

**673. Separação entre produto e variação.** Produto e suas variações são entidades distintas, com identidade própria e vínculo explícito.

**674. Identidade da variação.** Cada variação possui identificador persistente, preservado durante alterações cadastrais que não modifiquem sua identidade material.

**675. Composição da variação.** A composição de cada variação é registrada por atributos definidos para o produto, sem depender apenas de descrição livre.

**676. Integridade dos atributos.** Valores dos atributos respeitam os tipos, formatos e domínios definidos para cada produto.

**677. Variação comercializável.** Cada variação comercializável mantém seu próprio controle de saldo, movimentações e operações.

### 8.25.2 Ciclo de vida cadastral

**678. Estados cadastrais do produto.** São distinguidos produto em elaboração, ativo, inativo, descontinuado e arquivado, com transições próprias a especificar.

**679. Ativação controlada.** A ativação depende de preenchimento dos dados obrigatórios e validação de categoria, unidade, atributos e demais requisitos aplicáveis.

**680. Inativação sem perda histórica.** A inativação impede novas operações incompatíveis, preservando movimentações, saldos e operações preexistentes.

**681. Descontinuação comercial.** A descontinuação impede novas aquisições e comercializações ordinárias, sem apagar estoque remanescente ou compromissos existentes.

**682. Arquivamento.** O arquivamento preserva identidade, histórico e referências, impedindo utilização ordinária do cadastro.

**683. Reativação controlada.** A reativação depende de validação cadastral, compatibilidade com regras vigentes e registro da decisão.

### 8.25.3 Alterações cadastrais e efeitos operacionais

**684. Alteração de descrição.** Alterações de nome e descrição preservam identidade e histórico dos valores anteriores.

**685. Alteração de atributos.** Alterações em atributos de produto ou variação são controladas para não reescrever a interpretação de operações históricas.

**686. Alteração de categoria.** Reclassificação de produto exige validação da hierarquia, elegibilidade da categoria e preservação das referências.

**687. Alteração de unidade.** Mudança de unidade de medida não converte automaticamente saldos ou quantidades históricas.

**688. Alteração de composição.** Mudança que altere materialmente a identidade de uma variação exige nova identidade ou procedimento formal de substituição, sem reaproveitamento indevido do histórico.

**689. Produto substituto.** A indicação de produto substituto é informativa e não transfere automaticamente saldo, reservas, pedidos ou operações.

### 8.25.4 Relação com aquisição e comercialização

**690. Elegibilidade para aquisição.** A possibilidade de aquisição depende do estado cadastral e das condições institucionais e operacionais vigentes.

**691. Elegibilidade para comercialização.** A possibilidade de comercialização depende do estado cadastral, da variação, das condições comerciais e das configurações válidas.

**692. Produto sem comercialização.** Produtos destinados apenas a controle patrimonial ou operacional podem existir sem preço de venda, sem presumir comercialização.

**693. Produto sem aquisição convencional.** Produtos recebidos por doação, inventário de abertura ou outra origem admitida preservam a origem real, sem aquisição fictícia.

**694. Alteração de preço.** Alterações de preço de venda preservam valores anteriores e não alteram retroativamente pedidos, obrigações ou pagamentos já registrados.

**695. Alteração de custo.** Alterações de custo cadastral não reescrevem Custo Médio nem movimentações históricas.

### 8.25.5 Governança e rastreabilidade cadastral

**696. Histórico integral do produto.** É preservado histórico de criação, alterações, ativações, inativações, descontinuações, reativações e arquivamentos.

**697. Responsável pela alteração.** Toda alteração cadastral relevante identifica responsável, data, hora e justificativa.

**698. Validação de referências.** Alterações cadastrais verificam referências em operações, reservas, inventários, documentos e movimentações existentes.

**699. Bloqueio de alteração incompatível.** Alterações que comprometam integridade histórica ou operacional são impedidas até análise e regularização formal.

**700. Revisão cadastral periódica.** É permitida revisão periódica de produtos e variações, identificando inconsistências, duplicidades e cadastros sem utilização.

**701. Conciliação cadastral e patrimonial.** É demonstrada coerência entre cadastro de produtos, variações, categorias, unidades, saldos, movimentações e operações comerciais.

### 8.26 Pendências preservadas após a aprovação — leitura vigente v1.47

Este bloco substitui a leitura de pendências cadastrais registrada na v1.45. O texto anterior é preservado no histórico da versão v1.45 e não representa a situação vigente após a aprovação da ESP-M3-ATR-001 v1.0.

Permanecem pendentes:
1. consolidação dos estados cadastrais, transições e efeitos sobre operações abertas, distinguindo-os dos estados físicos de estoque;
2. saneamento de registros potencialmente duplicados, sem fusão automática;
3. critérios de ativação, inativação, arquivamento e reativação, considerando saldos, reservas, custódias e operações pendentes, na extensão ainda não definida;
4. compatibilização operacional das regras cadastrais com unidades, conversões, lotes, categorias e localizações;
5. regras de elegibilidade de aquisição e comercialização e seus vínculos com configurações do Tenant, na extensão ainda pendente;
6. histórico cadastral, auditoria, revisão e alçadas aplicáveis, subordinados à MAT-036 e às pendências PEN-009, PEN-010 e PEN-011;
7. revisão de sobreposições e lacunas com DOC-015, DOC-021 a DOC-026 e decisões anteriores, sem repetir decisões já estabelecidas.

A obrigatoriedade mínima por família, os domínios identificados, as classificações especializadas e as composições de variações abrangidas pela ESP-M3-ATR-001 v1.0 estão definidos. Não devem ser descritos como pendência cadastral aberta. A integração operacional nos documentos de estoque e o saneamento dos cadastros continuam em aberto.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.** A aprovação deste bloco não encerra pendências bloqueadoras, não substitui revisão e aprovação próprias dos documentos de origem e não autoriza implementação.


### 8.27 Harmonização de atributos por família — situação atualizada v1.47

A situação preliminar registrada neste item na v1.45 foi superada pela aprovação e publicação da **ESP-M3-ATR-001 v1.0**. O texto histórico da v1.45 permanece preservado naquela versão; a leitura vigente é:

- atributos mínimos obrigatórios por família e domínios identificados estão definidos no escopo da ESP;
- classificações especializadas de Distintivo, Especialidade e Insígnia estão definidas conforme a especificação;
- composições identificadoras de variações para as famílias abrangidas estão definidas;
- identidade de Produto e Variação, unicidade e preservação histórica seguem a ESP e as deliberações M3;
- saneamento de duplicidades potenciais continua sendo atividade cadastral separada, sem fusão automática.

Referências: ESP-M3-ATR-001 v1.0; DOC-019; DOC-020; DOC-015; DOC-022; DOC-025.

A pendência de definição cadastral dos atributos e das composições abrangidas está encerrada no escopo da ESP-M3-ATR-001 v1.0. Permanecem pendentes a integração operacional completa nos documentos de estoque, o saneamento cadastral e as matérias independentes de unidades, conversões, lotes, localizações, estados, alçadas e permissões.

Esta harmonização não encerra PEN-010/PEN-011 e não autoriza implementação do M3 ou do fluxo de estoque.

**Implementação do fluxo de estoque: NÃO AUTORIZADA.**


## Registro de consolidação — atributos por família (v1.46)

A matriz técnica aprovada pelo proprietário está consolidada na **ESP-M3-ATR-001 v1.0**. No escopo documental do M3, ficam definidos:

- atributos mínimos obrigatórios por família e domínios identificados no cadastro;
- classificação de Distintivo e Especialidade como famílias gerais, com seus subtipos/níveis;
- classificações e modalidades de Insígnia;
- composição identificadora das variações para Camiseta, Especialidade, Lenço, Cordão e Livro;
- regra geral de unicidade por Produto e Tenant, preservação histórica e ausência de fusão automática;
- saneamento de duplicidades potenciais como atividade cadastral separada.

A definição técnica de atributos/domínios/composição deixa de ser pendência parcial. Permanecem as atividades de saneamento dos registros suspeitos e as pendências operacionais e de integração nos documentos DOC-015, DOC-019, DOC-022 e DOC-025. Esta atualização não encerra PEN-010 ou PEN-011, não declara resolvidas as demais pendências do estoque e não autoriza implementação.


## Registro de harmonização documental — v1.47

A v1.47 incorpora a ESP-M3-ATR-001 v1.0 à leitura vigente de DOC-015, DOC-022 e DOC-025 e à revisão de trabalho MAT-036 v1.4. A identidade e a composição das variações comercializáveis deixam de constar como pendência cadastral não definida; sua integração operacional passa a ser acompanhada nos documentos próprios. As seções 8.26 e 8.27 foram atualizadas para distinguir o histórico da v1.45 da situação vigente. EST-P02 foi ajustada para não indicar como pendente a composição já definida na ESP.

Permanecem abertas as matérias operacionais e de governança registradas em EST-P01 a EST-P14, conforme seu status individual, além das pendências de autorização PEN-009, PEN-010 e PEN-011. Esta versão não declara o fluxo de estoque liberado, não encerra pendências não resolvidas e não autoriza implementação. A v1.46 e versões anteriores permanecem preservadas.
