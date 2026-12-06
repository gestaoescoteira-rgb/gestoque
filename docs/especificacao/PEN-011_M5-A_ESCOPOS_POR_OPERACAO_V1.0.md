# PEN-011 — M5-A — Escopos por operação v1.0
Data: 2026-12-06. DEL-59 a DEL-65 aprovadas pelo proprietário.

DEL-59: E3/S2 candidato nas vinte operações AUD-02. DEL-60: restrições complementares por Tenant, grupo/seção, localização, produto, variação, lote, inventário, custódia, pedido e Associado quando aplicáveis. DEL-61: E3/S3/AT não concedem autoridade patrimonial irrestrita. DEL-62: grupos M5-A a J. DEL-63: compatibilidade candidata, sem concessão. DEL-64: preservar dez lacunas PER, nove relações condicionais e oito lacunas documentais. DEL-65: dezesseis critérios de aceite.

| Nº | Operação | Principal | Complementar | E/S candidato |
|---|---|---|---|---|
| 1 | Consultar aquisição | EST | FIN, AG | E3/S2 |
| 2 | Registrar aquisição | EST | AG | E3/S2 |
| 3 | Complementar aquisição | EST | FIN, AG conforme dados | E3/S2 |
| 4 | Autorizar cancelamento de aquisição | AG | FIN se efeitos financeiros | E3/S2 |
| 5 | Efetivar cancelamento de aquisição | EST | FIN quanto aos efeitos financeiros | E3/S2 |
| 6 | Consultar recebimento | EST | AG, FIN | E3/S2 |
| 7 | Registrar chegada física | EST | — | E3/S2 |
| 8 | Realizar conferência | EST | — | E3/S2 |
| 9 | Registrar divergência | EST | — | E3/S2 |
| 10 | Analisar divergência | EST | FIN, AG | E3/S2 |
| 11 | Autorizar resolução de divergência | AG | FIN, EST conforme natureza | E3/S2 |
| 12 | Realizar reconferência | EST | — | E3/S2 |
| 13 | Validar recebimento | EST | — | E3/S2 |
| 14 | Efetivar entrada no estoque | EST | — | E3/S2 |
| 15 | Autorizar cancelamento de recebimento | AG | FIN quando aplicável | E3/S2 |
| 16 | Efetivar cancelamento de recebimento | EST | FIN quanto aos efeitos financeiros | E3/S2 |
| 17 | Registrar doação | EST | AG | E3/S2 |
| 18 | Autorizar entrada por doação | AG | EST, FIN quando aplicável | E3/S2 |
| 19 | Consultar documentos e evidências | EST | FIN, AG | E3/S2 |
| 20 | Consultar histórico operacional | EST | FIN, AG | E3/S2 |

Grupos: A aquisição/recebimento; B saldos/movimentações; C localizações/transferências; D reservas/alocações; E guarda/custódia; F inventário/conciliação; G ajustes/correções; H perdas/danos/devoluções; I ocorrências/investigações; J histórico/rastreabilidade. E3/S2 referência, D E1/E2/E3 contextual, J S3 condicionado. Compatibilidade candidata: consulta CS/EST/AG/AT; movimentação e transferência EST/AG; inventário EST/AG/AT; ajustes e perdas EST/FIN/AG; histórico EST/FIN/AG/AT, sempre por capacidade específica. FIN sem autoridade física automática, AT sem autoridade patrimonial automática. Preservar AUD-01 a 04 e PER-006/007/008/023/024/025/026, fronteiras PER-020/037.

## Aceite conceitual (não executado)
CT-M5-001: Consulta autorizada: elegível

CT-M5-002: Outro Tenant: bloquear

CT-M5-003: Localização não autorizada: bloquear

CT-M5-004: Entrada com consulta apenas: bloquear

CT-M5-005: Entrada antes de validação: bloquear

CT-M5-006: Ajuste automático por divergência: bloquear

CT-M5-007: Cancelamento pelo próprio autorizador/executor: bloquear

CT-M5-008: Doação sem autorização: bloquear

CT-M5-009: FIN altera quantidade sem autorização: bloquear

CT-M5-010: Custo via PER-006: proteger

CT-M5-011: AT movimenta sem autorização: bloquear

CT-M5-012: Variação incorreta: bloquear

CT-M5-013: Edição direta de movimento confirmado: bloquear

CT-M5-014: Alçada indefinida: bloquear

CT-M5-015: Segregação obrigatória ausente: bloquear

CT-M5-016: Escopo obrigatório inválido: bloquear

Referências: AUD-01 a 04, MAT-036 v1.6, DOC-009/015/021/022/025, Mapa v1.47, mestres RTF de apoio. PEN-010/011 abertas. Sem implementação.
