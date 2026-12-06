# ENC-M5 — Auditoria de reconciliação das 144 referências operacionais v1.1

Data: 2026-12-06  
Natureza: auditoria de cobertura e pendências, não homologação.  
Fontes diretas: ENC-M5_REGISTRO_EVIDENCIAS_RESIDUAIS_V1.0; confrontos semânticos A/F, B/C, D/E, G/H, I/J; ENC-M5_RECONCILIACAO_TRANSVERSAL_DEL-78_79_V1.0; PEN-011_M5_MATRIZ_CANDIDATA_CONSOLIDADA_V1.0; PEN-011_M5-A_ESCOPOS_POR_OPERACAO_V1.0; PEN-011_M5_CONFRONTO_552_A_701_V1.0; DOC-022, DOC-020 e DOC-028 em extrações auxiliares; MAT-036 v1.6; quatro mestres lidos em RTF.

## 1. Resultado do inventário e reconciliação existente

O registro residual enumera 144 identificadores únicos distribuídos em A20, B12, C14, D14, E12, F16, G18, H16, I12 e J10. Os cinco confrontos A/F, B/C, D/E, G/H e I/J declaram exame semântico acumulado das 144 referências, com os limites e pendências indicados em cada relatório.

A reconciliação transversal DEL-78/79 já registra 21 relações candidatas entre operações compartilhadas, contextos de negócio e transições sistêmicas. Portanto, não se deve repetir o inventário nem refazer os confrontos semânticos existentes.

**Resultado correto:** 144/144 referências inventariadas e examinadas semanticamente em nível parcial; 21 relações transversais registradas como candidatas; nenhuma evidência autoriza declarar 144 capacidades normativamente cobertas, homologadas ou prontas para implementação.

## 2. Auditoria dos 21 vínculos transversais

Os 21 vínculos da reconciliação DEL-78/79 permanecem candidatos, sujeitos às condições abaixo. A lista preserva as referências já publicadas; não cria novas equivalências.

| RC | Relação existente | Condição ainda necessária |
|---|---|---|
|01|A14/B06 — entrada|Manter um único evento de entrada; validar distinção entre recepção, validação e efeito no saldo|
|02|C07/B07 — saída|Transferência não é baixa por entrega; validar módulo consumidor e evento físico|
|03|C10/C09 — recebimento parcial|Preservar remanescente em trânsito e quantidades|
|04|D02/M7 — solicitação de reserva|Pedido cria demanda; efeito físico M5 separado|
|05|E03/C07 — guarda|Movimento para guarda sem baixa ordinária|
|06|E09/C09 — retorno|Confirmar retorno físico e autoridade EST|
|07|E11/I01 — ocorrência|Vincular ocorrência à guarda sem fundir identidades dos registros|
|08|F14/G01 — ajuste|Inventário solicita; autorização e efetivação permanecem distintas|
|09|H11/B10 — bloqueio|Bloqueio não é baixa; validar retirada de disponibilidade|
|10|H12/B07 — devolução a fornecedor|Saída contextual não deve duplicar evento de estoque|
|11|H13/B06 — recebimento de devolução|Entrada somente após autorização e confirmação do fato físico|
|12|I09/G06/G07 — encaminhamento e autorização|Investigação não autoriza ajuste/correção|
|13|J10/PER-037 — auditoria|Separar auditoria institucional de histórico operacional|
|14|D10/M7 — reprogramação|Mudança comercial não altera automaticamente reserva ou saldo|
|15|F15/G06/G10 — inventário/ajuste|Validar resultado não autoriza nem efetiva ajuste|
|16|H01/I01 — dano/ocorrência|Vínculo contextual; não presumir identidade de eventos|
|17|E10/H03/H14 — avaliação|Unificar contexto de avaliação sem fundir retorno, guarda e devolução|
|18|I02/G05 — evidência|Acesso à evidência depende de escopo; não há acesso comum automático|
|19|J09/M15/PER-029 — exportação|Autorização de exportação separada de consulta|
|20|H07/H08 — dupla custódia|Comprovar identidade dos dois autorizadores, segregação e efetivação|
|21|Entrega/B07 — entrega e baixa|Evento de negócio único, preservando responsáveis distintos e autorização|

## 3. Achados impeditivos específicos da matriz candidata

### 3.1 Autoridade AG* e autoridades designadas

A matriz M5-A v1.0 utiliza AG* em B09, B11, C06, C12, E02, F03, F05, F15, G06, G07, H05, H10, I06 e I09, entre outras operações. O próprio documento afirma que AG* e autoridades designadas/pendentes não são concessões. Não se deve resolver AG* por inferência ou converter o marcador em perfil/permissão. É necessário reconciliar cada ocorrência com MAT-036, AUD-01/AUD-02, alçadas e DEL-59–65.

### 3.2 E02 — guarda temporária

O confronto D/E registra conflito explícito: matriz candidata aponta AG*, enquanto o confronto semântico identifica responsável pelo estoque como candidato/contexto. A decisão 437 e a DEC-006/007 devem ser confrontadas com a alçada formal. Até a solução, autoridade de E02 permanece pendente; não escolher um dos perfis por conveniência.

### 3.3 Operações com autoridade expressamente pendente

A matriz identifica autoridade pendente, designada ou contextual em D08, D11, E01/E02, F03/F11/F16, G08/G09/G14/G17, H07/H15, I04/I12 e J08/J09, além de AG*. A enumeração é um índice de trabalho e não altera as categorias do documento fonte. Cada uma precisa de decisão/autoridade existente identificável, ou permanecer bloqueada.

### 3.4 Natureza humana versus sistêmica

D03, D12, D13, F06, G13 e G15 estão explicitamente classificadas como execução humana/sistêmica a validar ou como transições candidatas. DEL-79 separa comando autorizado, processamento, validação e efeito. Não criar PER para processamento automático; identificar autorização de origem, identidade do agente, contexto e evidência de auditoria. O mecanismo de execução continua a ser especificado.

### 3.5 Dupla custódia e segregação

H07/H08 exigem dupla custódia EST + diretor conforme fontes citadas. A matriz ressalva que diretor não é perfil. É necessário comprovar segregação entre solicitante, autorizador e executor, tratamento de impedimento/conflito, identidade dos dois agentes e trilha imutável. Não inferir que E3/S2, EST, AG* ou AT satisfazem por si sós a dupla custódia.

### 3.6 Escopos e acesso a evidências

DEL-60 lista restrições complementares por Tenant, grupo/seção, localização, produto, variação, lote, inventário, custódia, pedido e Associado, quando aplicáveis. J07/J08/J09 e I02 dependem de autorização e escopo próprios. Consulta, histórico e exportação são capacidades distintas; PER-037 e PER-029 mantêm fronteiras próprias.

## 4. Critérios de aceite: estado da evidência

A matriz candidata lista CT-M5-001 a CT-M5-024 como critérios conceituais. O documento M5-A detalha CT-M5-001 a CT-M5-016. Não foi localizada evidência de execução de testes; os critérios são especificados, não aprovados por teste.

Bloqueios destacados:
- CT-M5-007: segregação no cancelamento pelo próprio autorizador/executor;
- CT-M5-014: alçada indefinida;
- CT-M5-015: segregação obrigatória ausente;
- CT-M5-016: escopo obrigatório inválido;
- CT-M5-019/020: isolamento Tenant e destino;
- CT-M5-021/022: trânsito sem duplicidade e recebimento parcial;
- CT-M5-023/024: reserva e transição, conforme a matriz fonte.

Não marcar qualquer CT como aprovado sem evidência de teste, resultado e vínculo com requisito e versão de documento.

## 5. Estado por grupo

| Grupo | IDs | Confronto semântico | Pendência principal |
|---|---:|---|---|
|A — Aquisição/recebimento|20|A/F|Autoridades, validação e evento de entrada|
|B — Saldos/movimentações|12|B/C|Efeito físico, bloqueio e escopo|
|C — Localizações/transferências|14|B/C|Autorizações, trânsito e divergência|
|D — Reservas/alocações|14|D/E|Autoridades, transições e fronteira M7/M5|
|E — Guarda/custódia|12|D/E|E02, custodiante, retorno e dupla custódia|
|F — Inventário/conciliação|16|A/F e G/H|Abertura, corte, recontagem e ajuste|
|G — Ajustes/correções|18|G/H|Alçadas, segregação e natureza de execução|
|H — Perdas/danos/devoluções|16|G/H|Dupla custódia, perda formal e retorno|
|I — Ocorrências/investigações|12|I/J e G/H|Investigação, autoridade e encaminhamento|
|J — Histórico/rastreabilidade|10|I/J|Escopos, auditoria e exportação|

## 6. Parecer de reconciliação

**Inventário 144/144 e exame semântico parcial 144/144 confirmados pelos registros existentes.** A reconciliação transversal 21 relações permanece candidata e parcialmente condicionada. A cobertura operacional integral não está demonstrada porque:
1. os 144 registros ainda assinalam PER/alçada/evidência específica pendente;
2. AG*, E02 e autoridades designadas não estão resolvidos;
3. E/S e escopos permanecem candidatos, sem concessão;
4. transições sistêmicas não estão tecnicamente especificadas nem testadas;
5. dupla custódia e segregação não estão comprovadas por testes/evidências;
6. os 24 critérios de aceite são conceituais, sem resultados de execução;
7. documentos destinatários e PDFs oficiais ainda requerem validação integral.

Não é correto afirmar que falta “reconfrontar as 144”. O que falta é fechar, por evidência e decisão formal, os resíduos de autoridade, escopo, segregação, transição, teste e cobertura dos módulos consumidores.

## 7. Encaminhamento

Próxima etapa: abrir uma matriz de fechamento somente para os resíduos acima, com um registro por pendência e referências de origem, responsável institucional a designar, evidência exigida, dependência e critério de aceite. Priorizar E02, AG*, H07/H08, D/F/G sistêmicos, J09/J10 e os CT-M5 críticos. Não alterar a matriz candidata nem os documentos mestres; qualquer alteração normativa depende de deliberação formal. DEL-66 a DEL-82 preservadas. PEN-011/M5 permanece aberta; DEL-82 não satisfeita.
