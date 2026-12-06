# PEN-011 — M2 — Escopos por operação v1.0
Data: 2026-12-06. DEL-40 a DEL-45 aprovadas pelo proprietário.

DEL-40: matriz E/S candidata; DEL-41: compatibilidade funcional preliminar; DEL-42: individualização de oito ações complementares; DEL-43: proteção por finalidade; DEL-44: E0 somente mediante relação validada identidade/Associado; DEL-45: doze critérios de aceite conceitual.

| Operação DEC-F1-008 | E candidato | S candidato | Perfis candidatos |
|---|---|---|---|
| Consultar Associados | E1/E2/E3 | S2 | SOL, CS, EST, FIN, AG, AT |
| Cadastrar | E3 | S2 | AG, AT |
| Alterar | E1/E2/E3 | S2 | CS, AG, AT |
| Inativar | E3 | S2 | AG, AT |
| Consultar histórico | E1/E2/E3 | S2 | CS, FIN, AG, AT |
| Administrar representação | E3 | S2 | AG, AT |

Todas as combinações dependem de compatibilidade do perfil, escopo efetivamente atribuído, finalidade, autorização expressa e vínculo válido. E0 para consulta própria é hipótese condicionada, não equivalência automática. SOL identificação mínima; CS unidade autorizada; EST identificação operacional; FIN finalidade financeira; AG ato administrativo; AT administração autorizada. Campos exatos pendentes.

## Ações complementares
E3/S2 candidato para reativar, analisar duplicidade, consolidar duplicados, conceder, alterar, validar, suspender e encerrar/revogar representação. Não criar PER automaticamente. Preservar DEC-F1-008 §§4–10.

## Aceite conceitual (não executado)
CT-M2-001 consulta vinculado elegível conforme finalidade; 002 sem vínculo bloquear; 003 seção não autorizada bloquear; 004 vínculo vencido bloquear; 005 representação pendente bloquear; 006 autoatribuição bloquear; 007 FIN sem finalidade autorizada bloquear; 008 outro Tenant bloquear; 009 duplicidade encaminhar análise; 010 reativação não restaura vínculo; 011 revogação impede novas operações dependentes; 012 validar cada item do pedido por Associado.

Referências: DEC-F1-008, DOC-016/033, regras de acesso e responsabilidade financeira por Associado, PROP-F1-002, MAT-036 v1.6, mestres 000_1 a 000_4 (RTF de apoio). PEN-010/011 abertas; nenhuma implementação autorizada.
