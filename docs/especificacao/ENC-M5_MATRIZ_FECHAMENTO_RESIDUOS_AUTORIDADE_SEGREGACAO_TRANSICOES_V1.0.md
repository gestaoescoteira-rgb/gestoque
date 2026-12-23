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

## 2. Deliberação aprovada — regra de autorização para R-11, R-12 e R-13

Aprovação expressa do proprietário, registrada nesta rodada:

1. **Autorização humana:** somente identidade com permissão e escopo expressamente aprovados para a operação, no Tenant e estado válidos. Perfil isolado não concede autorização.
2. **Processamento automático:** limitado aos efeitos e parâmetros previamente autorizados; não cria, amplia ou substitui autorização humana.
3. **Resultado incerto:** suspender repetição cega; reconciliar o estado e a evidência antes de decidir a retomada. Quando a retomada exigir intervenção humana, obter nova autorização específica.
4. **Rastreabilidade:** preservar identidade, Tenant, operação, autorização, correlação, resultado e histórico/auditoria aplicáveis.

Esta deliberação resolve a regra geral de autorização para os três resíduos. **Não aprova perfis, alçadas nominais, limites quantitativos, parâmetros técnicos ou permissões na MAT-036.** Esses itens permanecem sujeitos às respectivas aprovações. Não escolher tecnologia, algoritmo, prazo, número de tentativas ou política de concorrência por inferência.

## 3. Registro de resíduos

| ID | Resíduo / referências | Evidência de origem | O que falta comprovar ou decidir | Responsável pela decisão | Evidência de fechamento | Estado |
|---|---|---|---|---|---|---|
| R-01 | Semântica de AG* e sua compatibilidade com alçadas | AUD-02 e DEL-07 registram AG como candidato para autorizações específicas; MAT-036 v1.6 declara atribuições preliminares e não concessivas; M5-A usa AG* como indicação candidata | A identidade do perfil AG (Administração do Grupo) está identificada, mas AG* não constitui alçada geral nem autorização concedida. A autoridade deve ser determinada por operação; não generalizar DEL-07 para todas as operações M5 | Conforme decisão específica já aprovada; demais operações dependem de deliberação institucional | Preservar AG* como candidato até existir regra específica aprovada por operação, com escopo e segregação | Parcial — semântica esclarecida; alçadas específicas permanecem pendentes |
| R-02 | B09/B11 — autorizar bloqueio/desbloqueio | Decisões 357–361 definem motivo, origem, quantidade, responsável pelo registro, data/hora, bloqueio parcial, preservação do saldo físico e liberação formal com condição autorizadora; M5-B mantém AG* apenas como candidato | Regra funcional do bloqueio e liberação está definida; autoridade de aprovação por operação e segregação entre autorizador e executor não estão determinadas pelas decisões 357–361 | Não atribuir AG* como autoridade definitiva; depende da alçada aprovada para a operação | Manter bloqueio sem alteração de saldo e liberar somente com condição formal registrada; exigir decisão de alçada e teste de segregação para fechar | Parcial — regra funcional fechada; autoridade/segregação pendentes |
| R-03 | C06/C12 — autorizar transferência/resolução de divergência | Decisões 72–81 definem localização por Tenant, transferência restrita ao mesmo Tenant, trânsito até confirmação, recebimento parcial e divergência bloqueada para análise; M5-C atribui AG* como candidato para autorizar transferência e resolução de divergência; AUD-02 registra AG candidato para autorizar resolução de divergência | Fronteiras e efeitos da transferência estão definidos; a autorização por tipo de transferência e a alçada para resolver divergência permanecem dependentes de regra específica. A compatibilidade de perfil não concede autorização | Não atribuir AG* como autoridade geral; AG é candidato somente onde fonte específica assim registra | Preservar origem, destino, trânsito, recebimento parcial e bloqueio de divergência; obter regra de alçada por operação antes de liberar autorização | Parcial — regras operacionais definidas; alçadas específicas pendentes |
| R-04 | E02 — autorizar guarda temporária | Decisão 437 do Mapa v1.47: a guarda somente é efetivada após autorização do responsável pelo estoque; decisão 443 condiciona o uso à autorização; DOC-022 v0.5 §1.4 define que o responsável pelo estoque solicita formalmente o retorno e confirma o retorno físico; DOC-025 v0.5 §1.2 inclui itens em guarda na contagem | Autoridade de autorização, finalidade, condição de uso, custódia, retorno e inclusão no inventário definidos pelas decisões 436–444 e revisões DOC-022/025 | Responsável pelo estoque, nos termos da decisão 437 | Registrar solicitação, autorização, finalidade/condições de uso, custodiante e retorno físico, mantendo a trilha definida nas fontes | Fechado — decisão 437 resolve a autoridade de autorização; não inferir segregação adicional não definida |
| R-05 | F03/F05/F11/F15/F16 — abertura, designação, recontagem, validação e encerramento de inventário | Decisões 102–111 definem abertura formal, escopo geral/parcial, identificação e dados da contagem, custódia externa, separação de quantidades, registro de divergência, recontagem rastreável, ajuste como novo movimento e encerramento com histórico; critérios de recontagem permanecem pendentes; M5-F atribui AG* ou autoridade pendente em etapas distintas | Etapas e registros obrigatórios estão definidos; responsáveis/alçadas para abrir, designar, determinar recontagem, validar e encerrar não estão todos aprovados. Recontagem não autoriza ajuste e validação não autoriza efeito patrimonial | Não inferir AG* como autoridade final; atribuição por etapa depende da MAT-036 e deliberação aplicável | Preservar abertura, escopo, contagem, recontagem, divergências, decisões e histórico; para fechar, aprovar alçadas por etapa, critérios de recontagem e executar os testes correspondentes | Parcial — fluxo funcional definido; alçadas, critérios e testes pendentes |
| R-06 | G06/G07 — autorizar ajuste/correção | Decisões 109–111: ajuste é novo movimento vinculado à divergência, sem sobrescrita; decisão 111 remete expressamente alçadas e segregação à MAT-036. Decisões 153–155 e 207–209 exigem aprovação precisa, limites, identidade e vínculo entre autorização e execução. MAT-036 v1.6 PER-024 mantém atribuições por perfil preliminares e declara que a matriz definitiva não foi aprovada | Procedimento e trilha de autorização/correção estão definidos; autoridade final, limites de materialidade e atribuição por perfil continuam sem aprovação. Validar inventário não autoriza ajuste; efetivação deve respeitar exatamente o escopo autorizado | Não atribuir AG* como autoridade definitiva. MAT-036 v1.6 é apenas referência de trabalho, não matriz de concessão | Manter bloqueado ajuste sem autorização específica; para encerrar R-06 é necessária deliberação institucional de alçadas/materialidade e aprovação da atribuição por perfil na MAT-036 | Aberto — bloqueador institucional; não resolvido por inferência |
| R-07 | H07/H08 — autorizar e efetivar baixa por perda | Decisão 486 do Mapa v1.47: efetivação formal da perda exige responsável pelo estoque e um diretor, respeitadas alçadas definitivas ainda dependentes da MAT-036; decisão 487 define efeitos após efetivação; DOC-025 v0.5 §1.6 confirma dupla custódia e custo médio imediatamente anterior | Os dois participantes institucionais estão identificados: responsável pelo estoque e um diretor. Permanecem pendentes as alçadas definitivas da MAT-036 e o detalhamento do fluxo de autorização/efetivação; DEL-78/79 exigem preservar agentes, eventos e efeitos distintos | Responsável pelo estoque e um diretor, conforme decisão 486; alçadas definitivas conforme MAT-036 | Aplicar dupla custódia entre os dois participantes identificados, com trilha de autorização e efetivação; concluir somente após definição das alçadas na MAT-036 | Parcial — participantes definidos; alçadas definitivas e mecanismo pendentes |
| R-08 | H05/H10/H15 — dano, devolução a fornecedor e reintegração/destinação | Decisões 462–491 distinguem ocorrência, evidência, bloqueio preventivo, condição física, consumo, extravio, perda e conciliação; decisões 92–98 disciplinam devolução a fornecedor e preservação do recebimento original | Fronteira funcional entre dano/avaria, devolução, consumo, extravio e perda está definida; permanecem pendentes critérios de inspeção/aceite, recuperação/destino, alçadas e efeitos financeiros específicos | Não inferir AG* como autoridade definitiva; autorização depende da natureza do evento e alçada aprovada | Preservar registro original, bloquear itens de condição desconhecida, não baixar por ocorrência e exigir autorização própria para efeitos patrimoniais | Parcial — distinções funcionais fechadas; critérios, alçadas e testes pendentes |
| R-09 | I06/I09/I12 — designar investigação, encaminhar ação corretiva e encerrar ocorrência | Decisões 492–521 definem processo próprio de investigação, preservação da ocorrência, escopo, designação formal, coleta de informações, evidências, diligências, relatório, conclusões individualizadas, encaminhamentos e conciliação | Fronteira entre investigação/conclusão e decisão patrimonial está definida: investigação ou encaminhamento não efetiva baixa, ajuste ou encerramento financeiro; permanecem pendentes critérios de exigência, elegibilidade/designação, prazos, evidências, classificação e alçadas | Responsáveis formalmente designados conforme autoridade ainda dependente da MAT-036; AG* não é concessão | Preservar ocorrência original e trilha; encaminhar perda somente após análise; exigir autorização independente para qualquer efeito patrimonial | Parcial — processo conceitual definido; critérios e alçadas pendentes |
| R-10 | H07/H08 e operações críticas — segregação de funções | DEL-78/79 preservam a independência das capacidades compartilhadas e das transições; DOC-025 v0.5 §1.4 e decisão 486 exigem dupla custódia para perda com responsável pelo estoque e um diretor; MAT-036 v1.6 estabelece que acumulação de perfis não concede autorização irrestrita e veda autoaprovação quando a regra exigir segregação | Dupla custódia na efetivação de perda e distinção entre autorização/execução são requisitos; incompatibilidades e segregação para as demais operações devem ser determinadas por operação, sem criar proibição universal nem equiparar diretor a perfil | Para perda: responsável pelo estoque e um diretor, conforme decisão 486; demais operações dependem da alçada aprovada | Preservar identidades e eventos distintos na perda; para demais operações, não conceder ou testar incompatibilidade sem regra específica aprovada | Parcial — requisito de perda identificado; matriz geral de incompatibilidades e alçadas pendentes |
| R-11 | D03/D12/D13 — efetivar reserva, liberar reserva, encerrar reserva | Decisões 367–399; DEL-79; deliberação do proprietário (seção 2); especificação técnica de referência (seção 4) | Regra de autorização e contratos funcionais de evento/invariantes documentados. Falta validar a especificação contra DOC-022 oficial e implementação; alçada de origem continua conforme regra institucional específica, sem inferir perfil | Alçada/perfil apenas conforme decisão institucional específica vigente; processamento automático não recebe autoridade própria | Executar R11-T01 a T08 no ambiente homologável, registrar resultados e defeitos; comprovar idempotência, concorrência, parcialidade, liberação autorizada e ausência de expiração implícita | Aguardando validação técnica e teste — especificação de referência registrada |
| R-12 | F06 — efetivar abertura e corte de inventário | Decisões 102–110; decisão 111; deliberação do proprietário (seção 2); especificação técnica de referência (seção 4) | Contrato de corte, dados mínimos e invariantes documentados sem impor tecnologia. Falta validar timestamp/snapshot, consistência e concorrência contra DOC-025 oficial e implementação; alçada nominal permanece dependente da MAT-036 | Somente autoridade/perfil com alçada específica aprovada; esta deliberação não concede alçada de abertura | Executar R12-T01 a T08 no ambiente homologável, incluindo movimentos antes/durante/depois do corte, concorrência, recontagem, recuperação e ausência de ajuste automático | Aguardando validação técnica e teste — especificação de referência registrada |
| R-13 | G13/G15 — registrar falha e efetivar retomada | Decisões 190–206 e 222–251; deliberação do proprietário (seção 2); especificação técnica de referência (seção 4) | Estados de execução, dados mínimos, regra de resultado incerto e contrato de reconciliação documentados. Parâmetros operacionais e implementação devem ser validados contra DOC-041 oficial; não fixar tentativas, prazos ou tecnologia sem fonte | Retomada humana depende de alçada específica aprovada; falha técnica não concede autoridade | Executar R13-T01 a T09 no ambiente homologável; comprovar não duplicidade, bloqueio de repetição incerta, autorização da retomada e preservação da trilha | Aguardando validação técnica e teste — especificação de referência registrada |
| R-14 | J09/J10 — exportação e auditoria | DEL-78 e reconciliação transversal item 13 e 19: J10/PER-037 é auditoria institucional independente; J09 é exportação operacional com autorização específica; CT-M5-038 e CT-M5-039 bloqueiam confusão entre histórico e auditoria e exportação sem autorização | Fronteira funcional definida; permanecem escopo, finalidade, campos, retenção, autoridade específica de exportação e evidência de execução dos testes | J10 permanece restrito à identidade com PER-037; J09 exige autorização específica, sem inferir perfil | Manter separação J09/J10 e validar escopo, autorização e evidência na execução dos CTs | Parcial — fronteira documental fechada; controles e testes pendentes |
| R-15 | Escopos e restrições complementares | DEL-60 lista Tenant, grupo/seção, localização, produto, variação, lote, inventário, custódia, pedido e Associado, quando aplicáveis; MAT-036 v1.6 afirma que escopo não cria permissão | Mapear, por operação, dimensões obrigatórias, filtros, validação no servidor e negação por ausência/ambiguidade | Responsável pelo domínio + autoridade de autorização a designar | Matriz operação×escopo + testes de isolamento Tenant e escopo inválido | Aberto |
| R-16 | Critérios CT-M5-001 a CT-M5-024 | Matriz M5 lista critérios conceituais; não foi encontrada evidência de execução nesta rodada | Vincular cada CT a requisito, cenário, dados, resultado esperado/obtido, evidência, versão e responsável pela execução | Responsável de testes a designar; homologação final do proprietário | Relatório de execução reproduzível, incluindo positivos, negativos, concorrência e segregação | Aberto |
| R-17 | Cobertura dos módulos destinatários | Validação dos documentos mestres e especificações já confirmada pelo proprietário; reconciliação DEL-78/79 identifica relações candidatas entre capacidades e domínios consumidores | Rastrear apenas a cobertura operacional: requisito aprovado → módulo consumidor → capacidade existente → teste/evidência, sem reabrir documentos | Responsáveis dos módulos destinatários; homologação final do proprietário | Evidência de cobertura por módulo e testes vinculados aos critérios de aceite aprovados | Parcial — validação documental encerrada; cobertura operacional pendente |
| R-18 | Fronteira entre autoridade institucional e autorização operacional G0–G4 | DEL-GOV-04 aprovada em AG-07; M-GOV-001 Adendo 1.2 publicado; validação documental anterior confirmada pelo proprietário | A parte documental foi encerrada. Permanecem apenas titulares/limites operacionais, mecanismo conjunto de aprovação e autorização, segregação, exceções, Break-Glass e congelamento/descongelamento | Proprietário para decisões institucionais; autoridades operacionais conforme definições futuras aprovadas | Evidências e mecanismos operacionais por fluxo, sem reabrir documentos já aprovados | Parcialmente fechado — não bloqueia a F1 autorizada; controles operacionais permanecem pendentes |

## 4. Especificação técnica de referência — R-11 a R-13

Esta seção traduz as decisões funcionais já aprovadas em contratos verificáveis, sem escolher banco de dados, framework, fila, algoritmo, identificador, temporização ou política de tentativas que as fontes não tenham definido. É referência para implementação e homologação; não comprova que o mecanismo já exista no produto.

### R-11 — Reserva, liberação e encerramento

**Origem PER-005, 23/12/2026.** A [DEC-F1-006, § 10](DEC-F1-006_DELIBERACOES_DO_DOMINIO_M7_PEDIDOS.md#10-per-005--m5-d12) define a autoridade de origem para cancelamento de item. Exigir autorização conjunta expressa, evento formal de Pedidos e parcela elegível. A definição não habilita cancelamento integral, intervenção humana independente, liberação por evento de estoque ou encerramento D13. R-11 continua aberto.

**Atualização de 23/12/2026 à v1.0, limitada à D12.** As [deliberações 01 a 08](REGISTRO_DELIBERACOES_ALCADAS_SEGREGACAO_PEN-010_V1.0.md#m5-d12--liberar-reserva-autorizada) complementam a regra geral da seção 2 e o registro histórico R-11 da seção 3. Estão definidos executor, escopo E3/S2, alçada ordinária, segregação e limites do efeito derivado. Continuam pendentes a competência autorizadora e a permissão específica para intervenção independente, a comprovação das origens e a validação técnica. R-11 permanece aberto. D03 e D13 não recebem autorização por esta atualização.

**Dados mínimos do comando/evento:** identificador estável da operação; Tenant; pedido e itens; produto/variação; localização/lote quando aplicável; quantidade solicitada/alocada/liberada; tipo de transição; estado de origem e destino; identidade e autorização de origem; correlação; data/hora; resultado.

**Pré-condições e invariantes:**
- A reserva deve estar vinculada ao pedido e respeitar elegibilidade, disponibilidade e localização/lote conforme decisões 367–399.
- Alocação parcial deve preservar quantidades solicitadas, alocadas e remanescentes, sem converter parcial em total.
- Uma mesma solicitação repetida não pode criar segunda reserva nem duplicar quantidade alocada.
- Comandos concorrentes não podem comprometer mais quantidade do que a disponibilidade válida.
- Liberação/encerramento somente ocorre por transição permitida e comando autorizado; não presumir expiração automática.
- O processamento automático só executa o efeito autorizado e não adquire autoridade própria.

**Cenários de aceite propostos:** R11-T01 reserva elegível; T02 repetição da mesma solicitação; T03 alocação parcial; T04 duas solicitações concorrentes pela última disponibilidade; T05 liberação autorizada; T06 liberação sem autorização/fora do Tenant; T07 tentativa de expiração automática sem regra; T08 reprocessamento após falha com resultado conhecido.

### R-12 — Abertura e corte do inventário

**Dados mínimos do corte:** identificador do inventário; Tenant; escopo aprovado; produtos/variações/lotes/localizações abrangidos; quantidades-base; referência temporal do corte; movimentos considerados; estado da abertura; identidade e autorização; correlação; histórico e resultado.

**Pré-condições e invariantes:**
- Abertura exige autorização humana válida para a operação, escopo, Tenant e estado.
- O corte deve representar uma base consistente e identificável, preservando os dados abrangidos pelas decisões 102–110.
- Movimentos anteriores ao corte integram a base segundo a regra de corte; movimentos posteriores não podem ser silenciosamente incorporados à base já congelada.
- Divergência de contagem gera análise/recontagem rastreável; não produz ajuste automático.
- Repetição do comando de abertura não pode criar inventários/cortes duplicados.
- Recuperação deve preservar histórico e permitir reconciliação, sem sobrescrever fatos posteriores sem controle.

**Cenários de aceite propostos:** R12-T01 abertura autorizada; T02 abertura sem permissão ou fora do escopo; T03 movimento imediatamente anterior ao corte; T04 movimento concorrente durante o corte; T05 movimento posterior ao corte; T06 repetição do comando de abertura; T07 divergência e recontagem sem ajuste automático; T08 recuperação/reconciliação do inventário interrompido.

### R-13 — Falha, retentativa e retomada

**Dados mínimos de execução:** identificador/correlação da operação original; Tenant; comando e parâmetros autorizados; etapa alcançada; estado anterior/atual; efeito confirmado ou incerto; erro/resultado; histórico de tentativas; identidade e autorização de eventual intervenção; evidência de reconciliação.

**Estados operacionais mínimos a distinguir:** não iniciada; em processamento; concluída; parcialmente concluída; rejeitada; falha com efeito não realizado confirmado; resultado incerto; pendente de reconciliação; reconciliada; retomada autorizada; retomada concluída. A transição entre estados deve ser registrada, sem apagar o estado anterior.

**Pré-condições e invariantes:**
- Retentativa automática só é permitida quando a segurança da repetição e a ausência de efeito duplicado estiverem comprovadas.
- Resultado incerto bloqueia repetição automática até reconciliação.
- Resultado parcial exige identificar os efeitos já realizados e processar somente o que ainda estiver legitimamente pendente.
- Retomada humana exige autorização específica, com permissão, escopo, Tenant e estado válidos.
- Reprocessamento mantém a correlação com a operação original e não duplica movimentos/efeitos.
- Conflito ou dependência não resolvida permanece pendente; não realizar correção silenciosa.
- Toda intervenção registra identidade, autorização, justificativa, estado anterior/novo estado e resultado.

**Cenários de aceite propostos:** R13-T01 falha antes de qualquer efeito; T02 falha após efeito confirmado; T03 resultado incerto; T04 repetição de comando já concluído; T05 execução parcial; T06 conflito concorrente; T07 retomada humana sem autorização; T08 retomada autorizada após reconciliação; T09 recuperação preservando trilha e correlação.

### Evidência de teste exigida para cada cenário

Registrar requisito/decisão vinculada, versão e ambiente, dados de entrada, identidade/Tenant/escopo, autorização usada, passos executados, resultado esperado e obtido, evidência técnica, eventual defeito e reteste. Um cenário descrito ou implementado não equivale a teste executado; aprovação documental não equivale a homologação do comportamento.

**Limite desta rodada:** a árvore atual do repositório apresenta configurações e documentação, mas não disponibiliza código de aplicação ou suíte executável identificável para R-11 a R-13. Portanto, os cenários acima ficam especificados; sua execução real e a validação de comportamento permanecem pendentes até haver implementação/ambiente testável. Também não se fixam alçadas nominais ou parâmetros técnicos que as fontes declaram pendentes.

## 5. Critérios para encerrar cada resíduo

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

## 6. Sequência de tratamento

1. R-18: parte documental encerrada; tratar apenas os controles operacionais residuais, sem reabrir documentos aprovados.
2. R-01 a R-10: alçadas e segregação remanescentes. R-04 fechado pela decisão 437; R-06 depende de deliberação de alçadas/materialidade e aprovação da MAT-036; R-07 tem participantes definidos pela decisão 486, mas mantém alçadas e fluxo pendentes.
3. R-11 a R-13: regra de autorização aprovada e especificação técnica de referência registrada; faltam validação contra DOC-022/DOC-025/DOC-041 oficiais, compatibilização com implementação, alçadas nominais quando aplicáveis e execução dos cenários de teste.
4. R-14 e R-15: auditoria, exportação e escopos.
5. R-16 e R-17: execução de testes e comprovação de cobertura nos módulos destinatários; não repetir a validação documental já aprovada.

A sequência é de auditoria e decisão documental; não autoriza implementação nem modifica o roadmap mestre.

## 7. Parecer desta rodada

A matriz de resíduos foi estruturada com 18 registros rastreáveis. Os responsáveis institucionais não foram inventados nem atribuídos por inferência. Onde a fonte não determina a autoridade, o campo permanece pendente.

**PEN-011/M5 continua aberta para os resíduos operacionais R-01 a R-17 e evidências de aceite; R-11 a R-13 aguardam validação técnica e testes; R-18 está parcialmente fechado conforme atualização acima. DEL-82 não satisfeita.** DEL-66 a DEL-82 permanecem preservadas. Nenhuma PER foi criada, nenhuma permissão foi concedida, nenhum documento mestre aprovado foi refeito e nenhuma implementação foi executada.

O próximo tratamento deve concentrar-se nos resíduos operacionais R-01 a R-17. R-04 está fechado. R-06 depende de deliberação institucional sobre alçadas/materialidade e aprovação da MAT-036; R-07 tem os participantes identificados pela decisão 486, mas depende das alçadas e do fluxo formal. R-18 não deve ser reaberto.
