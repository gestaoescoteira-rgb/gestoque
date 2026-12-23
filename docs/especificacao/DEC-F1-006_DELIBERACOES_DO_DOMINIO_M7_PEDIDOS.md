# GESTOQUE — DEC-F1-006: Deliberações do Domínio M7 — Pedidos

**Identificador:** DEC-F1-006  
**Versão:** 1.0  
**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Pendência relacionada:** PEN-010 — Matriz definitiva de permissões  
**Natureza:** Deliberações funcionais para reconciliação da matriz de permissões

## 1. Finalidade e autoridade

Este documento registra as deliberações expressamente aprovadas pelo proprietário para o domínio M7 — Pedidos, no âmbito da PEN-010. Complementa DOC-009, DOC-013 e a revisão de trabalho da MAT-036, sem substituir ou alterar os documentos mestres.

As deliberações aprovadas não constituem a matriz definitiva de permissões, não encerram PEN-010 ou PEN-011, não criam códigos PER e não autorizam implementação de mecanismos de autorização, nem implementação isolada do M7.

## 2. Decomposição funcional aprovada

Permanecem distintas as seguintes ações e responsabilidades:

- consulta não equivale à execução;
- execução não equivale à aprovação;
- ações sobre um item não abrangem automaticamente o pedido integral;
- perfil, permissão, escopo, estado, alçada e segregação são dimensões distintas;
- decompor uma operação não implica criar automaticamente um novo código PER.

## 3. Atores e responsabilidades

1. **Cancelar pedido integralmente:** somente identidade com autorização específica poderá executar o cancelamento. O Solicitante poderá solicitar o cancelamento, mas não recebe autorização automática para executá-lo.
2. **Reabrir pedido ou item:** exige autorização específica e justificativa; não há atribuição automática a qualquer dos seis perfis ordinários.
3. **Reavaliar item:** poderá ser executada por responsável operacional expressamente autorizado para aquele item; o perfil, por si só, não concede essa autorização.
4. **Administrar transições:** não constitui permissão genérica atribuída a um perfil. A responsabilidade depende da operação e da transição específica.

A matriz conceitual de responsabilidades do DOC-009 não converte os antigos papéis “Estoque”, “Comercial” e “Admin” em concessões automáticas aos perfis ordinários definidos pela DEC-F1-004.

## 4. Cancelamento integral do pedido

1. É operação distinta do cancelamento de item, identificado por PER-005.
2. Exige justificativa obrigatória e autorização específica.
3. Deve verificar os estados de todos os itens e as consequências financeiras e de estoque.
4. Efeitos operacionais ou financeiros já produzidos não são apagados nem revertidos automaticamente.
5. O pedido permanece no histórico, com autor, responsável pela autorização, justificativa e data.
6. Efeitos que dependam de outros domínios devem ser tratados segundo os procedimentos próprios desses domínios.

## 5. Reabertura de pedido ou item

1. Reabrir é operação específica, distinta de alterar pedido (PER-004).
2. Exige autorização específica, justificativa obrigatória e identificação do responsável.
3. Só é permitida quando o estado anterior e os efeitos já produzidos permitirem retorno seguro.
4. Não pode apagar ou modificar retroativamente pagamentos, movimentações de estoque, entregas ou registros históricos.
5. Reabrir um item não reabre automaticamente o pedido inteiro; reabrir o pedido não reabre automaticamente todos os itens.
6. Efeitos financeiros ou operacionais incompatíveis com o retorno devem ser tratados pelos procedimentos próprios antes da reabertura.

## 6. Reavaliação de item

1. Reavaliar item é operação distinta de aprovar item (PER-009).
2. A reavaliação ocorre diante de nova informação ou alteração relevante nas condições da análise.
3. Somente identidade expressamente autorizada poderá executá-la.
4. O resultado poderá ser aprovação, permanência em espera ou cancelamento, conforme as regras aplicáveis.
5. Devem ser registrados responsável, justificativa, informações consideradas, resultado e data.
6. A reavaliação não pode ignorar condições financeiras, disponibilidade de estoque ou outras regras impeditivas.

## 7. Administração de transições e exceções

1. Cada transição deve respeitar a máquina de estados e suas condições documentadas.
2. Não existe permissão genérica para alterar manualmente qualquer estado de pedido ou item.
3. Transições extraordinárias ou correções manuais exigem autorização específica, justificativa e registro do responsável.
4. Toda alteração preserva estado anterior, estado posterior, data, autor, justificativa e eventual autorização adicional.
5. Uma exceção não pode apagar efeitos financeiros, movimentações de estoque ou histórico operacional.
6. Quando a transição depender de outro domínio, devem ser respeitadas as regras desse domínio.

## 8. Reconciliação funcional com o catálogo existente

| Operação | Enquadramento aprovado |
|---|---|
| Criar pedido | PER-003 |
| Alterar pedido | PER-004, respeitados estado e limites da alteração |
| Cancelar item | PER-005 |
| Aprovar item | PER-009 |
| Colocar item em reposição | PER-010 |
| Cancelar pedido integralmente | Autorização funcional distinta; sem código PER definido |
| Reabrir pedido ou item | Autorização específica; sem código PER definido |
| Reavaliar item | Ação própria, distinta de PER-009; sem código PER definido |
| Administrar transições extraordinárias | Autorizações específicas por operação; sem permissão genérica |

Nenhum código PER novo é criado nesta decisão. Nenhuma permissão é concedida automaticamente por perfil.

## 9. Limites e pendências preservadas

Estas deliberações não definem a matriz definitiva de atribuição por perfil para todos os domínios, escopos finais, alçadas, dupla autorização, segregações remanescentes, mecanismos técnicos ou codificação futura das autorizações distintas. Permanecem aplicáveis PEN-002, PEN-010 e PEN-011, conforme seus escopos.

A aprovação desta decisão não autoriza implementação do M7, nem altera a máquina de estados mestre ou as especificações originais. A consolidação de trabalho deverá manter rastreabilidade com DOC-009, DOC-013 e MAT-036 mestre v0.1.

## 10. PER-005 → M5-D12

Complemento à v1.0 aprovado expressamente pelo proprietário em 23/12/2026. Aplica-se exclusivamente ao cancelamento de item que pode produzir autorização de liberação de reserva. Preservam-se as seções 1 a 9, o cancelamento integral como operação distinta e as deliberações próprias da M5-D12.

| Nº | Objeto | Deliberação |
|---|---|---|
| 01 | Solicitação | O Solicitante pode solicitar o cancelamento próprio. O representante institucionalmente autorizado pode solicitá-lo dentro do vínculo e escopo efetivos. |
| 02 | Análise | A própria autoridade autorizadora realiza a análise funcional. O Responsável pelo Estoque (EST) realiza as verificações físicas aplicáveis. |
| 03 | Autoridade | Administração do Grupo (AG) é perfil habilitável para autorizar PER-005 e seu efeito expresso M5-D12. Exigir concessão específica, identidade real, vínculo vigente, competência e escopo efetivos. O perfil isolado não concede autoridade. |
| 04 | Execução | Nesta primeira versão, somente o processamento sistêmico determinado por autorização humana válida executa o cancelamento. O backend não possui autoridade institucional própria. |
| 05 | Alçada | Combinar as modalidades simples e condicionada nas hipóteses ordinárias e preservar integralmente as exigências superiores aplicáveis. |
| 06 | Escopos | E0/S1 para solicitação própria, E1/S2 restrito para representação comprovada e E3/S2 para autoridade de alcance Tenant mediante atribuição expressa. Não generalizar E3/S2. |
| 07 | Segregação | Impedir autorização da própria solicitação de cancelamento. Comparar identidades reais, inclusive na acumulação de perfis. |
| 08 | Efeito | Admitir autorização conjunta e condicionada somente para a parcela elegível expressamente vinculada ao item cancelado. O cancelamento por si só não autoriza a liberação. |
| 09 | Evento formal | O mecanismo de autoridade registra a autorização. Pedidos emite o evento formal de cancelamento. Estoque verifica ambos antes de executar o efeito. |
| 10 | Persistência | Aprovar o [contrato mínimo de evidência](F1-AUTH-04_ETAPA-02_CRITERIOS_DE_FECHAMENTO.md#per-005--m5-d12), preservando integridade, associação exata, vigência, revogação e rastreabilidade. |
| 11 | Limite | Admitir somente persistência técnica independente comprovadamente elegível e autorizada, sem ativar M7, M5-D12 ou CT12 e sem substituir F2/F4. |

**Definições complementares aprovadas** — A. Autoridade autorizadora exercida pela AG expressamente habilitada. B. Análise funcional pela própria autoridade autorizadora. C. Execução do cancelamento exclusivamente sistêmica nesta primeira versão.

O complemento não cria PER, não altera transições da máquina de estados, não concede acesso individual e não encerra PEN-010 ou PEN-011.
