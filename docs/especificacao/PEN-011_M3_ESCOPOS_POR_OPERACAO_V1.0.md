# PEN-011 — M3 — Escopos por operação v1.0
Data: 2026-12-06. DEL-46 a DEL-51 aprovadas pelo proprietário.

DEL-46: matriz candidata das cinco operações principais DEC-F1-009 (consulta contextual E0/E1/E2/E3 e S2 restrito; criar, editar, ativar/inativar, imagens/atributos E3/S2). DEL-47: 23 identificadores de rastreabilidade, não PER. DEL-48: compatibilidade candidata. DEL-49: consulta contextual sem equiparar Grupo/Ramo a escopo. DEL-50: administração E3/S2 sem autoridade estrutural central. DEL-51: quinze critérios de aceite.

| Identificador proposto | Operação | E/S candidato |
|---|---|---|
| M3-001 | Consultar catálogo e produtos | Contextual/S2 restrito |
| M3-002 | Criar produto | E3/S2 |
| M3-003 | Editar produto | E3/S2 |
| M3-004 | Ativar produto | E3/S2 |
| M3-005 | Inativar produto | E3/S2 |
| M3-006 | Reativar produto | E3/S2 |
| M3-007 | Descontinuar produto | E3/S2 |
| M3-008 | Arquivar produto | E3/S2 |
| M3-009 | Restaurar produto arquivado | E3/S2 |
| M3-010 | Criar categoria | E3/S2 |
| M3-011 | Alterar categoria | E3/S2 |
| M3-012 | Ativar categoria | E3/S2 |
| M3-013 | Inativar categoria | E3/S2 |
| M3-014 | Reclassificar produto | E3/S2 |
| M3-015 | Administrar imagens | E3/S2 |
| M3-016 | Administrar valores de atributos | E3/S2 |
| M3-017 | Administrar variações | E3/S2 |
| M3-018 | Administrar valores Grupo/Ramo | E3/S2 |
| M3-019 | Associar produto a Grupo/Ramo | E3/S2 |
| M3-020 | Administrar unidades e conversões permitidas | E3/S2 |
| M3-021 | Administrar embalagens e kits | E3/S2 |
| M3-022 | Analisar possíveis duplicidades | E3/S2 |
| M3-023 | Consultar histórico cadastral | E3/S2 |

Compatibilidade candidata: consulta SOL/CS/EST/FIN/AG/AT; criação, edição, estados, categorias, imagens, atributos e variações AG/AT; histórico EST/FIN/AG/AT conforme finalidade. Não exclusividade nem concessão automática. E0/E1 na consulta exigem validação contextual adicional; produto não pertence à identidade. Preservar PER-001, PER-002, PER-020/021/022 e autorização própria de disponibilidade e histórico. Estruturas centrais não delegadas. Unidades e conversões somente dentro das regras centrais.

## Aceite conceitual (não executado)
CT-M3-001: Consulta PER-001 e escopo válido: elegível.

CT-M3-002: Outro Tenant: bloquear.

CT-M3-003: Preço sem PER-002: proteger.

CT-M3-004: Custo sem PER-020: proteger.

CT-M3-005: Margem sem PER-021: proteger.

CT-M3-006: Edição com consulta apenas: bloquear.

CT-M3-007: Ativação com edição apenas: bloquear.

CT-M3-008: Alteração estrutural central por AT ordinário: bloquear.

CT-M3-009: Grupo/Ramo de outro Tenant: bloquear.

CT-M3-010: Grupo/Ramo como concessão automática: bloquear.

CT-M3-011: Pesquisa/filtro com informação protegida: bloquear.

CT-M3-012: Restauração sem autorização específica: bloquear.

CT-M3-013: Alteração incompatível com histórico: bloquear.

CT-M3-014: Escopo obrigatório indefinido: bloquear.

CT-M3-015: Edição cadastral para alterar preço: bloquear.

Referências: DEC-F1-009 v3.0, adendos DEC-F1-009 e DOC-019, ESP-M3-FCH-001 v0.4, DOC-005 v0.4, DOC-020 harmonização v0.1, DOC-009/016, MAT-036 v1.6, registro fechamento M3 v1.0, mestres 000_1 a 000_4 (RTF de apoio). PEN-010/011 abertas; sem implementação.
