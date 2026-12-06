# GESTOQUE — AUD-01 — Rastreabilidade de permissões
Versão 1.0 — 2026-12-06. Deliberações DEL-01 a DEL-05 aprovadas pelo proprietário. Diagnóstico de trabalho, não matriz definitiva.

## Deliberações
1. PER-006 permanece consulta de estoque; não presume acesso a aquisição, recebimento ou custos.
2. PER-007 permanece registro de entrada; não presume autoridade para aquisição, conferência, validação ou resolução de divergências.
3. Autorização e efetivação são distintas, respeitada a segregação aplicável.
4. PER-037 permanece consulta de auditoria, distinta do histórico operacional.
5. Lacunas serão avaliadas individualmente; não ampliar permissões nem criar códigos automaticamente.

## Rastreabilidade preliminar
D = correspondência direta; C = relação candidata, não concessão; L = ausência de correspondência específica identificada.

| Nº | Operação | PER candidato | Classe | Mapa v1.47 decisão |
|---|---|---|---|---|
| 1 | Consultar aquisição | PER-006 | C | 82–84 |
| 2 | Registrar aquisição | — | L | 83–84 |
| 3 | Complementar aquisição | — | L | 84 |
| 4 | Autorizar cancelamento de aquisição | — | L | 91 |
| 5 | Efetivar cancelamento de aquisição | — | L | 91 |
| 6 | Consultar recebimento | PER-006 | C | 85–86 |
| 7 | Registrar chegada física | PER-007 | C | 85–87 |
| 8 | Realizar conferência | PER-007 | C | 87 |
| 9 | Registrar divergência | — | L | 88–89 |
| 10 | Analisar divergência | — | L | 88–89 |
| 11 | Autorizar resolução de divergência | — | L | 88–89 |
| 12 | Realizar reconferência | PER-007 | C | 87–89 |
| 13 | Validar recebimento | PER-007 | C | 87 |
| 14 | Efetivar entrada no estoque | PER-007 | D | 87 |
| 15 | Autorizar cancelamento de recebimento | — | L | 91 (indireta) |
| 16 | Efetivar cancelamento de recebimento | — | L | 91 (indireta) |
| 17 | Registrar doação | PER-007 | C | 99 |
| 18 | Autorizar entrada por doação | — | L | 99–101 |
| 19 | Consultar documentos e evidências | PER-006 / PER-037 | C | 90 |
| 20 | Consultar histórico operacional | PER-006 / PER-037 | C | 90 |

Total: 1 D, 9 C, 10 L. As relações C não ampliam o significado dos códigos. PER-020, 023, 024, 025 e 026 não substituem as operações ordinárias.

## Confronto documental
DOC-015: origens e movimentos de estoque; DOC-021: aquisição distinta do saldo e preservação de custo; DOC-022: aquisição, chegada, conferência e entrada distintas; DOC-023: preservação do custo histórico; DOC-024 §§20–21: divergência e recebimento parcial, preservação da aquisição; DOC-025: divergência e ajuste de inventário não intercambiáveis; DOC-026: integração financeira independente. Mapa v1.47 decisões 82–91 e 99–101. MAT-036 v1.5 e registro de alçadas v1.0. Mestres consultados em RTF na auditoria anterior; nesta rodada presença confirmada. TXT usados apenas como apoio de leitura, não fontes oficiais; PDFs não verificados integralmente. DOC-022 revisão de trabalho v0.5 consultada. A classificação permanece preliminar até validação integral e individual das fontes oficiais.

## Limites
AUD-01 diagnóstico e deliberações registrados; resolução das lacunas permanece aberta. AUD-02 a AUD-05 e PEN-010 permanecem abertos. Sem criação de PER, alteração de mestres, código ou autorização de implementação.
