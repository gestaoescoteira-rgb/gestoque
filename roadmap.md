# Roadmap do GESTOQUE

Espelho de acompanhamento do **Roadmap Mestre de Desenvolvimento V1.0** (`docs/mestre/000_2`), lido junto com a Matriz Operacional de Implementação (`docs/mestre/000_3`). Em caso de divergência, vale o documento mestre. Este arquivo só registra o andamento; não cria regra nem fase.

**Estado de acompanhamento:** baseline documental identificada · entregas documentais F0-CTL-001 a F0-CTL-008 publicadas/aprovadas conforme detalhamento abaixo · F0-CTL-005 e DEC-F0-002 revisados na versão 1.1; M-GOV-001 e F0-CTL-007/F0-CTL-008 harmonizados em revisão 1.1 · evidências operacionais anteriores dispensadas para a abertura da nova F1 por DEC-F0-003 · Gate F0 excepcionalmente dispensado como condição prévia, sem encerramento operacional integral · F1 autorizada para início · versão atualmente publicada no Lovable reconhecida como Produção em estado técnico, sem autorização para operação institucional plena.

**Regras de execução:** uma fase só começa quando o gate da anterior foi atendido; o roadmap não é autorização automática; cada ciclo segue Contexto → Escopo → Requisitos → Restrições → Implementação → Teste → Evidência → Homologação; nada de solução provisória silenciosa.

## F0 — Governança e Preparação (controles residuais em acompanhamento; dispensa excepcional para abertura da F1)

**Leitura do checklist:** os itens marcados como concluídos indicam que a entrega documental correspondente foi aprovada/publicada. Isso **não** declara, por si só, o encerramento operacional do controle nem a aprovação do Gate F0.

- [x] F0.1 Baseline documental identificada: quatro documentos mestres oficiais em PDF, cópias DOCX de trabalho, especificações e registros institucionais, conforme hierarquia do REG-F0-001.
- [x] Fontes oficiais definidas: notificações = DOC-035; busca/filtros = DOC-036; DOC-037 não existe.
- [x] F0.2 Registro das decisões confirmadas — controle normativo F0-CTL-002; [registro operacional publicado](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/F0-CTL-004_REGISTRO_DE_DECISOES_CONFIRMADAS.md).
- [x] F0.3 Registro das pendências — controle normativo F0-CTL-003; [registro operacional publicado, versão 1.1](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/F0-CTL-005_REGISTRO_DE_PENDENCIAS.md).
- [x] F0.4 Governança G0–G4 — M-GOV-001 [aprovado pelo proprietário; Adendo de Revisão 1.1](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/especificacao/M-GOV-001_ADENDO_REVISAO_1.1.md) (arquivos-base PDF/DOCX/RTF v1.0 preservados); controle normativo F0-CTL-004. O encerramento operacional permanece condicionado aos critérios e evidências do próprio M-GOV-001 e do REG-F0-001.
- [x] F0.5 Modelo de ambientes — especificação aprovada e publicada, versão 1.1: [F0-CTL-005](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/F0-CTL-005_ESPECIFICACAO_DO_MODELO_DE_AMBIENTES.md). A DEC-F0-002 foi revisada no [REG-F0-001, versão 1.2](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/especificacao/REG-F0-001%20-%20REGISTRO%20INSTITUCIONAL%20DE%20DECIS%C3%95ES%20E%20PEND%C3%8ANCIAS%20-%20F0.md): dois ambientes operacionais (Desenvolvimento e Produção); Homologação formal ocorre no ambiente de Desenvolvimento do Lovable, sob responsabilidade exclusiva do proprietário; publicação em Produção é manual e exclusiva do proprietário. A versão atualmente publicada está tecnicamente em Produção até nova publicação.
- [x] F0.6 Controle de mudanças — procedimento aprovado e publicado: [F0-CTL-006](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/F0-CTL-006_PROCEDIMENTO_DE_CONTROLE_DE_MUDANCAS.md). A aplicação operacional em mudanças reais ainda precisa ser evidenciada.
- [x] F0.7 Controle de versões — procedimento aprovado e publicado: [F0-CTL-007 v1.1](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/F0-CTL-007_PROCEDIMENTO_DE_CONTROLE_DE_VERSOES.md). O modelo de Registro de Versões e Publicações foi publicado e o primeiro registro, [VER-2026-001](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/VER-2026-001_REGISTRO_INICIAL_DE_VERSAO_E_PUBLICACAO.md), foi emitido. O commit efetivamente publicado em Produção e a rastreabilidade entre homologação e publicação ainda não foram comprovados.
- [x] F0.8 Critérios de passagem — procedimento aprovado e publicado; documento canônico: [F0-CTL-008 v1.1](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/F0-CTL-008_PROCEDIMENTO_DE_CRITERIOS_DE_PASSAGEM_E_ENCERRAMENTO_DA_F0.md). A avaliação final do Gate F0 e sua homologação pelo proprietário permanecem pendentes.

**Correspondência de identificadores:** os códigos presentes nos nomes dos arquivos históricos de F0.2 e F0.3 são identificadores legados de publicação. A numeração normativa é a definida na seção 7 do REG-F0-001. A correspondência está registrada no [repositório de desenvolvimento](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/REGISTRO_DE_CORRESPONDENCIA_CONTROLES_F0.md).

### Modelos operacionais publicados

Foram disponibilizados modelos institucionais para [Registro de Mudança](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/MODELO_REGISTRO_DE_MUDANCA.md), [Registro de Homologação](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/MODELO_REGISTRO_DE_HOMOLOGACAO.md) e [Registro de Versões e Publicações](https://github.com/gestaoescoteira-rgb/gestoque/blob/main/docs/governanca/MODELO_REGISTRO_DE_VERSOES_E_PUBLICACOES.md). A publicação dos modelos não comprova sua utilização operacional.

### Situação operacional e pendências para o Gate F0

- **F0-CTL-001:** baseline documental identificada; manter a conferência de coerência do índice e das referências oficiais.
- **F0-CTL-004:** aprovação documental do M-GOV-001 reconhecida; permanecem pendentes as evidências de classificação/rastreabilidade dos elementos, aplicação dos controles, verificação dos ambientes, registro das pendências residuais e validação formal dos critérios aplicáveis.
- **F0-CTL-005:** comprovar a identificação e separação de finalidade entre Desenvolvimento e Produção; demonstrar a execução controlada da homologação formal no ambiente de Desenvolvimento do Lovable, com versão identificada e evidências; comprovar que a publicação em Produção depende de comando manual do proprietário. Não se exige ambiente técnico independente de homologação.
- **F0-CTL-006:** demonstrar aplicação do procedimento em mudança real, com registro, análise, aprovação, execução, testes, evidências e homologação quando aplicável.
- **F0-CTL-007:** demonstrar identificação e rastreabilidade de versões, commits, testes, evidências e homologações, sem presumir tecnologia ou estratégia de release ainda não aprovada.
- **F0-CTL-008:** o proprietário dispensou excepcionalmente a avaliação retrospectiva do Gate F0 como condição prévia para esta nova F1, por DEC-F0-003. O encerramento operacional integral dos controles F0 não foi declarado; pendências aplicáveis permanecem em acompanhamento prospectivo.

**Gate F0:** excepcionalmente dispensado como condição prévia para o início da nova F1, por decisão expressa do proprietário registrada na [DEC-F0-003](docs/especificacao/DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md). A dispensa não declara encerramento operacional integral dos controles F0 nem presume evidências inexistentes. As pendências e controles aplicáveis permanecem em acompanhamento prospectivo. **F1 autorizada para início.** A versão atualmente publicada no Lovable continua tecnicamente em Produção, conforme DEC-F0-002 revisada; esta autorização não aprova operação institucional plena nem determina nova publicação.


**Atualização documental — 2026-12-03:** este espelho foi ajustado à revisão aprovada da DEC-F0-002 e do F0-CTL-005 v1.1. A Homologação é etapa formal no ambiente de Desenvolvimento do Lovable; Produção corresponde à versão publicada manualmente pelo proprietário. Esta atualização não declara encerramento operacional integral da F0; a abertura da F1 foi autorizada separadamente pela DEC-F0-003.

## Preparação da F1 (item 27 do Roadmap Mestre)

- [ ] I — Matriz de Entidades da primeira versão
- [ ] II — Matriz definitiva de Perfis e Permissões (MAT-036 mestre v0.1 preservada; revisão de trabalho v1.6 publicada, ainda não congelada) — validação do responsável do projeto
- [ ] III — Matriz de Estados (estado atual → ação → condição → próximo estado → permissão → auditoria)
- [ ] IV — Matriz de Requisitos (requisito → regra → entidade → processo → estado → permissão → teste)
- [ ] V — Backlog da F1 em tarefas controladas

## Atualização de acompanhamento da F1 — 2026-12-09

Este acompanhamento registra a situação da branch de desenvolvimento `f1/auth-profiles-permissions` no commit `3443e4ca2b19eb61b8ae6d4f3965eca64bb9d91f`. O Roadmap Mestre, o backlog controlado e as decisões aprovadas mantêm sua autoridade. O Gate F1 segue sem homologação pelo proprietário.

### F1.1 — Multi-tenancy e estrutura Tenant
- O domínio Tenant e a seleção demonstrativa continuam disponíveis com dados fictícios. O contexto autenticado tem um caminho separado no servidor e exige vínculo ativo e vigente com o Tenant solicitado.
- O repositório contém adaptadores PostgreSQL para vínculos Tenant, reservas e saldos de estoque. Há testes integrados de isolamento e recusa de acesso cruzado nos caminhos implementados. A comprovação se limita aos cenários e ao ambiente de testes.

### F1.4 — Identidade e vínculos
- O Worker encaminha `POST /api/tenant-context` ao serviço de contexto autenticado. O backend valida um token Bearer com Supabase Auth e consulta o vínculo da identidade no PostgreSQL. O cliente solicita o Tenant e o servidor determina se o vínculo permite estabelecer esse contexto.
- F1.4 / IMPL-008 — Implementado o recorte de cadastro, convites, associação, onboarding, ativação, revalidação, suspensão, inativação, reativação, credenciais, sessões e auditoria. O publicador independente entrega a referência ao painel sem executar a decisão. O backend exige autenticação e revalida a operação no PostgreSQL. Perfis e concessões continuam independentes.
- Encerramento técnico limitado ao código testado. Permanecem pendentes configuração externa, homologação pelo proprietário e critérios do Gate F1. Ver BACKLOG-F1-001 §5.5.

### F1.5 — Perfis, permissões e escopos
- O catálogo ordinário foi aprovado pela DEC-F1-004 (PEN-009). O backend tem persistência de perfis por vínculo e concessões explícitas por operação e par E/S, com verificações de vigência e revogação. PEN-002, PEN-003, PEN-010 e PEN-011 permanecem abertas.
- PROP-F1-001 v0.3 e PROP-F1-002 v1.0 orientam o trabalho. A MAT-036 mestre v0.1 está preservada e a revisão de trabalho v1.6 permanece em validação. O CDF1-M1-001 v0.1 registra o inventário preliminar de 30 operações de identidade e acesso.
- **F1-AUTH-04, Etapa 01** — rodada técnica encerrada no limite comprovado. E3/S3 exige uma concessão vigente e não revogada, vinculada à exata linha de reserva. Os demais escopos relacionais seguem bloqueados sem fonte institucional vigente. A persistência auxiliar e os testes com fixtures demonstram os controles de evidência em Desenvolvimento.
- **F1-AUTH-04, Etapa 02** — a avaliação interna de alçadas já usa aprovações e atestações persistidas no mesmo snapshot PostgreSQL. AT-02-006 e os demais critérios ainda dependem, conforme o caso, da definição da transição protegida, do ponto de efetivação e de consumo atômico, das alçadas, condições e identidades incompatíveis aplicáveis. `requireOperationAuthorization()` continua negando operações.
- **Dependências** — F2 para Associado, Grupo/Seção, vínculos e responsabilidades. F4 para Pedido, Item, Solicitante e titularidade. PEN-010/PEN-011 para a definição aplicável por operação, inclusive a necessidade operacional S2 quando ainda não aprovada. [Critérios técnicos da Etapa 02](docs/especificacao/F1-AUTH-04_ETAPA-02_CRITERIOS_DE_FECHAMENTO.md).

### Estado das demais entregas e incrementos independentes
- **F1.1** — IMPL-004 e IMPL-005 permitem ampliar a comprovação de contexto e isolamento nos caminhos existentes, conforme DEC-F1-003. O recorte executável usa a identidade validada e os vínculos já persistidos.
- **F1.2 Root** — sem implementação funcional comprovada. IMPL-006/007 definem identidade e contexto próprios. Fluxos que dependam de poderes ou da relação entre proprietário e Root aguardam a definição aplicável.
- **F1.3 Break-Glass** — PEN-001 formalizada. Designações, custódia e diagnóstico PostgreSQL em âmbito estrutural conforme REG-F0-001 v1.13, §§18.6–18.11, e BACKLOG-F1-001 v2.14, §6.1. Decisão de ativação postergada para F10. Manter negação por padrão e todas as pendências operacionais, sem dispensa de critérios dos Gates. Prosseguir com F1.4.
- **F1.4 Usuários** — IMPL-008 e DEC-F1-003 permitem validar a composição do token e do vínculo já implementados. Os demais fluxos dependem das especificações e autorizações aplicáveis ao ciclo de acesso. Em 2026-12-25, REG-F0-001 v1.14, §19, formaliza a deliberação mínima e autoriza implementação controlada de M1-001/M1-002, somente cadastro e consulta internos sem concessão de acesso. REG-F0-001 v1.16, §§20–20.1, formaliza CONV-01 a CONV-10 para M1-020 a M1-025, incluindo os limites de reenvio e renovação. REG-F0-001 v1.17, §21, define as condições de onboarding, ativação e primeiro acesso em M1-004. REG-F0-001 v1.18, §22, formaliza CICLO-01 a CICLO-08 para M1-005/M1-006. REG-F0-001 v1.19, §23, formaliza CRED-01 a CRED-09 para M1-026 a M1-028. REG-F0-001 v1.20, §24, formaliza VINC-01 a VINC-06 para M1-009. A homologação da F1.4 e o Gate F1 permanecem abertos.
- **F1.5 Perfis e permissões** — PERF-01 a PERF-04 implementadas no recorte M1-012 a M1-019 (BACKLOG-F1-001 v2.24, §§5.6–5.8). As consultas de perfis e concessões exigem vínculo coerente com o contexto. PER-030 e PER-031 ficam restritas a AT/E3/S2 no próprio Tenant. Prosseguir com F1.6 no núcleo de auditoria existente, sem definir retenção ou descarte (PEN-003). A integração operacional segue condicionada às definições por operação em PEN-010/PEN-011 e à segregação aplicável.
- **F1.6 Auditoria** — IMPL-012 consolidado no recorte interno da F1.4/F1.5 pela visão restrita de auditoria da migration 053 (BACKLOG-F1-001 v2.25, §5.9). F1.7 pode validar os fluxos existentes. PEN-003, homologação e critérios de G0 e Gate F1 permanecem pendentes.
- **F1.7 Segurança de acesso** — IMPL-076 cobre o recorte implementado de autenticação, contexto, perfis, escopos, isolamento e revalidação transacional de sessões (migration 054, BACKLOG-F1-001 v2.26, §6.2). Homologação operacional pendente.
- **Gate F1** — não homologado. F2 e os gates seguintes permanecem fechados.

### Preparação do Gate F1
- Consolidar as evidências dos nove grupos de testes e tratar os bloqueios conforme BACKLOG-F1-001 §§10–11. A passagem para F2 exige homologação e decisão formal do proprietário.
- **F1.7 / IMPL-076, com evidência para F1.1 / IMPL-005** — os testes percorrem a rota existente `POST /api/tenant-context`, da entrada no Worker até a consulta de vínculo no PostgreSQL descartável. Cobrem vínculo válido, Tenant alheio e vínculo inativo ou expirado, com provedor de identidade controlado.
- **Requisito e autorização** — DEC-F1-003, §§ 4–6, define validação no servidor e recusa por vínculo inválido ou Tenant divergente. BACKLOG-F1-001, §§ 5.2, 6.2 e 10, prevê segurança e isolamento reproduzíveis. DEC-F0-003, §§ 4–5, autoriza implementação e testes da F1 nos limites aprovados. Esse incremento usa os componentes existentes e independe de F2, F4 e da abertura de permissões operacionais. [DEC-F1-003](docs/especificacao/DEC-F1-003_CONTRATO_INSTITUCIONAL_DE_VINCULO_E_CONTEXTO_TENANT.md) · [Backlog Controlado F1](docs/governanca/BACKLOG_CONTROLADO_F1_FUNDACAO_DA_PLATAFORMA.md) · [DEC-F0-003](docs/especificacao/DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md).

### Registro técnico e validação
- **Base técnica** — [commit 3443e4ca2b19eb61b8ae6d4f3965eca64bb9d91f](https://github.com/gestaoescoteira-rgb/gestoque/commit/3443e4ca2b19eb61b8ae6d4f3965eca64bb9d91f), [CI nº 245 aprovada](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/48429380832). A validação registrou 186 testes Vitest em 29 arquivos, 22 migrations e três scripts SQL em PostgreSQL descartável, além de lint e build. A CI também aprovou o preview do Worker e o empacotamento Wrangler em modo de simulação.
- **TypeScript** — a verificação local da base manteve 48 diagnósticos preexistentes, com zero diagnósticos novos.
- **Persistência e autenticação** — PostgreSQL descartável executa migrations e testes com dados controlados. Supabase Auth é o adaptador presente no código de autenticação. A diretriz institucional para a integração com banco real segue a DEC-F1-001 e as autorizações aplicáveis. A CI nº 245 comprova a execução de teste em banco descartável.
- **Ambientes** — a sincronização com Lovable e a versão efetivamente publicada em Produção requerem evidência própria. A CI e o preview demonstram validação técnica. A homologação operacional permanece sob responsabilidade do proprietário.

## Fases seguintes

| Fase | Entrega | Depende de | Marco | Situação |
| --- | --- | --- | --- | --- |
| F1 | Fundação: Tenant, Root, break-glass, usuários, perfis/permissões/escopo, auditoria, segurança de acesso | F0 — dispensa excepcional DEC-F0-003 | M1 Plataforma Segura | Em desenvolvimento; contexto autenticado e persistência PostgreSQL verificados em testes; autorização operacional bloqueada; Gate F1 sem homologação |
| F2 | Cadastros: associados, vínculos, responsabilidade financeira, seções/ramos, configurações do Tenant | F1 | M2 Base Operacional | Não iniciada |
| F3 | Catálogo, preços, aquisições, estoque, Custo Médio, inventário inicial | F2 | M2 Base Operacional | Não iniciada |
| F4 | Loja e pedidos: pedido multiassociado, aprovação parcial, estados do item, reposição, cancelamento | F3 | M3 Loja Funcional | Não iniciada |
| F5 | Financeiro: obrigação, pagamento, pagamento parcial, pagamento por associado | F4 | M4 Operação Financeira | Não iniciada |
| F6 | Operação comercial: autorização de pagamento posterior, separação, entrega, baixa, venda, conclusão | F5 | M5 Operação Comercial Completa | Não iniciada |
| F7 | Econômico e controle: receita, custos, resultado, inventário, perdas, devoluções, estornos | F6 | M6 Controle Econômico | Não iniciada |
| F8 | Informação: pesquisa, relatórios, exportação, dashboards, notificações, documentos | F4–F7 | M7 Gestão | Não iniciada |
| F9 | Migração das planilhas e integrações | Sistema consolidado | M8 Dados Reais | Não iniciada |
| F10 | Homologação e produção: teste integrado, exceções, segurança, regressão, UAT, Go/No-Go | Todas | M9 Plataforma Operacional | Não iniciada |

## Bloqueios já apontados pelos documentos mestre

Dependem de decisão do responsável do projeto; não resolver por hipótese.

- F1.3 Break-Glass: procedimento institucional formalizado (PEN-001); controles estruturais preservados, designações individuais e homologação pendentes. Decisão de ativação na F10.
- F1.5 Perfis e permissões: matriz definitiva precisa ser validada antes da liberação ampla
- F6.1 Autorização de pagamento posterior: alçada, responsável, validade, limite, revogação, uso
- F6.5 Baixa de estoque: momento formal da baixa
- F7.1 Receita: regra de reconhecimento
- F7.5 Perdas e danos: tratamento econômico
- F8.4 Dashboards: indicadores oficiais
- F9.6 Integrações: sistema externo, contrato, autenticação, eventos, dados, responsabilidades, reconciliação


## Decisão excepcional de abertura da F1 — 2026-12-03

O proprietário autorizou expressamente a nova implementação do GESTOQUE do zero e a abertura da F1 sem avaliação retrospectiva de evidências operacionais de uma implementação anterior. A decisão está formalizada na [DEC-F0-003](docs/especificacao/DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md) e no registro [MUD-2026-001](docs/governanca/MUD-2026-001_REGISTRO_DE_ABERTURA_EXCEPCIONAL_DA_F1.md).

A dispensa do Gate F0 é específica para o início desta nova F1. Não declara os controles operacionais F0 concluídos, não elimina pendências e não flexibiliza fundamentos G0. Os componentes F1 que dependam de decisões pendentes somente poderão avançar após sua formalização. O Gate F1 e a homologação formal pelo proprietário permanecem obrigatórios antes da passagem para F2.


## Atualização de acompanhamento — AUD-05 (06/12/2026)
MAT-036 v1.6 consolidada; 29 deliberações AUD-01 a AUD-05 aprovadas. PEN-002/010/011 abertas; F1.5 em validação parcial. IMPL-044 depende de IMPL-043. Não altera gates nem autoriza implementação. [Registro AUD-05](docs/especificacao/AUD-05_CONTROLE_DE_VERSOES_V1.0.md).
