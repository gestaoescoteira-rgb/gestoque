# ENC-M5 — Matriz de fechamento de resíduos de autoridade, segregação e transição v1.0

Data: 2026-12-06  
Status: instrumento de trabalho para fechamento da PEN-011/M5; não normativo, não concessivo e não homologado.  
Escopo desta rodada: detalhar resíduos prioritários identificados na auditoria de reconciliação v1.1, sem alterar a matriz candidata, o catálogo PER, os documentos mestres ou as deliberações aprovadas.

## 1. Fontes e precedência

Foram consultados diretamente:
- M-GOV-001 — arquivo-base RTF, e M-GOV-001_ADENDO_REVISAO_1.1.md;
- MAT-036_REVISAO_DE_TRABALHO_V1.6.md;
- AUD-01_RASTREABILIDADE_PERMISSOES_V1.0.md;
- AUD-02_RESPONSABILIDADES_POR_OPERACAO_V1.0.md;
- AUD-04_RASTREABILIDADE_DOCUMENTAL_V1.0.md;
- PEN-011_M5_MATRIZ_CANDIDATA_CONSOLIDADA_V1.0.md e PEN-011_M5-A_ESCOPOS_POR_OPERACAO_V1.0.md;
- ENC-M5_REGISTRO_EVIDENCIAS_RESIDUAIS_V1.0.md;
- ENC-M5_CONFRONTO_SEMANTICO_D_E_V1.0.md e ENC-M5_CONFRONTO_SEMANTICO_G_H_V1.0.md;
- ENC-M5_RECONCILIACAO_TRANSVERSAL_DEL-78_79_V1.0.md;
- DOC-022_REVISAO_DE_TRABALHO_V0.5.md e DOC-025_REVISAO_DE_TRABALHO_V0.5.md;
- quatro documentos mestres em RTF, consultados como cópias de leitura. Os PDFs oficiais permanecem a fonte documental oficial; não foi realizada nesta rodada a validação integral PDF↔RTF.

**Regra de precedência:** os PDFs mestres preservados em docs/mestre continuam oficiais. DOCs, AUDs, MAT-036 e matrizes de trabalho não os substituem. O adendo M-GOV-001 v1.1 prevalece apenas nos pontos que declara revisar; não cria autoridade adicional e não resolve a relação entre autoridade institucional e autorização operacional. O próprio adendo declara que o encerramento operacional de F0-CTL-004 não foi declarado.

## 2. Registro de resíduos

| ID | Resíduo / referências | Evidência de origem | O que falta comprovar ou decidir | Responsável pela decisão | Evidência de fechamento | Estado |
|---|---|---|---|---|---|---|
| R-01 | Semântica de AG* e sua compatibilidade com alçadas | M5-A v1.0 usa AG*; AUD-02 identifica AG como Administração do Grupo; MAT-036 v1.6 diz que atribuições são preliminares e não concedem autorização | Definir, por operação, autoridade competente e limites; confirmar se AG é ator executor, aprovador ou participante complementar, sem equivalência automática | Proprietário / autoridade institucional competente a confirmar na governança | Deliberação ou regra vigente com operação, alçada, segregação, escopo, evidência e vínculo documental | Aberto |
| R-02 | B09/B11 — autorizar bloqueio/desbloqueio | Matriz M5-B atribui AG*; DOC-015 v0.5 / DOC-022 v0.5 descrevem bloqueio como estado/condição operacional, sem resolver alçada final | Identificar autoridade de autorização e executor distinto; definir condições e estados permitidos | Pendente de definição formal | Regra de negócio aprovada + matriz de responsabilidade e teste negativo/positivo | Aberto |
| R-03 | C06/C12 — autorizar transferência/resolução de divergência | Matriz M5-C atribui AG*; DOC-022 v0.5 separa transferência interna de aquisição/entrega | Definir alçada por tipo, origem/destino e divergência; impedir autorização por simples compatibilidade de perfil | Pendente de definição formal | Deliberação/critério por operação + evidência de escopo e segregação | Aberto |
| R-04 | E02 — autorizar guarda temporária | Decisão 437 do Mapa v1.47: a guarda somente é efetivada após autorização do responsável pelo estoque; decisão 443 condiciona o uso à autorização; DOC-022 v0.5 §1.4 define que o responsável pelo estoque solicita formalmente o retorno e confirma o retorno físico; DOC-025 v0.5 §1.2 inclui itens em guarda na contagem | Autoridade de autorização, finalidade, condição de uso, custódia, retorno e inclusão no inventário definidos pelas decisões 436–444 e revisões DOC-022/025 | Responsável pelo estoque, nos termos da decisão 437 | Registrar solicitação, autorização, finalidade/condições de uso, custodiante e retorno físico, mantendo a trilha definida nas fontes | Fechado — decisão 437 resolve a autoridade de autorização; não inferir segregação adicional não definida |
| R-05 | F03/F05/F11/F15/F16 — abertura, designação, recontagem, validação e encerramento de inventário | Matriz M5-F usa AG* ou autoridade pendente; DOC-025 v0.5 define corte, contagem, divergência, recontagem e conciliação, mas ressalva pendências | Definir autoridade por etapa; distinguir quem abre, define abrangência, conta, reconta, valida e encerra; validação não autoriza ajuste | Pendente de definição formal | Matriz de alçadas por etapa + CTs executados e evidências vinculadas | Aberto |
| R-06 | G06/G07 — autorizar ajuste/correção | DOC-025 v0.5 mantém alçadas para ajustes ordinários e materialidade pendentes; DEL-78/79 exigem separar comando/autorização, processamento e efeito; reconciliação transversal impede que validação de inventário autorize ajuste | Não há autoridade ou limites aprovados para ajustes ordinários; separar ajuste de inventário, perda e compensação, preservando histórico e custo médio aplicável | Proprietário / autoridade institucional competente a confirmar | Deliberação de alçada e materialidade por natureza de ajuste; critérios e testes positivos/negativos com trilha | Aberto — prioritário; depende de decisão institucional |
| R-07 | H07/H08 — autorizar e efetivar baixa por perda | Decisão 486 do Mapa v1.47: efetivação formal da perda exige responsável pelo estoque e um diretor, respeitadas alçadas definitivas ainda dependentes da MAT-036; decisão 487 define efeitos após efetivação; DOC-025 v0.5 §1.6 confirma dupla custódia e custo médio imediatamente anterior | Os dois participantes institucionais estão identificados: responsável pelo estoque e um diretor. Permanecem pendentes as alçadas definitivas da MAT-036 e o detalhamento do fluxo de autorização/efetivação; DEL-78/79 exigem preservar agentes, eventos e efeitos distintos | Responsável pelo estoque e um diretor, conforme decisão 486; alçadas definitivas conforme MAT-036 | Aplicar dupla custódia entre os dois participantes identificados, com trilha de autorização e efetivação; concluir somente após definição das alçadas na MAT-036 | Parcial — participantes definidos; alçadas definitivas e mecanismo pendentes |
| R-08 | H05/H10/H15 — dano, devolução a fornecedor e reintegração/destinação | Matriz indica AG* ou autoridade pendente; DOC-022/DOC-025 distinguem fato físico, avaliação e efeito patrimonial | Definir alçadas por natureza e limites; separar avaliação física de decisão patrimonial e efetivação | Pendente de definição formal | Regras por evento e teste de transição/negação | Aberto |
| R-09 | I06/I09/I12 — designar investigação, encaminhar ação corretiva e encerrar ocorrência | Matriz indica AG* ou autoridade pendente; confrontos I/J e G/H distinguem investigação, encaminhamento e efeito patrimonial | Definir autoridade de designação/encerramento e impedir que encaminhamento autorize ajuste ou baixa | Pendente de definição formal | Regra de investigação e encerramento + evidência de fronteira com G/H | Aberto |
| R-10 | H07/H08 e operações críticas — segregação de funções | MAT-036 v1.6 proíbe que a mesma identidade execute e aprove a própria operação quando a regra exigir segregação; M5-A CT-M5-007 e CT-M5-015 são critérios conceituais | Identificar incompatibilidades por operação, risco e alçada; verificar acumulação de perfis na mesma identidade e vínculos entre Tenants | Autoridade institucional competente a confirmar | Matriz de incompatibilidade aprovada + testes de identidade coincidente e identidade distinta | Aberto |
| R-11 | D03/D12/D13 — efetivar reserva, liberar reserva, encerrar reserva | Matriz classifica processo/EST; DEL-79 separa comando autorizado, processamento e efeito; DOC-022 trata reserva vinculada a pedido, sem expiração automática | Especificar transições, pré-condições, evento idempotente, quantidades e parcelas; não criar PER para processamento automático; definir a autorização de origem | Responsável institucional pelo domínio a designar; alçada conforme regra aprovada | Especificação de estados/eventos + testes de concorrência, repetição e parcialidade | Aberto |
| R-12 | F06 — efetivar abertura e corte de inventário | Matriz classifica EST/processo; DEL-79 propõe snapshot imutável no corte após abertura autorizada | Especificar timestamp, snapshot, eventos posteriores ao corte, consistência e recuperação; identificar agente e autorização de origem | Responsável institucional pelo domínio a designar | Especificação transacional + teste de corte e movimentos concorrentes | Aberto |
| R-13 | G13/G15 — registrar falha e efetivar retomada | Matriz classifica EST/processo; DEL-79 separa falha técnica, autorização de retomada e reprocessamento | Definir idempotência, reconciliação, tratamento de resultado incerto e quando a retomada exige autorização humana | Responsável institucional pelo domínio a designar | DOC-041/DOC-017 e arquitetura técnica validados + testes de falha/repetição/reconciliação | Aberto |
| R-14 | J09/J10 — exportação e auditoria | Matriz reserva J09 a autoridade designada e J10 a PER-037; reconciliação DEL-78/79 separa exportação operacional e auditoria institucional | Definir escopo, finalidade, campos, retenção, autorização de exportação e independência de auditoria; não ampliar PER-037 | Autoridade institucional competente a confirmar | Regras de acesso e exportação aprovadas + testes de escopo e evidência de auditoria | Aberto |
| R-15 | Escopos e restrições complementares | DEL-60 lista Tenant, grupo/seção, localização, produto, variação, lote, inventário, custódia, pedido e Associado, quando aplicáveis; MAT-036 v1.6 afirma que escopo não cria permissão | Mapear, por operação, dimensões obrigatórias, filtros, validação no servidor e negação por ausência/ambiguidade | Responsável pelo domínio + autoridade de autorização a designar | Matriz operação×escopo + testes de isolamento Tenant e escopo inválido | Aberto |
| R-16 | Critérios CT-M5-001 a CT-M5-024 | Matriz M5 lista critérios conceituais; não foi encontrada evidência de execução nesta rodada | Vincular cada CT a requisito, cenário, dados, resultado esperado/obtido, evidência, versão e responsável pela execução | Responsável de testes a designar; homologação final do proprietário | Relatório de execução reproduzível, incluindo positivos, negativos, concorrência e segregação | Aberto |
| R-17 | Cobertura dos módulos destinatários | AUD-01/AUD-04 e confrontos registram fundamentos preliminares e fontes de trabalho; PDFs oficiais não foram confrontados integralmente | Confirmar cada regra nos documentos oficiais e nos módulos consumidores, sem inferir cobertura pela simples referência a um DOC | Responsáveis documentais por domínio a designar; homologação do proprietário | Matriz requisito→documento oficial→módulo→capacidade→teste→evidência | Aberto |
| R-18 | Fronteira entre autoridade institucional e autorização operacional G0–G4 | DEL-GOV-04 aprovada em AG-07; M-GOV-001 Adendo 1.2 publicado; validação documental anterior confirmada pelo proprietário | A parte documental foi encerrada. Permanecem apenas titulares/limites operacionais, mecanismo conjunto de aprovação e autorização, segregação, exceções, Break-Glass e congelamento/descongelamento | Proprietário para decisões institucionais; autoridades operacionais conforme definições futuras aprovadas | Evidências e mecanismos operacionais por fluxo, sem reabrir documentos já aprovados | Parcialmente fechado — não bloqueia a F1 autorizada; controles operacionais permanecem pendentes |

## 3. Critérios para encerrar cada resíduo

Um resíduo somente poderá ser marcado como fechado quando houver:
1. fonte oficial identificada e trecho específico;
2. regra/decisão vigente sem contradição não resolvida;
3. autoridade e responsabilidade claramente definidas, quando aplicável;
4. permissão e escopo separados, sem concessão implícita;
5. segregação e fronteiras entre etapas demonstradas, quando aplicáveis;
6. módulo destinatário e artefato documental identificados;
7. critério de aceite executado, com resultado e evidência;
8. registro de aprovação/homologação conforme governança.

Estados permitidos nesta matriz: **Aberto**, **Em análise**, **Aguardando deliberação**, **Aguardando especificação**, **Aguardando teste**, **Fechado com evidência**. Não utilizar “concluído” apenas porque há uma referência temática.

## 4. Sequência de tratamento

1. R-18: parte documental encerrada; tratar apenas os controles operacionais residuais, sem reabrir documentos aprovados.
2. R-01 a R-10: alçadas, AG*, E02 e segregação, com prioridade especial R-04, R-06 e R-07.
3. R-11 a R-13: transições sistêmicas, idempotência e recuperação.
4. R-14 e R-15: auditoria, exportação e escopos.
5. R-16 e R-17: execução de testes e comprovação de cobertura nos módulos destinatários.

A sequência é de auditoria e decisão documental; não autoriza implementação nem modifica o roadmap mestre.

## 5. Parecer desta rodada

A matriz de resíduos foi estruturada com 18 registros rastreáveis. Os responsáveis institucionais não foram inventados nem atribuídos por inferência. Onde a fonte não determina a autoridade, o campo permanece pendente.

**PEN-011/M5 continua aberta para os resíduos operacionais R-01 a R-17 e evidências de aceite; R-18 está parcialmente fechado conforme atualização acima. DEL-82 não satisfeita.** DEL-66 a DEL-82 permanecem preservadas. Nenhuma PER foi criada, nenhuma permissão foi concedida, nenhum documento mestre aprovado foi refeito e nenhuma implementação foi executada.

O próximo tratamento deve concentrar-se nos resíduos operacionais R-01 a R-17. R-04 e R-07 têm requisitos parciais identificados, mas mantêm alçadas/mecanismos pendentes; R-06 depende de decisão institucional sobre ajustes ordinários. R-18 não deve ser reaberto quanto ao princípio ou à validação documental já concluída.
