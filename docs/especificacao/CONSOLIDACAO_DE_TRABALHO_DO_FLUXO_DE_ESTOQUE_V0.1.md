# GESTOQUE — Consolidação de Trabalho do Fluxo de Estoque

**Versão:** 0.1  
**Data:** 2026-12-05  
**Status:** DOCUMENTO DE TRABALHO — CONSOLIDAÇÃO CONCEITUAL PARA REVISÃO DO PROPRIETÁRIO  
**Autoridade:** Proprietário do GESTOQUE  
**Natureza:** Consolidação de decisões expressas e propostas aprovadas durante a análise do fluxo de estoque  
**Documentos relacionados:** Documento Mestre de Requisitos; Roadmap Mestre de Desenvolvimento; Matriz Operacional de Implementação; Matriz de Perfis; DOC-015; DOC-021; DOC-022; DOC-023; DOC-024; DOC-025; DOC-026; MAT-036.

> **Limite de autoridade:** este documento organiza decisões e orientações de trabalho, mas não substitui, altera ou prevalece sobre os documentos mestres ou especificações oficiais de origem. Não constitui especificação técnica final, não encerra pendências documentais, não altera a MAT-036, não concede permissões e não autoriza implementação. A harmonização dos documentos de origem dependerá de revisão e aprovação próprias.

## 1. Objetivo e escopo

Consolidar o entendimento institucional do ciclo de estoque, distinguindo produto, quantidade física, disponibilidade, reserva, localização, custódia, pedido, obrigação financeira, pagamento, entrega, baixa patrimonial, perda, inventário e custo.

O fluxo é composto por ciclos relacionados, não por uma única máquina de estados. Os eventos físicos, comerciais e financeiros devem manter seus próprios registros e relações.

## 2. Princípios estruturais

O sistema deverá preservar as distinções:

- Produto não é estoque.
- Estoque físico não é disponibilidade.
- Pedido não é pagamento.
- Pagamento não é venda nem baixa física.
- Reserva física não é quitação financeira.
- Transferência de custódia não é entrega definitiva.
- Entrega definitiva e baixa física ordinária são registradas em um único evento.
- Baixa patrimonial por perda não é baixa ordinária por entrega.
- Inventário não é ajuste automático.
- Quantidade física, localização e custodiante devem ser rastreáveis.

## 3. Reserva e comprometimento

3.1. Quando unidades forem reservadas para um pedido de determinado solicitante, ficam destinadas exclusivamente àquele pedido e não poderão ser utilizadas para atender outro pedido.

3.2. A reserva permanece ativa enquanto não ocorrer entrega definitiva, cancelamento ou outro evento formal que autorize sua liberação.

3.3. A reserva física independe da situação financeira: poderá existir com obrigação pendente ou quitada.

3.4. O pagamento confirmado encerra a obrigação financeira correspondente, mas não libera a reserva física.

3.5. A disponibilidade deverá considerar as quantidades fisicamente utilizáveis e descontar as quantidades comprometidas. A fórmula e o tratamento de situações sobrepostas deverão ser detalhados na especificação de estoque, evitando dupla dedução.

## 4. Obrigação financeira e pagamento

4.1. Pedido não pago mantém a obrigação financeira pendente, mesmo que as unidades estejam reservadas.

4.2. A liberação excepcional pelo responsável pelo estoque, quando autorizada, não equivale a pagamento e não extingue a obrigação.

4.3. A confirmação do pagamento altera a situação financeira, não a reserva física nem, por si só, a situação patrimonial do item.

4.4. A transferência para guarda temporária não quita nem extingue a obrigação financeira.

4.5. A obrigação financeira somente será encerrada por evento financeiro formalmente reconhecido, incluindo pagamento confirmado ou, no caso específico de perda, o encerramento vinculado à efetivação formal e autorizada do processo de perda.

4.6. A restituição de valor já pago, quando houver perda reconhecida, será registrada como evento financeiro próprio, vinculado à ocorrência e ao pagamento original.

## 5. Localização e custódia

5.1. O controle de estoque deverá considerar localizações físicas distintas dentro do Tenant, incluindo loja e demais locais utilizados para armazenamento ou guarda.

5.2. Transferências entre localizações deverão ser registradas como movimentações internas, preservando origem, destino, quantidade, momento e responsáveis.

5.3. Itens em custódia externa continuam compondo o estoque existente e deverão ser registrados como tais, com identificação do custodiante e da localização ou referência de guarda.

5.4. A guarda temporária poderá ser atribuída ao chefe de seção, ao associado ou ao responsável pelo associado, mediante liberação do responsável pelo estoque.

5.5. A guarda temporária autorizada permite o uso do item nos termos da liberação, mas não representa entrega definitiva nem baixa física ordinária. O item permanece sob controle patrimonial e não poderá ser destinado a outro pedido.

5.6. Somente o responsável pelo estoque poderá solicitar formalmente a devolução de item em guarda temporária e confirmar seu retorno físico à loja, atualizando a localização e a custódia.

## 6. Entrega definitiva e baixa física ordinária

6.1. A entrega definitiva e a baixa física ordinária deverão ser registradas por um único evento, que confirma o recebimento e reduz simultaneamente a quantidade física sob controle do estoque.

6.2. O responsável pelo estoque autoriza a baixa. O recebimento deverá ser confirmado pelo chefe de seção ou pelo responsável pelo associado, conforme o destinatário e a situação.

6.3. A transferência de custódia, inclusive para uso durante encontros escoteiros, não substitui o evento de entrega definitiva.

6.4. Deverão ser permitidas entregas parciais. Cada parcela entregue gera seu próprio evento de entrega e baixa; as quantidades ainda não entregues permanecem comprometidas, salvo outro evento formal de liberação.

## 7. Cancelamento de item em guarda temporária

O fluxo de trabalho aprovado é:

1. O pedido ou item é cancelado.
2. O responsável pelo estoque analisa localização, custódia, quantidade, situação financeira e condição do item.
3. Somente o responsável pelo estoque solicita formalmente o retorno.
4. Ao receber o item, o responsável pelo estoque confirma fisicamente o retorno e avalia sua condição.
5. Se estiver utilizável, poderá voltar à disponibilidade, observadas as demais reservas e restrições.
6. Se estiver avariado ou sob avaliação, permanecerá bloqueado até decisão.
7. Se não retornar, o cancelamento não produzirá baixa patrimonial automática; deverá ser aberta ocorrência para apuração.
8. Se houver decisão pela perda, aplica-se o procedimento formal de baixa excepcional e dupla custódia descrito na seção 8.

Os efeitos financeiros do cancelamento deverão ser tratados separadamente dos movimentos físicos.

## 8. Perda e baixa patrimonial excepcional

8.1. A perda não será confundida com a baixa ordinária decorrente de entrega definitiva.

8.2. A baixa patrimonial excepcional por inadimplência depende de processo formal, registro da ocorrência e autorização em dupla custódia pelo responsável pelo estoque e por um diretor.

8.3. Somente na efetivação formal e autorizada do processo de perda ocorrerão os efeitos conjuntos definidos para o caso:

- baixa patrimonial e operacional do item;
- encerramento da obrigação financeira vinculada;
- reconhecimento do valor do item como custo da perda;
- encerramento da reserva correspondente;
- preservação do histórico do pedido, da obrigação, dos pagamentos, da guarda e das autorizações.

8.4. A mera inadimplência, o decurso do tempo, o cancelamento do pedido ou a transferência para guarda temporária não produzem automaticamente baixa por perda.

8.5. Se já houver pagamento, o valor correspondente deverá ser devolvido ao pagador. A restituição será registrada separadamente, relacionada à perda e ao pagamento original.

8.6. A definição de nomenclatura, documentos comprobatórios, prazos, etapas de apuração e alçadas adicionais permanece sujeita à especificação operacional e à matriz definitiva de permissões. A dupla custódia aqui registrada não equivale à definição final de perfis ou permissões na MAT-036.

## 9. Custo médio e perdas

9.1. Mantém-se o método de Custo Médio estabelecido no DOC-021.

9.2. A saída por perda deverá ser valorizada pelo custo médio imediatamente anterior à baixa.

9.3. Exemplo ilustrativo: com 100 unidades a custo médio de R$ 30,00, a perda autorizada de 4 unidades representa custo de perda de R$ 120,00; o saldo físico passa a 96 unidades, sem alteração retroativa dos custos históricos de aquisição.

9.4. O tratamento de devoluções e de seus efeitos sobre o custo médio permanece sujeito à regra específica a ser harmonizada no DOC-024.

## 10. Estoque negativo

10.1. A posição de trabalho é que uma operação válida não deverá produzir estoque negativo. Saídas superiores às quantidades disponíveis representam inconsistência ou falha sistêmica, não uma operação normal.

10.2. A futura especificação deverá impedir a confirmação de saídas que excedam as quantidades efetivamente movimentáveis, respeitando reservas, bloqueios, localização e demais compromissos.

10.3. A prevenção de concorrência entre operações simultâneas e a garantia técnica dessa regra ainda deverão ser especificadas.

## 11. Inventário, corte e conciliação

11.1. O inventário será realizado por contagem física e deverá ocorrer pelo menos uma vez a cada período de 12 meses. O responsável pelo Tenant poderá configurar periodicidade mais frequente.

11.2. O inventário poderá ser geral, parcial, por categoria, produto ou localização, conforme escopo formalmente definido.

11.3. Procedimento aprovado para trabalho:

1. Abrir formalmente o inventário, definindo escopo, responsáveis e momento do corte.
2. Registrar snapshot imutável do saldo no instante do corte.
3. Controlar temporariamente as movimentações ordinárias dos produtos e locais abrangidos durante a contagem.
4. Registrar separadamente movimentações excepcionais ocorridas após o corte, com momento, quantidade, origem, destino e responsáveis.
5. Realizar contagem física, incluindo os itens em custódia externa.
6. Conciliar a contagem com o saldo esperado para o momento efetivo da contagem, considerando as movimentações posteriores ao corte.
7. Analisar divergências e realizar recontagem quando necessário.
8. Não efetuar ajustes automáticos.
9. Registrar eventual ajuste como novo movimento, justificado e autorizado.
10. Encerrar o inventário preservando contagem, conciliação, divergências, decisões e trilha de auditoria.

11.4. Exemplo ilustrativo: saldo de 50 unidades no corte, seguido de entrada registrada de 5 unidades; o saldo esperado para a contagem será 55. Se a contagem encontrar 53, a divergência de 2 unidades deverá ser analisada, não ajustada automaticamente.

11.5. O procedimento técnico de bloqueio, corte, tratamento de operações concorrentes e conciliação deverá ser detalhado antes da implementação.

## 12. Devoluções parciais

12.1. A devolução parcial deverá gerar novo evento vinculado à entrega original, identificando a quantidade efetivamente retornada.

12.2. O responsável pelo estoque confirma o retorno físico.

12.3. As unidades retornadas ficam inicialmente sob avaliação ou bloqueio. Somente após inspeção e confirmação de que estão utilizáveis poderão voltar à disponibilidade.

12.4. Os efeitos financeiros da devolução serão registrados separadamente e deverão observar a obrigação e o pagamento relacionados.

## 13. Pendências e limites desta consolidação

Permanecem pendentes de especificação ou decisão formal:

- alçadas e autorizações para ajustes ordinários de estoque;
- matriz definitiva de perfis, permissões e segregação de funções;
- momento formal de geração da obrigação financeira;
- regra de custo médio para devoluções e ajustes;
- procedimento financeiro detalhado para restituição decorrente de perda;
- documentos, prazos e etapas do processo formal de perda;
- tratamento técnico de movimentações concorrentes e corte operacional do inventário;
- garantia técnica contra estoque negativo;
- detalhamento de reservas sobrepostas a bloqueios ou outras condições operacionais.

Esta consolidação não encerra pendências existentes nos documentos de origem e não deve ser usada isoladamente como autorização para implementação.

## 14. Rastreabilidade documental

A consolidação deverá ser harmonizada, após revisão e aprovação específicas, principalmente com:

- **DOC-015:** máquina de estados de estoque, disponibilidade, comprometimento e eventos;
- **DOC-021:** valorização por Custo Médio, perdas e formação do resultado;
- **DOC-022:** aquisição, recebimento, entrada, localização e movimentações;
- **DOC-023:** pedido, obrigação, pagamento, entrega e baixa ordinária;
- **DOC-024:** cancelamentos, devoluções, perdas, avarias e exceções;
- **DOC-025:** inventário, corte, conciliação e ajustes;
- **DOC-026:** obrigações, pagamentos, encerramentos e restituições.

Os quatro documentos mestres permanecem como fontes superiores de autoridade. Esta consolidação é subordinada a eles e às especificações oficiais aplicáveis.

## 15. Histórico

| Versão | Data | Descrição |
|---|---|---|
| 0.1 | 2026-12-05 | Primeira consolidação das decisões e propostas aprovadas pelo proprietário durante a análise do fluxo de estoque. Documento de trabalho, sujeito à revisão. |
