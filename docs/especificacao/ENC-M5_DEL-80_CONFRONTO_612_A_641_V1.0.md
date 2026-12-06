# ENC-M5 — DEL-80 — Confronto complementar 612–641 v1.0
2026-12-06. Complementa confronto anterior. F fundamento conceitual, P cobertura parcial, L lacuna específica. Não homologação.
Fontes: Mapa v1.47; DOC-042 e DOC-041 v0.1 TXT auxiliares; M-GOV-001 adendo 1.1; mestres RTF consultados pontualmente RF-042, F1.6/F1.7, IMPL-008–012, PER-037. Não demonstrada correspondência mestre específica para backup. PDFs oficiais não confrontados integralmente.
| DEC | Objeto | DOC/seção | Classe |
|---|---|---|---|
|612|Política de continuidade|042 §§33,56,71|P|
|613|Classificação de incidentes|042 §§31,54,67|F|
|614|Serviços essenciais|042 §§33–34,54|P|
|615|Responsáveis|042 §§57–58|P|
|616|Registro do incidente|042 §§56,68|F|
|617|Comunicação institucional|042 §69|P|
|618|Política de backup|042 §§6,10–11,14|P|
|619|Separação das cópias|042 §§10,61|F|
|620|Identificação das cópias|042 §§9,45|P|
|621|Integridade das cópias|042 §9|F|
|622|Teste de restauração|042 §§43–46|F|
|623|Histórico de restaurações|042 §§12,45,68|P|
|624|Restauração controlada|042 §§12,40,57|F|
|625|Preservação do estado anterior|042 §13|F|
|626|Lacunas temporais|042 §§14–15|F|
|627|Reconciliação pós-restauração|042 §§22–24,52; 041 §19|F|
|628|Dados conflitantes|042 §§4.7,50|F|
|629|Recuperação parcial|042 §§20–22|F|
|630|Autorização de contingência|042 §§35–36,57|P|
|631|Registro externo provisório|042 §§35–36|P|
|632|Vedação de saldo paralelo oficial|042 §7; Mapa 632|F|
|633|Identificação provisória|042 §§17,36|P|
|634|Limites de contingência|042 §35|L|
|635|Encerramento da contingência|042 §§36,56|P|
|636|Verificação prévia à retomada|042 §§12,16,32,52|F|
|637|Retomada por etapas|042 §§20–22,33|P|
|638|Bloqueio preventivo|042 §§32,35; 041 §3|F|
|639|Aprovação da retomada|042 §§56–58|P|
|640|Avaliação posterior|042 §§56,68|F|
|641|Conciliação final|042 §§36–37,52; 041 §§19–25|F|

Totais {"P":13,"F":16,"L":1}. Aprofundamento DEL-80 90/150. Pendências: política de continuidade e comunicação, criticidade e RTO/RPO, periodicidade e retenção, identificação e histórico de cópias, alçadas e segregação, registros provisórios e limites por operação, retomada gradual e aprovação. DEC-634 exige catálogo de operações permitidas/suspensas, não autorização genérica. Preservar G0, isolamento Tenant, identidade, histórico, custo médio, correlação e efeitos financeiros. M-GOV adendo 1.1: dois ambientes, homologação pelo proprietário no desenvolvimento, produção manual; não criar terceiro ambiente por inferência. Testes controlados sem risco produtivo; arquitetura técnica pendente. Não executar backup/restauração, não definir tecnologia, RTO/RPO ou PER. Sem alteração de código, matriz ou mestres.