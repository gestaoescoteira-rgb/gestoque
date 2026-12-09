# F1-AUTH-04 — Etapa 02: critérios de fechamento
Status: controle técnico de trabalho; não substitui documentos oficiais nem constitui homologação.

Referências: documentos mestres 000_1 a 000_4, DOC-003, DOC-016, DOC-017 e registro PEN-010 (decisões 2.3, 2.5 e 2.6). O confronto integral com os PDFs oficiais permanece pendente.

| Achado | Critério de aceitação | Evidência exigida |
| --- | --- | --- |
| AT-02-004 | Combinações de modalidades conforme operação, sem redução indevida de requisitos | Testes de combinações permitidas e negadas |
| AT-02-002 | Condições verificadas por evidência confiável; exceções com fundamento institucional próprio; ausência de definição bloqueia | Testes positivos e negativos, sem bypass |
| AT-02-005 | Regra e aprovação vinculadas ao tenant, operação, recurso, escopos, estado e limites aplicáveis | Testes de divergência e isolamento |
| AT-02-006 | Persistência e revogação verificadas; concorrência não permite reutilização ou decisão obsoleta | Testes PostgreSQL com transações concorrentes |
| AT-02-001 | Integração segura da avaliação persistida com privilégio mínimo, sem acesso direto indevido | Testes com papel da aplicação e acesso negado |
| AT-02-003 | Cobertura unitária e integrada da avaliação transacional | CI verde no commit de fechamento |

Nenhum achado está encerrado por este registro. Não liberar a função SQL à aplicação antes de comprovar a vinculação ao recurso e os controles de acesso. Não inventar limites, modalidades por operação ou fundamentos excepcionais ausentes da linha base. A segregação completa, o motor central e a integração operacional final permanecem nas etapas subsequentes; a etapa 02 deve comprovar seu contrato de evidências sem antecipar essas entregas.
