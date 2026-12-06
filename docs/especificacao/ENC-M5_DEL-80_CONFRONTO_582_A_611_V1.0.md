# ENC-M5 — DEL-80 — Confronto complementar 582–611 v1.0
2026-12-06. Complementa PEN-011_M5_CONFRONTO_552_A_701_V1.0. F fundamento conceitual; P parcial; L lacuna. Não homologação.
Fontes: Mapa v1.47; DOC-017/028/029/041 TXT auxiliares; DOC-015 v0.5; M-GOV-001 adendo 1.1; F0-CTL-008 v1.2; mestres RTF consultados pontualmente RF-042, F1.6/F1.7, IMPL-008–012, PER-037. PDFs oficiais não confrontados integralmente.
| DEC | Fonte | Classe | Encaminhamento candidato |
|---|---|---|---|
|582|DOC-028|F|identidade persistente; formato técnico pendente|
|583|DOC-028 §50|F|integridade referencial|
|584|DOC-028 §50; DOC-041 §5.1|F|rejeitar referência inválida|
|585|DOC-028/029|F|preservar origem|
|586|DOC-041 §10|F|distinguir tempos|
|587|DOC-028 §§17,51|F|histórico cadastral|
|588|DOC-041 §14; M5-G|F|imutabilidade e correção vinculada|
|589|DOC-017 §16|P|rascunho sem efeito; critérios por operação|
|590|M5-A/G|P|cancelamento prévio; alçada|
|591|DOC-041 §19.2; M5-G|F|correção formal|
|592|DOC-028 §§50–51|P|proteção contra cascata; regra explícita a validar|
|593|DOC-017/028|L|política de retenção|
|594|DOC-017 §§9,40|P|validação servidor; especificação explícita|
|595|DOC-017 §§9–10|F|autorização por ação|
|596|DOC-017 §16; DOC-041 §5.3|F|revalidar condições|
|597|DOC-017 §§5,20|P|invalidar autorização de contexto anterior|
|598|DOC-017 §§18,42|P|critérios de recusas auditáveis|
|599|DOC-017 §§4–6|F|isolamento e exceções controladas|
|600|DOC-041 §9; DOC-015 v0.5|F|concorrência; mecanismo pendente|
|601|Mapa 428; DOC-041 §9|F|validar disponibilidade final|
|602|DOC-041 §§5.4,11|P|limites de atomicidade por unidade de negócio; não impor transação distribuída|
|603|DOC-041 §§9,36|P|detecção e tratamento de conflitos|
|604|DOC-041 §§4.2,8|F|idempotência|
|605|DOC-041 §§7.4,19|F|reconciliar resultado incerto|
|606|DOC-017 §§18,42|F|eventos auditáveis|
|607|DOC-017 §§17,37|F|auditoria independente|
|608|DOC-017 §20; DOC-041 §7.2|F|agente humano/técnico|
|609|DOC-017 §37|P|mecanismo de detecção de adulteração|
|610|PER-037; DOC-017 §38|P|responsáveis e periodicidade|
|611|DOC-041 §§19–25|F|conciliação multidomínio|

Totais {"F":19,"P":10,"L":1}. DEL-80 aprofundamento 60/150. Retenção, autorização contextual, recusas, proteção contra cascata, limites de atomicidade, tratamento de conflitos e proteção da auditoria permanecem residuais. Não confundir atomicidade da unidade de negócio com transação global; preservar efeitos parciais legítimos e reconciliação. Nenhum mecanismo técnico ou PER definido. Sem alteração de código, matriz ou mestres.