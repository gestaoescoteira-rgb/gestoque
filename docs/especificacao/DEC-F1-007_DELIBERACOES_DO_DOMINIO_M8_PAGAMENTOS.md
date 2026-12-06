# GESTOQUE — DEC-F1-007: Deliberações do Domínio M8 — Pagamentos

**Identificador:** DEC-F1-007  
**Versão:** 1.0  
**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Pendência relacionada:** PEN-010 — Matriz definitiva de permissões  
**Domínio:** M8 — Pagamentos  
**Natureza:** Deliberações funcionais para reconciliação da matriz de permissões

## 1. Finalidade e autoridade

Este documento registra as deliberações expressamente aprovadas pelo proprietário para o domínio M8 — Pagamentos, no âmbito da PEN-010. Complementa DOC-009, DOC-014, DOC-026 e a revisão de trabalho da MAT-036, sem substituir ou alterar documentos mestres ou especificações de origem.

As deliberações encerram a rodada de decisões funcionais M8. Não constituem matriz definitiva de permissões, não encerram PEN-010, PEN-011 ou PEN-002, não criam códigos PER e não autorizam implementação de mecanismos financeiros ou de autorização.

## 2. Decomposição funcional aprovada

Permanecem distintas:
1. Consultar obrigação financeira — PER-012.
2. Informar pagamento e apresentar comprovante — PER-013.
3. Analisar e conferir pagamento — PER-014.
4. Confirmar pagamento — PER-015.
5. Recusar/não confirmar pagamento — resultado formal da análise, sem presumir novo código PER.
6. Autorizar pagamento posterior — PER-016.
7. Cancelar pagamento informado — ação distinta da recusa, conforme estado e fluxo aplicável.
8. Tratar estorno, distinguindo autorização, execução e registro; PER-027 cobre apenas o registro.
9. Consultar custos — PER-020.
10. Consultar margens — PER-021.
11. Consultar resultados — PER-022.
12. Conciliar registros financeiros.
13. Administrar créditos e transferências.
14. Criar, alterar e cancelar obrigações segundo procedimento autorizado.
15. Consultar histórico e rastreabilidade financeira.

Não se criam novos códigos PER por inferência. Consulta não equivale a execução; informar não equivale a confirmar; pagamento não equivale a receita; autorização posterior não equivale a quitação; crédito não equivale a pagamento.

## 3. Responsabilidades e atores

| Operação | Responsabilidade aprovada |
|---|---|
| Consultar obrigação | Responsável Financeiro expressamente autorizado, limitado ao Associado e escopo financeiro correspondente |
| Informar pagamento | Titular da obrigação ou pessoa legitimada para aquela obrigação |
| Analisar pagamento | Identidade expressamente autorizada para conferência |
| Confirmar pagamento | Identidade com autorização específica, observadas as regras de segregação |
| Recusar pagamento | Responsável pela análise, com justificativa e registro |
| Autorizar pagamento posterior | Identidade expressamente autorizada, distinta do solicitante |
| Cancelar pagamento informado | Identidade autorizada conforme estado do pagamento e regra aplicável |
| Tratar estorno | Autorização, execução e registro são responsabilidades distintas, conforme regras próprias |

O Responsável Financeiro não recebe automaticamente todas as capacidades. Administração do Tenant não recebe autoridade financeira por sua função administrativa. Root atua conforme governança própria, com rastreabilidade. A distribuição não concede permissões técnicas nem substitui a definição final de perfis, escopos e alçadas.

## 4. Informação e comprovação de pagamento

1. Informar pagamento não confirma recebimento nem quita obrigação.
2. O registro identifica obrigação, Associado, valor, data informada e meio de pagamento.
3. O comprovante, quando apresentado, permanece vinculado ao registro correspondente.
4. O pagamento informado segue para análise, sem reduzir automaticamente o saldo devido.
5. Pagamentos parciais são registrados individualmente, preservando o valor original da obrigação.
6. A informação não é atribuída automaticamente a outra obrigação ou Associado.
7. Correções ou cancelamentos preservam o registro original e sua justificativa.

## 5. Análise e conferência

1. Todo pagamento informado passa por análise antes da confirmação.
2. A análise verifica correspondência com obrigação, Associado, valor, data e evidências disponíveis.
3. O responsável pode registrar conferência favorável, solicitar complementação ou recusar, sempre com justificativa.
4. Análise não quita a obrigação nem equivale à confirmação.
5. Quem informou o pagamento não analisa o próprio registro.
6. Divergências mantêm o pagamento pendente de confirmação, sem baixa automática.
7. Preservam-se responsável, data, justificativa e histórico.

## 6. Confirmação de pagamento

1. A confirmação ocorre somente após análise favorável.
2. É realizada por identidade expressamente autorizada, distinta de quem informou e de quem analisou.
3. Registra responsável, data, valor confirmado e obrigação correspondente.
4. A quitação respeita o valor efetivamente confirmado, inclusive em pagamentos parciais.
5. Não pode quitar obrigação de outro Associado.
6. Não se apaga ou sobrescreve confirmação; correções seguem procedimento próprio e preservam histórico.
7. Confirmação não equivale automaticamente a reconhecimento de receita ou conciliação bancária.

## 7. Recusa e cancelamento de pagamento informado

1. **Recusa** é resultado da análise quando o pagamento não atende aos critérios de conferência; exige justificativa e identificação do responsável.
2. **Cancelamento** interrompe registro de pagamento informado, por solicitação legítima ou motivo operacional, conforme seu estado.
3. Pagamento confirmado não é cancelado por esse procedimento; segue fluxo próprio de estorno ou correção.
4. Recusa e cancelamento não apagam o registro original nem produzem quitação.
5. A obrigação permanece aberta, total ou parcialmente, conforme valores efetivamente confirmados.
6. Preservam-se autoria, data, justificativa, estado anterior e resultado.

## 8. Autorização de pagamento posterior

1. É exceção formal ao prazo ou condição ordinária de pagamento.
2. Vincula-se a obrigação específica e ao Associado correspondente.
3. Exige solicitação justificada e aprovação por identidade distinta do solicitante.
4. Registra prazo, condições, responsável pela decisão e justificativa.
5. Não representa pagamento, quitação, baixa, desconto ou perdão da obrigação.
6. Alterações ou prorrogações exigem nova autorização registrada.
7. Preserva-se o histórico original da obrigação e das autorizações.

## 9. Estornos

1. O estorno exige justificativa e autorização específica, conforme alçadas a definir.
2. Autorização, execução e registro são etapas distintas.
3. A execução identifica o pagamento original e o valor efetivamente estornado.
4. Estornos parciais preservam o saldo remanescente e o histórico.
5. O registro identifica data, responsável, justificativa e referência à autorização.
6. O pagamento original não é apagado nem sobrescrito.
7. Efeitos sobre obrigação, receita, caixa ou conciliação seguem os procedimentos próprios desses domínios.
8. Estorno não se confunde com cancelamento de pagamento ainda não confirmado.

## 10. Atualização das obrigações e saldos

1. Somente pagamentos confirmados reduzem o saldo da obrigação.
2. Pagamentos parciais reduzem o saldo pelo valor efetivamente confirmado.
3. A obrigação é quitada quando o saldo devido chega a zero, consideradas correções formalmente autorizadas.
4. Pagamentos excedentes não são tratados automaticamente como receita, desconto ou crédito disponível.
5. Créditos são registrados separadamente, com origem e titular identificados.
6. Créditos de um Associado não quitam obrigações de outro sem regra expressa e autorização própria.
7. Mantém-se rastreabilidade entre obrigação, pagamentos, confirmações, estornos e correções.

## 11. Histórico e rastreabilidade financeira

1. Toda operação financeira gera registro histórico rastreável.
2. O histórico identifica obrigação, Associado, pagamento, valor, estado, responsável, data e justificativa, conforme a operação.
3. Alterações, recusas, cancelamentos, confirmações e estornos preservam estados anteriores e posteriores.
4. Registros não podem ser apagados ou alterados para ocultar operações.
5. A consulta respeita Tenant, Associado e escopo financeiro autorizado, além de finalidade e necessidade.
6. Consultar histórico não autoriza executar operações financeiras.
7. A auditoria deve permitir reconstruir eventos sem conceder acesso irrestrito a dados financeiros.

## 12. Conciliação financeira

1. Compara registros internos com informações financeiras externas disponíveis, como extratos e comprovantes.
2. É distinta de informação, análise e confirmação de pagamento.
3. Divergências são identificadas e permanecem pendentes, sem ajustes automáticos.
4. Conciliação isolada não confirma pagamentos, quita obrigações ou reconhece receitas.
5. Ajustes exigem justificativa, autorização aplicável e registro histórico.
6. Cada ocorrência mantém referências aos registros internos e externos correspondentes.
7. Consulta e execução respeitam o escopo financeiro autorizado.

## 13. Créditos e transferências

1. Crédito possui registro próprio com origem, titular, valor, data e justificativa.
2. Crédito não equivale a pagamento nem reduz automaticamente obrigação.
3. Uso exige autorização e vinculação expressa à obrigação correspondente.
4. Créditos de um Associado não são transferidos a outro automaticamente.
5. Transferências exigem autorização específica dos responsáveis legitimados, justificativa e rastreabilidade.
6. Utilização parcial preserva o saldo remanescente.
7. Estornos ou correções preservam histórico e seguem procedimentos financeiros próprios.

## 14. Criação, alteração e cancelamento de obrigações

1. Toda obrigação vincula Associado, Tenant e origem operacional ou financeira.
2. O registro identifica valor, descrição, data de criação, vencimento e origem.
3. A criação decorre de evento ou procedimento autorizado; não pode ser arbitrária.
4. Alterações de valor, vencimento ou condições exigem autorização aplicável e justificativa registrada.
5. Obrigações com pagamentos confirmados não são sobrescritas; ajustes preservam valor original e histórico.
6. Cancelamento exige autorização específica e preserva origem, justificativa e efeitos financeiros já ocorridos.
7. Alteração ou cancelamento não apaga pagamentos, créditos, estornos ou registros de conciliação relacionados.

## 15. Consulta a custos, margens e resultados

1. PER-020 — Consultar custo, PER-021 — Consultar margem e PER-022 — Consultar resultado são operações distintas, cada qual com autorização expressa e independente.
2. Acesso a custos não concede acesso automático a margens ou resultados.
3. Acesso a margens não concede acesso automático a resultados.
4. Consulta respeita Tenant, finalidade e escopo comercial ou financeiro autorizado.
5. Nenhum dos seis perfis ordinários recebe essas capacidades automaticamente apenas por sua denominação.
6. Root atua conforme governança própria, com rastreabilidade.
7. Consulta não autoriza alterar preços, obrigações ou registros financeiros.

## 16. Limites e pendências preservadas

As deliberações:
- mantêm PER-012 a PER-016, PER-020 a PER-022 e PER-027 com os identificadores e significados documentados;
- não criam novos códigos PER;
- não aprovam a matriz definitiva de permissões;
- não encerram PEN-010 ou PEN-011;
- não encerram PEN-002 quanto à definição geral de operações, autoridades e evidências para dupla autorização;
- não definem atribuições finais de todas as operações por perfil, escopos E/S, alçadas, valores-limite ou regras adicionais de segregação;
- não escolhem mecanismos técnicos ou fornecedores;
- não autorizam implementação financeira ou de autorização, real ou simulada.

A MAT-036 mestre v0.1 e as revisões de trabalho anteriores permanecem preservadas. A revisão de trabalho MAT-036 v0.9 incorpora estas deliberações sem se tornar matriz definitiva.

## 17. Aprovação

As deliberações deste documento foram aprovadas expressamente pelo proprietário, uma a uma, durante a revisão funcional do domínio M8, em 2026-12-05. A autorização de publicação permite registrar as decisões no repositório institucional, sem alterar documentos mestres ou código do sistema.

