# PEN-011 — M4 — Escopos por operação v1.0
Data: 2026-12-06. DEL-52 a DEL-58 aprovadas pelo proprietário.

DEL-52: matriz E/S candidata das quatro operações DEC-F1-005 e consulta vigente. DEL-53: quinze identificadores de rastreabilidade, não PER. DEL-54: AG/AT proponentes conceituais; aprovação e programação exigem atribuição específica. DEL-55: S2 padrão, S3 histórico condicionado à necessidade e autorização expressa. DEL-56: PER-002 não concede histórico, proposta, aprovação ou programação. DEL-57: nove lacunas vinculadas às pendências existentes. DEL-58: dezoito critérios de aceite.

| Código proposto | Operação | E/S candidato |
|---|---|---|
| M4-001 | Consultar preço vigente | Contextual E0–E3/S2 restrito |
| M4-002 | Criar proposta de preço | E3/S2 |
| M4-003 | Alterar proposta não aprovada | E3/S2 |
| M4-004 | Consultar propostas | E3/S2 |
| M4-005 | Analisar proposta | E3/S2 |
| M4-006 | Aprovar proposta | E3/S2 |
| M4-007 | Rejeitar proposta | E3/S2 |
| M4-008 | Cancelar proposta | E3/S2 |
| M4-009 | Programar vigência | E3/S2 |
| M4-010 | Cancelar condição aprovada ainda não vigente | E3/S2 |
| M4-011 | Propor substituição de condição aprovada | E3/S2 |
| M4-012 | Propor correção de condição vigente | E3/S2 |
| M4-013 | Consultar histórico de preços | E3/S2–S3 condicionado |
| M4-014 | Consultar condições futuras autorizadas | E3/S2 |
| M4-015 | Consultar rastreabilidade comercial | E3/S2–S3 condicionado |

Compatibilidade candidata: consulta SOL/CS/EST/FIN/AG/AT; proposta AG/AT; análise FIN/AG/AT; aprovação e programação autoridade pendente; histórico FIN/AG/AT; correção AG/AT. Não concessão automática. Preservar segregação por identidade, vigência sem conflitos, histórico e preço praticado; transição de vigência controlada, sem presumir ativação manual.

## Lacunas
LAC-M4-001: Proposta — PEN-010

LAC-M4-002: Aprovação — PEN-010

LAC-M4-003: Programação — PEN-010

LAC-M4-004: Cancelamento e correção — PEN-010

LAC-M4-005: Histórico — PEN-010/011

LAC-M4-006: Alçadas — IMPL-044

LAC-M4-007: Dupla autorização — PEN-002

LAC-M4-008: S3 histórico — PEN-011

LAC-M4-009: Consulta contextual — PEN-011

## Aceite conceitual (não executado)
CT-M4-001: PER-002 e escopo válido: elegível

CT-M4-002: Sem PER-002: bloquear

CT-M4-003: Outro Tenant: bloquear

CT-M4-004: Alteração sem autorização: bloquear

CT-M4-005: Proposta preserva preço vigente

CT-M4-006: Autoaprovação: bloquear

CT-M4-007: Aprovador distinto autorizado: elegível

CT-M4-008: Programação sem autorização: bloquear

CT-M4-009: Vigência conflitante: bloquear

CT-M4-010: Rejeição preserva preço vigente

CT-M4-011: Cancelamento autorizado pré-vigência preserva histórico

CT-M4-012: Correção vigente gera novo registro

CT-M4-013: Correção retroativa de pedido: bloquear

CT-M4-014: Custo mediante PER-002: bloquear

CT-M4-015: Histórico sem autorização própria: bloquear

CT-M4-016: Alçada obrigatória indefinida: bloquear

CT-M4-017: Dupla autorização obrigatória incompleta: bloquear

CT-M4-018: Escopo obrigatório inválido: bloquear

Referências: DEC-F1-005, DOC-009/010/011/016/020, PROP-F1-002, MAT-036 v1.6, mestres 000_1 a 000_4 (RTF de apoio). PEN-010/011 abertas; sem implementação.
