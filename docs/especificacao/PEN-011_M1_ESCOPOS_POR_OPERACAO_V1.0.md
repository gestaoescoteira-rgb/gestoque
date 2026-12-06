# PEN-011 — M1 — Escopos por operação v1.0
Data: 2026-12-06. DEL-35 a DEL-39 aprovadas pelo proprietário.

DEL-35: E3/S2 candidato para 26 operações administrativas; DEL-36: E0/S0 candidato para quatro pessoais; DEL-37: sem S3 automático; DEL-38: rastreabilidade individual; DEL-39: nove cenários de aceite conceitual.

| Código | Operação (CDF1-M1-002 RTF) | Ator | E | S |
|---|---|---|---|---|
| M1-001 | Consultar identidade | AT | E3 | S2 |
| M1-002 | Criar identidade | AT | E3 | S2 |
| M1-003 | Alterar dados cadastrais da identidade | AT | E3 | S2 |
| M1-004 | Ativar identidade | AT | E3 | S2 |
| M1-005 | Inativar ou suspender identidade | AT | E3 | S2 |
| M1-006 | Reativar identidade | AT | E3 | S2 |
| M1-007 | Consultar vínculos com Tenants | AT | E3 | S2 |
| M1-008 | Conceder vínculo a um Tenant | AT | E3 | S2 |
| M1-009 | Alterar vínculo | AT | E3 | S2 |
| M1-010 | Suspender vínculo | AT | E3 | S2 |
| M1-011 | Revogar vínculo | AT | E3 | S2 |
| M1-012 | Consultar perfis e atribuições vigentes | AT | E3 | S2 |
| M1-013 | Conceder perfil ou responsabilidade | AT | E3 | S2 |
| M1-014 | Alterar perfil ou responsabilidade | AT | E3 | S2 |
| M1-015 | Revogar perfil ou responsabilidade | AT | E3 | S2 |
| M1-016 | Consultar escopos atribuídos | AT | E3 | S2 |
| M1-017 | Conceder escopo | AT | E3 | S2 |
| M1-018 | Alterar escopo | AT | E3 | S2 |
| M1-019 | Revogar escopo | AT | E3 | S2 |
| M1-020 | Criar convite | AT | E3 | S2 |
| M1-021 | Consultar convite | AT | E3 | S2 |
| M1-022 | Reenviar convite | AT | E3 | S2 |
| M1-023 | Renovar convite | AT | E3 | S2 |
| M1-024 | Cancelar convite | AT | E3 | S2 |
| M1-025 | Aceitar convite | Convidado | E0 | S0 |
| M1-026 | Iniciar recuperação de acesso | Titular | E0 | S0 |
| M1-027 | Concluir recuperação de acesso | Titular | E0 | S0 |
| M1-028 | Alterar credenciais | Titular | E0 | S0 |
| M1-029 | Consultar histórico de acesso e atribuições | AT | E3 | S2 |
| M1-030 | Consultar eventos de auditoria de acesso | AT | E3 | S2 |

M1-025 a 027: limites conceituais anteriores à autenticação ou vínculo ativo; não presumir vínculo. M1-026 a 028: AT pode consultar estado operacional conforme reconciliação, sem acesso a credenciais ou recuperação pelo titular. Preservar atores, PER e salvaguardas da RECONCILIACAO_PEN-010_M1_V0.2, inclusive dupla autorização e vedação à autoelevação.

## Aceite conceitual (não executado)
1. AT no próprio Tenant: elegível se demais condições válidas.
2. Vínculo de outro Tenant: bloquear.
3. Autoelevação: bloquear.
4. Consulta de credenciais por AT: bloquear.
5. Recuperação válida pelo titular: elegível após verificações.
6. Convite de terceiro: bloquear.
7. Auditoria de outro Tenant: bloquear.
8. Dupla autorização incompleta: bloquear.
9. Escopo obrigatório ausente/inválido: bloquear.

Referências: CDF1-M1-002 RTF, reconciliação M1 v0.2, DEC-F1-003/004, PROP-F1-002, registro PEN-011 v1.0, MAT-036 v1.6. Não concede acesso, não encerra PEN-011 ou PEN-010, não autoriza implementação.
