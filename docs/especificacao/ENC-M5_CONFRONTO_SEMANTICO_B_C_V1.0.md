# ENC-M5 — Confronto semântico B e C v1.0
2026-12-06. Auditoria parcial; DEL-66,67,78–82 preservadas. Não concede PER, alçadas ou implementação.
Fontes: Mapa v1.47 decisões 72–81 e 112–121; DOC-015 revisão v0.5 §§1.1–1.3,4; DOC-022 revisão v0.5 §§1.1–1.7,3; DEL-78–82; F0-CTL-008 canônico. Mestres RTF consultados pontualmente: RF-012 (entradas, saídas, saldos e movimentos); IMPL-054/055 e PER-023/024 não constituem autorização geral de movimentação. PDFs oficiais não lidos integralmente; não presumir cobertura normativa.
| ID | Evidência | Resultado funcional candidato |
|---|---|---|
| B01 | 75; DOC-015 1.1 | saldo físico; consulta inferida |
| B02 | DOC-015 1.2 | disponibilidade; consulta inferida |
| B03 | DOC-015 1.2 | compromisso; consulta inferida |
| B04 | DOC-015 1.1 | bloqueio; consulta inferida |
| B05 | 79,120 | trânsito; consulta inferida |
| B06 | 112–118; DOC-022 1.1 | entrada contextual A14; não duplicar evento |
| B07 | 112–118; DOC-022 1.6 | saída compartilhada; preservar contexto |
| B08 | DOC-015 1.1 | solicitação inferida |
| B09 | DOC-015 1.1 | autoridade pendente |
| B10 | DOC-015 1.1 | execução humana/sistêmica a validar |
| B11 | DOC-015 1.1 | autoridade pendente |
| B12 | DOC-015 1.1 | execução humana/sistêmica a validar |
| C01 | 72–75 | consulta inferida |
| C02 | 72–74 | cadastro expresso |
| C03 | 73,119 | alteração parcial |
| C04 | 73 | inativação parcial |
| C05 | 77–78 | solicitação inferida |
| C06 | 77–78 | autoridade pendente |
| C07 | 77–79 | saída contextual B07 |
| C08 | 79–80 | consulta inferida |
| C09 | 79–80 | confirmação expressa |
| C10 | 80 | variante parcial C09 |
| C11 | 81 | divergência expressa |
| C12 | 81 | resolução formal; autoridade pendente |
| C13 | 81,115 | execução parcial; sem ajuste automático |
| C14 | 80–81 | encerramento candidato; transição pendente |

Preservar identidade e histórico de eventos, isolamento por Tenant, trânsito sem dupla contagem, disponibilidade sem dupla dedução, separação de efeitos físicos e financeiros. Decisão 20: cobertura complementar DOC-015 §4 e DOC-022 §3; aplicação transversal e confronto oficial pendentes. Não confundir fundamento funcional com autorização. 26 referências adicionais examinadas parcialmente, total acumulado 62/144; 82 restantes. Sem alteração de matriz, código ou documentos oficiais.