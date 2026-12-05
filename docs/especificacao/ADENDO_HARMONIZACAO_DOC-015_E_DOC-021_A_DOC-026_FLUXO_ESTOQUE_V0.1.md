# GESTOQUE — Adendo de Harmonização do Fluxo de Estoque

**Identificador:** ADENDO-FLUXO-ESTOQUE-001  
**Versão:** 0.1  
**Data:** 2026-12-05  
**Status:** PUBLICADO — HARMONIZAÇÃO CONCEITUAL APROVADA PELO PROPRIETÁRIO  
**Autoridade:** Proprietário do GESTOQUE  
**Documentos abrangidos:** DOC-015 e DOC-021 a DOC-026  
**Documento de referência:** CONSOLIDAÇÃO_DE_TRABALHO_DO_FLUXO_DE_ESTOQUE_V0.1.md

## 1. Finalidade e natureza

Este adendo registra a harmonização conceitual aprovada pelo proprietário para leitura conjunta com os documentos DOC-015 e DOC-021 a DOC-026.

A harmonização preserva os documentos originais e seus históricos. Este adendo não substitui os arquivos PDF/DOCX de origem, não altera os documentos mestres e não transforma matérias conceituais em especificações técnicas finais. Os documentos abrangidos permanecem em condição conceitual/em validação, até revisão editorial e consolidação formal em suas respectivas versões.

Em caso de conflito, prevalecem os quatro documentos mestres oficiais e a hierarquia documental institucional. A Consolidação de Trabalho v0.1 e este adendo são subordinados a essas fontes.

## 2. Princípios comuns harmonizados

Os documentos abrangidos deverão ser interpretados de acordo com as seguintes distinções:

1. Produto, estoque físico, disponibilidade, reserva, pedido, obrigação financeira, pagamento, entrega, baixa física, custódia, devolução, perda e inventário são conceitos distintos.
2. Reserva física identifica a destinação das unidades a um pedido e impede sua utilização em outro pedido enquanto válida. Não é quitação financeira.
3. Pagamento confirmado encerra ou reduz a obrigação financeira correspondente, mas não libera por si só a reserva física nem realiza baixa de estoque.
4. Guarda temporária altera localização/custódia e, quando autorizada, permite o uso previsto; não representa entrega definitiva, baixa física ordinária ou quitação da obrigação.
5. Entrega definitiva e baixa física ordinária são registradas em um único evento, com autorização do responsável pelo estoque e confirmação de recebimento pelo chefe de seção ou responsável pelo associado, conforme o caso.
6. Entregas parciais e devoluções parciais são admitidas, com eventos individualizados e vinculados aos eventos originais.
7. A perda é distinta da entrega ordinária. A baixa patrimonial por perda exige processo formal e dupla custódia: responsável pelo estoque e um diretor.
8. Inventário é contagem e conciliação; não produz ajuste automático. Ajustes são novos movimentos auditáveis.
9. O estoque sob custódia externa integra o controle físico e o inventário.
10. Operação válida não deverá produzir saldo negativo. A prevenção técnica de concorrência e a garantia de integridade permanecem a especificar.

## 3. Harmonização por documento

### 3.1 DOC-015 — Máquina de Estados de Estoque

A leitura dos estados e quantidades deverá observar:

- Não representar todo o ciclo em um único campo de status. Estados, quantidades, localizações, custódias e eventos devem permanecer separados quando tiverem semânticas distintas.
- A disponibilidade considera apenas quantidade fisicamente utilizável e não comprometida, respeitados bloqueios e demais restrições. A especificação técnica deverá evitar dupla dedução de quantidades que estejam simultaneamente em mais de uma condição.
- A reserva é vinculada ao pedido/solicitante. As unidades reservadas não podem atender outro pedido enquanto o compromisso estiver ativo.
- A reserva não expira automaticamente. Sua liberação exige entrega definitiva, cancelamento ou outro evento formal autorizado.
- Pagamento não cria nem encerra automaticamente reserva física.
- Localização e custodiante devem ser rastreáveis. Transferências internas e guarda temporária são movimentos de localização/custódia, não entrega definitiva.
- A entrega definitiva e a baixa física ordinária compõem um único evento. A entrega parcial gera eventos próprios para as quantidades efetivamente entregues.
- Devolução parcial gera novo evento ligado à entrega original. A quantidade retornada fica em avaliação/bloqueio até confirmação de condição utilizável.
- Perda formalmente autorizada é evento patrimonial excepcional, distinto da baixa ordinária por entrega.

**Pontos ainda não definidos:** modelo técnico de estados e dimensões; precedência entre bloqueio, reserva e separação; transições detalhadas; concorrência; nomenclatura definitiva dos eventos.

### 3.2 DOC-021 — Arquitetura de Aquisição, Custos e Formação do Resultado

- Preserva-se o método de Custo Médio já estabelecido no documento.
- A perda formalmente autorizada deverá ser valorizada pelo custo médio imediatamente anterior à efetivação da baixa.
- O reconhecimento do custo da perda ocorre na efetivação formal e autorizada do processo, não pela mera abertura de ocorrência, inadimplência, cancelamento ou guarda temporária.
- O histórico de aquisições e custos não será reescrito retroativamente por causa da perda.
- A devolução e os ajustes que afetem custo médio exigem regra específica, ainda pendente; este adendo não presume fórmula ou tratamento contábil adicional.

**Pontos ainda não definidos:** efeitos de devoluções sobre custo médio; critérios completos de reconhecimento de receita/resultado; tratamento contábil definitivo.

### 3.3 DOC-022 — Arquitetura de Aquisição, Recebimento e Movimentação de Estoque

- Aquisição e recebimento permanecem eventos distintos. Somente quantidade efetivamente recebida e validada incrementa o estoque.
- O controle deverá admitir múltiplas localizações físicas dentro do Tenant, incluindo loja e outros locais de armazenamento/guarda.
- Transferências entre localizações devem ser registradas com origem, destino, quantidade, momento e responsáveis, sem serem confundidas com aquisição, venda ou entrega definitiva.
- Guarda temporária externa deve preservar identificação do item, quantidade, custodiante e localização/referência de guarda.
- O estoque sob guarda externa continua integrando o estoque físico controlado e deve ser incluído nos inventários.
- Recebimentos parciais permanecem permitidos, preservando a aquisição original e registrando apenas o recebido e validado.

**Pontos ainda não definidos:** catálogo e hierarquia de localizações; requisitos de identificação de custódia; controles técnicos contra movimentações concorrentes.

### 3.4 DOC-023 — Arquitetura de Venda, Entrega, Baixa de Estoque e Reconhecimento Comercial

- Pedido, obrigação, pagamento, venda, entrega, baixa física, receita e custo permanecem conceitos separados e rastreáveis.
- A entrega definitiva e a baixa física ordinária deverão ser confirmadas por um único evento.
- O responsável pelo estoque autoriza a baixa; o recebimento é confirmado pelo chefe de seção ou responsável pelo associado, conforme o destinatário e a situação.
- A guarda temporária não equivale à entrega definitiva nem à baixa física ordinária.
- Entrega parcial deverá registrar apenas a quantidade efetivamente entregue/baixada; a quantidade remanescente continua comprometida, salvo liberação formal.
- A baixa por perda não deve ser tratada como evento de entrega nem como conclusão comercial ordinária.
- A confirmação de pagamento não realiza, isoladamente, a entrega ou a baixa física.

**Pontos ainda não definidos:** momento de reconhecimento da venda/receita; evento exato de geração da obrigação; regras comerciais e alçadas definitivas.

### 3.5 DOC-024 — Arquitetura de Devoluções, Cancelamentos, Estornos, Ajustes e Exceções

- Cancelamento de item sob guarda temporária não gera baixa automática nem libera o item como disponível sem retorno e conferência física.
- Após o cancelamento, o responsável pelo estoque analisa localização, custódia, quantidade, situação financeira e condição do item.
- Somente o responsável pelo estoque solicita formalmente o retorno e confirma o retorno físico.
- Item retornado utilizável pode voltar à disponibilidade, respeitadas outras reservas e restrições. Item avariado ou ainda sob avaliação permanece bloqueado.
- Se o item não retornar, deve ser registrada ocorrência para apuração; a perda depende do processo formal e da autorização em dupla custódia.
- Devolução parcial gera evento próprio vinculado à entrega original. A quantidade recebida fica em avaliação/bloqueio até inspeção.
- Efeitos físicos e financeiros devem ser registrados separadamente. Se houver pagamento e a perda for formalmente efetivada, o valor correspondente será restituído ao pagador por evento financeiro próprio.
- A efetivação formal e autorizada da perda encerra a obrigação financeira vinculada, reconhece o custo da perda e encerra a reserva correspondente. A abertura da ocorrência, isoladamente, não produz esses efeitos.

**Pontos ainda não definidos:** documentos comprobatórios, prazos, etapas de apuração, critérios de avaliação, alçadas adicionais e tratamento financeiro detalhado de cada modalidade de devolução/estorno.

### 3.6 DOC-025 — Arquitetura de Inventário, Ajustes e Conciliação de Estoque

- O inventário deverá abranger o estoque físico em todas as localizações incluídas no escopo, inclusive itens sob custódia externa.
- A periodicidade mínima de trabalho é anual (ao menos uma vez a cada período de 12 meses), admitida periodicidade mais frequente configurada pelo responsável do Tenant.
- O processo deverá ter abertura formal, escopo, responsáveis e instante de corte.
- No corte, deverá ser preservado snapshot imutável dos saldos.
- Durante a contagem, as movimentações ordinárias dos produtos/localizações abrangidos deverão ser temporariamente controladas. Movimentações excepcionais posteriores ao corte deverão ser registradas com timestamp, quantidade, origem, destino e responsáveis.
- A conciliação compara a contagem com o saldo esperado no momento efetivo da contagem, incorporando as movimentações posteriores ao corte.
- Divergências exigem análise e, quando necessário, recontagem. Não há ajuste automático.
- Ajuste aprovado é novo movimento, justificado e auditável; nunca exclusão ou reescrita do histórico.
- Quantidades comprometidas, bloqueadas, em separação e sob custódia externa devem ser identificáveis durante a contagem, sem serem tratadas automaticamente como disponíveis.

**Pontos ainda não definidos:** mecanismo técnico de corte/bloqueio, tratamento de concorrência, critérios de segunda contagem, alçadas e autorização de ajustes.

### 3.7 DOC-026 — Arquitetura de Integração Financeira, Obrigações, Pagamentos, Créditos, Estornos e Conciliação

- A obrigação financeira do associado permanece independente da reserva física e da localização/custódia do item.
- Pagamento confirmado altera o saldo financeiro correspondente, mas não libera a reserva nem realiza entrega/baixa.
- A liberação excepcional pelo responsável pelo estoque, quando admitida, não quita a obrigação nem a transforma em pagamento.
- Guarda temporária não extingue nem suspende automaticamente a obrigação financeira.
- A mera inadimplência, o cancelamento ou a abertura de ocorrência de perda não extinguem obrigação nem produzem baixa patrimonial.
- Somente a efetivação formal e autorizada do processo de perda encerra a obrigação vinculada, reconhece o custo da perda e encerra a reserva correspondente.
- Se já houver pagamento, deverá haver restituição ao pagador, registrada separadamente e vinculada à ocorrência de perda e ao pagamento original.
- Os movimentos financeiros devem preservar vínculo com pedido, item, associado, obrigação, pagamento e evento de perda/devolução, sem confundir restituição com exclusão ou alteração retroativa do pagamento original.

**Pontos ainda não definidos:** momento de geração da obrigação; procedimento detalhado de restituição; critérios de reconhecimento contábil; alçadas e permissões definitivas.

## 4. Matérias expressamente preservadas como pendentes

Este adendo não resolve nem autoriza inferir:

- catálogo definitivo de perfis, permissões e escopos da MAT-036;
- alçadas completas de autorização, além da dupla custódia expressamente definida para a baixa por perda;
- regras técnicas de concorrência, atomicidade, idempotência e bloqueio de saldo negativo;
- modelo físico de dados, banco, ORM ou mecanismo de persistência;
- fórmula definitiva de disponibilidade para sobreposição de condições;
- momento de geração da obrigação e reconhecimento de venda/receita;
- tratamento do custo médio em devoluções e ajustes;
- prazos, documentos e demais etapas do processo de perda;
- política técnica de inventário e corte em operações simultâneas;
- integração financeira externa ou implementação de qualquer fluxo.

A MAT-036 v0.5 continua sendo minuta de revisão não aprovada como matriz definitiva. O backlog e as pendências institucionais não são encerrados por este adendo.

## 5. Hierarquia, rastreabilidade e efeito

A leitura harmonizada deverá considerar, em conjunto:

1. os quatro documentos mestres oficiais em PDF, como fontes superiores;
2. os documentos DOC-015 e DOC-021 a DOC-026, em suas versões originais;
3. a Consolidação de Trabalho do Fluxo de Estoque v0.1, aprovada pelo proprietário;
4. este adendo, que explicita como as decisões aprovadas se relacionam com cada documento.

Este adendo registra harmonização conceitual aprovada. Não declara que os arquivos PDF/DOCX originais foram substituídos ou reemitidos, não altera o status de validação dos documentos e não constitui autorização de implementação.

## 6. Histórico

| Versão | Data | Descrição |
|---|---|---|
| 0.1 | 2026-12-05 | Publicação da harmonização conceitual aprovada pelo proprietário para DOC-015 e DOC-021 a DOC-026, preservando os documentos originais e registrando pendências. |
