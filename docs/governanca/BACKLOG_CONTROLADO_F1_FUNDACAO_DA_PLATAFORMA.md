# GESTOQUE — Backlog Controlado da F1: Fundação da Plataforma

**Identificador:** BACKLOG-F1-001  
**Versão:** 2.28<br>
**Status:** Publicado — artefato de planejamento subordinado aos documentos mestres  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Consolidação de escopo, dependências, critérios de aceite, testes e rastreabilidade  
**Autoridade:** Subordinado ao Documento Mestre de Requisitos, ao Roadmap Mestre, à Matriz Operacional de Implementação, à Matriz de Perfis e às especificações oficiais aplicáveis.

---

## 1. Finalidade

Este documento consolida o backlog controlado da F1 — Fundação da Plataforma, relacionando as entregas do Roadmap Mestre aos identificadores da Matriz Operacional, às especificações DOC-001 a DOC-042, às decisões e às pendências registradas.

Seu objetivo é orientar a preparação, a futura especificação detalhada, a implementação controlada e a avaliação do Gate F1, preservando a autoridade das fontes documentais.

Este backlog **não substitui** os documentos mestres ou as especificações de origem, não cria decisões arquiteturais, não resolve pendências por inferência. A autorização excepcional de início da F1 foi concedida pelo proprietário por meio da DEC-F0-003, registrada no REG-F0-001 v1.3.

## 2. Condição institucional de início

A regra geral do Roadmap Mestre e do F0-CTL-008 condiciona a F1 à passagem do Gate F0. Para esta nova implementação construída do zero, o proprietário concedeu autorização excepcional expressa por meio da DEC-F0-003, dispensando a avaliação retrospectiva de evidências de uma implementação anterior. A dispensa não declara o encerramento operacional integral dos controles F0.

A publicação deste backlog não representa:
- declaração de encerramento operacional integral dos controles F0;
- aprovação automática da F1 ou de suas entregas;
- aprovação automática de perfis, permissões, escopos ou mecanismos técnicos;
- autorização para alterar o código da aplicação;
- homologação ou publicação de uma versão funcional.

A F1 está autorizada para início conforme DEC-F0-003. Os controles operacionais remanescentes da F0 continuam registrados e não são declarados concluídos por esta autorização.

## 3. Fontes e hierarquia documental

### 3.1 Documentos mestres

- Documento Mestre de Requisitos v1.0 — baseline aprovada para desenvolvimento controlado.
- Roadmap Mestre de Desenvolvimento v1.0 — sequência de fases, entregas e critérios de passagem.
- Matriz Operacional de Implementação v1.0 — identificadores IMPL, classificação, prioridade, dependências e gate.
- Matriz de Perfis v1.0 — matriz conceitual de perfis, permissões, escopos, responsabilidades e restrições.

Os PDFs mestres são as fontes oficiais. Cópias DOCX/RTF são utilizadas como apoio à leitura e ao trabalho documental, sem autoridade independente.

### 3.2 Especificações principais

- DOC-001 — Descoberta e Requisitos.
- DOC-003 — Requisitos Funcionais, Regras de Negócio e Matriz de Autoridade.
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso.
- DOC-034 — Arquitetura de Convites, Onboarding, Recuperação de Acesso e Gestão de Credenciais.
- DOC-041 — Arquitetura de Confiabilidade, Idempotência, Falhas, Retentativas e Reconciliação.
- DOC-042 — Arquitetura de Backup, Recuperação, Continuidade e Resiliência.
- FECHAMENTO DA REVISÃO ARQUITETURAL DOC-001 a DOC-042.
- REG-F0-001 — Registro Institucional de Decisões e Pendências — F0.
- M-GOV-001 e Adendo de Revisão 1.1.
- F0-CTL-008 — Procedimento de Critérios de Passagem e Encerramento da F0.

Em caso de divergência, prevalecem as fontes oficiais conforme a hierarquia documental estabelecida no REG-F0-001 e no índice institucional.

## 4. Escopo oficial da F1

O Roadmap Mestre organiza a fase nas seguintes entregas:

| Entrega | Escopo normativo |
|---|---|
| F1.1 — Multi-tenancy | Tenant, identificação, isolamento, contexto de Tenant e controle estrutural |
| F1.2 — Root | Identidade Root, administração global, acesso aos Tenants, contexto, preservação da identidade real e auditoria do contexto assumido |
| F1.3 — Break-Glass | Procedimento institucional formalizado na PEN-001; designações conforme §6.1, sem ativação |
| F1.4 — Usuários | Identidade, convite, ativação, suspensão, inativação, recuperação e ciclo de vida |
| F1.5 — Perfis e permissões | Estrutura de perfil, permissão e escopo; matriz definitiva validada antes da liberação ampla |
| F1.6 — Auditoria | Eventos, identidade, Tenant, entidade, ação, resultado e histórico |
| F1.7 — Segurança de acesso | Validar autenticação, autorização, escopo, acesso direto, URLs, consultas e exportações |

F1.7 é uma entrega de validação transversal. Não constitui módulo independente nem recebe identificador IMPL novo neste documento.

### 4.1 Atualização de acompanhamento — fechamento documental do domínio M3

Em 2026-12-05 foi concluído o fechamento documental do domínio funcional M3 — Catálogo, conforme o [Registro de Fechamento Documental M3 v1.0](../especificacao/REGISTRO_FECHAMENTO_DOCUMENTAL_M3_CATALOGO_V1.0.md). O acompanhamento no Roadmap Mestre está registrado no [Adendo ao Roadmap Mestre — Fechamento documental M3 v0.1](ADENDO_ROADMAP_MESTRE_FECHAMENTO_DOCUMENTAL_M3_V0.1.md).

O fechamento documental abrange o domínio cadastral e sua integração conceitual com o estoque. Não encerra o fluxo operacional de estoque, PEN-010, PEN-011 ou a arquitetura geral de parametrização multi-Tenant. Também não representa implementação, homologação ou liberação de fase.

**Distinção obrigatória:** M3 — Catálogo é o domínio funcional tratado documentalmente na F1; não se confunde com o MARCO M3 — Loja Funcional do Roadmap Mestre. O MARCO M2 — Base Operacional também não é declarado concluído, pois inclui estoque e outros componentes além do Catálogo.


## 5. Backlog normativo — identificadores IMPL

Os identificadores, classificações, prioridades, dependências e gates abaixo reproduzem a Matriz Operacional de Implementação. Não são reclassificados por este backlog.

| ID oficial | Componente | Classificação | Prioridade | Dependência oficial | Gate |
|---|---|---:|---:|---|---|
| IMPL-004 | Tenant | C | P0 | F0 | F1 |
| IMPL-005 | Isolamento Tenant | C/G0 | P0 | IMPL-004 | F1 |
| IMPL-006 | Root | C/G0 | P0 | IMPL-004 | F1 |
| IMPL-007 | Contexto Root/Tenant | C | P0 | IMPL-006 | F1 |
| IMPL-008 | Usuários | A | P0 | IMPL-004 | F1 |
| IMPL-009 | Perfis | P | P0 | IMPL-008 | F1 |
| IMPL-010 | Permissões | P | P0 | IMPL-009 | F1 |
| IMPL-011 | Escopos | P | P0 | IMPL-010 | F1 |
| IMPL-012 | Auditoria | C/G0 | P0 | IMPL-004 | F1 |

### 5.1 IMPL-004 — Tenant

**Entrega relacionada:** F1.1.

**Escopo:** representar o Tenant e seu contexto institucional, permitindo identificar a organização à qual pertencem os dados e operações aplicáveis.

**Critérios de aceite para detalhamento e teste:**
1. O contexto de Tenant é identificado nas operações em que se aplica.
2. Dados e operações mantêm associação consistente ao Tenant.
3. A ausência ou ambiguidade do contexto não resulta em acesso liberado por padrão.
4. O contexto utilizado pode ser rastreado nas operações relevantes.

### 5.2 IMPL-005 — Isolamento Tenant

**Entrega relacionada:** F1.1. **Elemento G0.**

**Escopo:** assegurar isolamento estrutural entre Tenants, conforme DEC-001 e os documentos de arquitetura.

**Critérios de aceite para detalhamento e teste:**
1. Um Tenant não acessa dados de outro por consultas ordinárias.
2. Acesso direto, URLs, filtros, operações e exportações não contornam o isolamento.
3. Tentativas de acesso cruzado são negadas.
4. A proteção não depende exclusivamente da interface visual.
5. As verificações de isolamento produzem evidências reproduzíveis.

### 5.3 IMPL-006 — Root

**Entrega relacionada:** F1.2. **Elemento G0.**

**Escopo:** identidade própria da plataforma e autoridade global nos limites definidos pela arquitetura.

**Critérios de aceite para detalhamento e teste:**
1. A identidade Root é distinta das identidades de usuários de Tenant.
2. A atuação global é identificável e auditável.
3. A existência de autoridade global não elimina controles, justificativas ou restrições aplicáveis.
4. Root não é convertido em perfil operacional cotidiano de Tenant por conveniência técnica.

### 5.4 IMPL-007 — Contexto Root/Tenant

**Entrega relacionada:** F1.2.

**Escopo:** permitir o contexto de atuação do Root em Tenant sem perder a identificação da identidade real da plataforma.

**Critérios de aceite para detalhamento e teste:**
1. O Tenant em contexto é identificável.
2. A identidade real do Root permanece preservada.
3. A operação executada no contexto é rastreável.
4. O contexto não amplia permissões além das autorizadas.
5. O registro de auditoria permite distinguir atuação global e atuação em contexto de Tenant.

### 5.5 IMPL-008 — Usuários

**Entrega relacionada:** F1.4.

**Escopo:** ciclo de vida de identidade e acesso, respeitando DOC-033 e DOC-034.

**Abrangência conceitual:**
- identidade e cadastro;
- convite, aceite e onboarding;
- ativação e primeiro acesso;
- suspensão, inativação, reativação e encerramento de acesso;
- recuperação de acesso e gestão de credenciais;
- sessões e autenticação, conforme parâmetros formalmente definidos;
- vínculos com Tenant e contexto ativo;
- preservação do histórico e auditoria.

**Critérios de aceite para detalhamento e teste:**
1. User não se confunde com Associated, Requestor ou Financial Responsible.
2. Identidade, autenticação, autorização e escopo permanecem dimensões distintas.
3. O ciclo de vida do acesso é rastreável.
4. Suspensão ou inativação não apaga o histórico.
5. O contexto de Tenant respeita o isolamento.
6. Convites e recuperação seguem regras aprovadas, sem presumir fornecedor ou mecanismo técnico.

DOC-033 e DOC-034 permanecem conceituais/em validação; seus princípios orientam o detalhamento, mas não autorizam decisões técnicas não aprovadas.

**Deliberação de 2026-12-25 — cadastro institucional.** REG-F0-001 v1.14, §19, formaliza as cinco definições aprovadas e autoriza a implementação controlada de M1-001/M1-002. O recorte inicial é estrutural e interno: cadastro e consulta rastreáveis, sem acesso operacional, ativação, vínculo ou concessão automática. Preservar PER-030/E3/S2 candidato, atores e salvaguardas da reconciliação M1 v0.2, sem transformar o perfil em permissão. Convites, ativação, gestão de vínculos, credenciais, sessões, regras de duplicidade por pessoa e demais condições de autorização permanecem pendentes. Sem alteração de main, produção ou Gate F1.

**Convites institucionais — 2026-12-25.** Aplicar CONV-01 a CONV-10 do REG-F0-001 v1.16, §§20–20.1, em M1-020 a M1-025. Limitar a três reenvios por convite com intervalo mínimo de 30 minutos e uma renovação de até 72 horas, sem reiniciar a contagem. Aceite não ativa identidade nem concede vínculo.

**Onboarding e ativação — 2026-12-25.** Aplicar o REG-F0-001 v1.17, §21, em M1-004. Comprovar os requisitos do onboarding, a autorização administrativa individual e a validade das evidências no primeiro acesso. Auditar decisões, recusas e transições sem atribuir privilégios automáticos.

**Ciclo de acesso — 2026-12-25.** Aplicar CICLO-01 a CICLO-08 do REG-F0-001 v1.18, §22, em M1-005/M1-006. Isolar o bloqueio e a invalidação de sessões por Tenant, revalidar operações pendentes e impedir a restauração automática de privilégios.

**Credenciais — 2026-12-25.** Aplicar CRED-01 a CRED-09 do REG-F0-001 v1.19, §23, em M1-026 a M1-028. Verificar compatibilidade com Supabase Auth, uso único, limites, sessões e auditoria sem segredos.

**Vínculo — 2026-12-25.** Aplicar VINC-01 a VINC-06 do REG-F0-001 v1.20, §24, em M1-009. Exigir decisão independente PER-031/E3/S2 e revalidar as evidências sem restaurar privilégios.

**Consolidação técnica da F1.4 — v2.22.** O painel institucional integra os fluxos acima, mantendo User separado das demais entidades, a autorização independente da autenticação e a invalidação de sessões por Tenant. Suspensão e inativação preservam o histórico. A reativação não restaura perfis. A CI #315 cobre a base até a migration 050.

O publicador independente executa `node --experimental-strip-types scripts/publish-identity.ts` com conexão PostgreSQL TLS em `IDENTITY_PUBLISHER_DATABASE_URL` e entrada JSON com `category` e `document` pelo canal de entrada padrão. Para atos e decisões de vínculo, encaminha o caminho relativo do recibo ao ator pelo canal institucional. O painel exige confirmação explícita e o servidor verifica a referência. A credencial do publicador permanece fora do Worker.

O encerramento do desenvolvimento nesse recorte não comprova a configuração dos serviços, a entrega real de convites, a homologação das transições, sessões e auditoria ou o cumprimento do Gate F1.

### 5.6 IMPL-009 — Perfis

**Entrega relacionada:** F1.5.

**Escopo:** estruturar perfis e funções sem presumir que cada perfil conceitual corresponda necessariamente a um papel técnico único.

**Critérios de aceite para detalhamento e teste:**
1. O catálogo definitivo é validado.
2. A atribuição de perfil é rastreável.
3. Perfil não equivale a permissão irrestrita.
4. Alterações de perfil preservam histórico.
5. A matriz é aprovada antes da liberação ampla.

### 5.7 IMPL-010 — Permissões

**Entrega relacionada:** F1.5.

**Escopo:** estruturar permissões por operação e contexto, conforme a matriz aprovada.

**Critérios de aceite para detalhamento e teste:**
1. Operações relevantes possuem autorização identificável.
2. Permissão é distinta de perfil, escopo, responsabilidade e estado operacional.
3. A autorização é aplicada também no processamento e acesso aos dados, não apenas na interface.
4. A incerteza de autorização não libera automaticamente a operação.

### 5.8 IMPL-011 — Escopos

**Entrega relacionada:** F1.5.

**Escopo:** aplicar limites de atuação sobre registros, associados, grupos, Tenants e plataforma, conforme a matriz validada.

**Critérios de aceite para detalhamento e teste:**
1. A atribuição de escopo é validada por perfil e operação.
2. Escopo não cria permissão inexistente.
3. Consultas, URLs e exportações respeitam o escopo.
4. E0–E4 e S0–S4 não são tratados como escalas equivalentes.

**F1.5 — v2.23.** Aplicar PERF-01 a PERF-04 do REG-F0-001 v1.21, §25, a M1-012–019. As competências são específicas e a dupla autorização incide nos casos deliberados. Permanecem abertos os recortes pendentes de PEN-002, PEN-010 e PEN-011.

**Consolidação F1.5 — v2.24.** IMPL-009 preserva o catálogo ordinário e o histórico de atribuições. IMPL-010 e IMPL-011 integram M1-012 a M1-019 mediante instrumentos independentes (migration 052). Na leitura de perfis e concessões, exigir coerência entre identidade, vínculo e Tenant. Para PER-030 e PER-031, a avaliação interna e a leitura da concessão exigem AT no próprio Tenant e E3/S2, sem presumir autorização de execução. Não estender esses pares a outras operações. A matriz de M1 não implementa por si só transições de negócio ausentes.

A homologação requer configuração dos publicadores e atos reais. A liberação ampla depende das decisões residuais de dupla autorização, da matriz definitiva e dos pares por operação. A Etapa 02 permanece aberta. IMPL-012 pode prosseguir no núcleo existente, preservando PEN-003 e os Gates.

### 5.9 IMPL-012 — Auditoria

**Entrega relacionada:** F1.6. **Elemento G0.**

**Escopo:** núcleo de auditoria com eventos, identidade, Tenant, entidade, ação, resultado e histórico.

**Critérios de aceite para detalhamento e teste:**
1. Operações relevantes registram autoria, contexto e resultado.
2. A identidade real é preservada, inclusive na atuação Root/Tenant.
3. Eventos relevantes permitem rastreabilidade da operação.
4. O histórico não é apagado ou reescrito silenciosamente.
5. A proteção e retenção observam a política que vier a ser formalizada.

A política de retenção e proteção permanece pendente em PEN-003.

**Consolidação técnica F1.6 — v2.25.** A migration 053 reúne o núcleo de contexto e Break-Glass e os históricos da F1.4/F1.5 em `gestoque_stock.audit_history`. A chave é o par origem e identificador do evento. A visão usa os privilégios do consultante e não concede leitura à aplicação. Publicação institucional, decisão, execução e confirmação externa são fatos distintos. A recuperação sem identidade comprovada não atribui autoria ao titular. Os eventos globais não recebem Tenant presumido.

A correlação de novas admissões usa a transação de origem. Não se reescrevem registros anteriores nem se presume correspondência retrospectiva. Permanecem pendentes a política da PEN-003, a configuração externa e a homologação. A validação transversal da F1.7 pode prosseguir nas superfícies existentes.

## 6. Entregas sem identificador IMPL próprio

### 6.1 F1.3 — Break-Glass

A Matriz de Perfis identifica o conceito Break-Glass como estrutura excepcional (P-09, C/A), e os registros de decisões confirmam sua existência como mecanismo separado. O procedimento operacional foi aprovado pelo proprietário e formalizado em 2026-12-24 na [seção 18 do REG-F0-001 v1.7](../especificacao/REG-F0-001%20-%20REGISTRO%20INSTITUCIONAL%20DE%20DECIS%C3%95ES%20E%20PEND%C3%8ANCIAS%20-%20F0.md#18-formalização-institucional-do-procedimento-break-glass--pen-001).

**PEN-001 (PEN-F0-001): encerrada exclusivamente quanto à definição institucional.** O registro oficial consolida, sem duplicar a norma neste backlog, os seis requisitos:
- condições de acionamento: incidente crítico comprovado e insuficiência dos meios ordinários;
- autoridade e autorização: dupla aprovação prévia e independente, designações formais, conta de emergência distinta de Root, custódia controlada, identificação real e negação por padrão;
- justificativa e evidências: incidente, justificativa, evidências, contexto, recursos e operações delimitados;
- duração e limites de escopo: máximo de 30 minutos, renovação por nova aprovação dupla, menor privilégio e E4 somente mediante autorização excepcional específica;
- encerramento e revogação: revogação imediata, bloqueio de novas operações, não reutilização e integridade transacional;
- auditoria e revisão posterior: obrigatórias, revisão independente em até 24 horas após o término e proteção/retenção conforme PEN-003.

**Estado de F1.3.** O proprietário postergou para a F10 a decisão de ativação operacional (REG-F0-001 v1.13, §18.11). Preservar os controles implementados e a negação por padrão. Prosseguir na F1.4, sem dispensar critérios dos Gates. Os cinco primeiros incrementos têm evidência técnica nas CIs #276 a #280. O sexto (CI #282) segue DEL-01 a DEL-03 do REG-F0-001 v1.8, §18.6. Exige atos verificáveis, competência designante expressa, associação institucional independente de Root e negação por ausência de prova. O sétimo implementa exclusivamente a infraestrutura de custódia externa, temporária e intermediada com negação, compensação e reconciliação conforme REG-F0-001 v1.9, §18.7 (DEL-04 a DEL-06). O oitavo limita-se à fronteira interna de diagnóstico PostgreSQL conforme DEL-07 (REG-F0-001 v1.10, §18.8), preservando a sondagem ordinária e a negação de acesso excepcional. O nono incremento limita-se à verificação de atos assinados, à comprovação independente de incidentes e à avaliação isolada do OpenBao conforme REG-F0-001 v1.11, §18.9 (DEL-08 a DEL-11). A preparação dos adaptadores de S3, KMS e Grafana e dos ensaios em Oracle Cloud Always Free segue as DEL-12 a DEL-15 do REG-F0-001 v1.12, §18.10. A adoção do OpenBao depende da validação da infraestrutura definitiva e da homologação. Designações individuais, custódia efetiva, ativação e homologação permanecem pendentes. Preservam-se G0 e PEN-002, PEN-003, PEN-010 e PEN-011.

O Break-Glass não substitui Root, recuperação de senha, login administrativo comum ou fluxo ordinário. Não se cria identificador IMPL neste backlog porque a Matriz Operacional não apresenta um identificador próprio para essa entrega.

### 6.2 F1.7 — Segurança de acesso

Entrega transversal do Roadmap Mestre, sem identificador IMPL independente.

A validação deve cobrir:
- autenticação;
- autorização;
- escopo;
- acesso direto;
- URLs;
- consultas;
- exportações;
- tentativas de acesso indevido;
- tentativas de acesso cruzado entre Tenants.

Os testes de segurança são relacionados ao IMPL-076 e devem verificar os componentes e fluxos da F1.

**IMPL-076 — v2.26, 26/12/2026.** A migration 054 revalida a sessão informada pelo Worker no PostgreSQL após a espera por vínculo ou decisão. Confere titular, criação, limite de validade e invalidação do vínculo. A sessão fica protegida contra remoção ou alteração até o fim da transação. Preserva-se o contrato interno anterior de consulta de contexto sem sessão apenas para vínculo sem marco de invalidação.

Em PostgreSQL descartável, aplicar as migrations e depois `db/tests/auth_session_fixture.sql` exclusivamente no banco de CI. Executar os testes integrados de access-management, credentials e tenant-context-worker com provedor controlado. Verificar recusa auditada sem consumo da decisão, concorrência, isolamento, rollback e rejeição de navegação direta e parâmetros de URL nos endpoints administrativos. A homologação deve confirmar a compatibilidade e os privilégios da função em auth.sessions no ambiente autorizado. Não se concede leitura direta à aplicação.

O Gate F1 permanece aberto conforme §§10–11. Preservam-se PEN-002, PEN-003, PEN-010, PEN-011, R-11 e a decisão de ativação do Break-Glass na F10.

## 7. Componentes transversais da Matriz Operacional

| ID oficial | Componente | Classificação | Prioridade | Dependência oficial | Gate |
|---|---|---:|---:|---|---|
| IMPL-065 | Auditoria transversal | C/G0 | P0 | Todos | Todos |
| IMPL-067 | Idempotência | A | P0 | F1 | Todos |
| IMPL-073 | Backup | A | P0 | F1 | F10 |
| IMPL-074 | Recuperação | P | P0 | IMPL-073 | F10 |
| IMPL-076 | Testes de segurança | A | P0 | F1 | Todos |
| IMPL-077 | Testes de regressão | A | P0 | Todas | Todos |
| IMPL-078 | UAT | A | P0 | Gates | Todos |

### 7.1 Regras de interpretação

- **IMPL-065:** auditoria transversal é requisito estrutural aplicável a todas as fases; não se limita à entrega F1.6.
- **IMPL-067:** idempotência é princípio de confiabilidade aplicável desde a F1. DOC-041 não define tecnologia, fornecedor, protocolo ou mecanismo físico. A solução técnica exige especificação própria.
- **IMPL-073:** a Matriz Operacional registra dependência F1 e gate F10. A F1 deve preservar os requisitos arquiteturais de backup, mas isso não significa declarar concluída na F1 a entrega de continuidade e backup prevista para F10.
- **IMPL-074:** recuperação está classificada como P, depende de IMPL-073 e tem gate F10. Não deve ser transformada em critério de encerramento da F1.
- **IMPL-076 e IMPL-077:** testes de segurança e regressão são transversais.
- **IMPL-078:** UAT é aplicável aos gates; a homologação formal permanece sob responsabilidade exclusiva do proprietário.

## 8. Pendências condicionantes

Os identificadores e estados abaixo preservam o Registro de Pendências publicado no repositório de desenvolvimento, observadas as decisões institucionais posteriores expressamente formalizadas no REG-F0-001.

| Pendência | Tema | Situação registrada | Tratamento no backlog F1 |
|---|---|---|---|
| PEN-001 | Procedimento operacional Break-Glass | Encerrada institucionalmente — REG-F0-001 v1.7, §18 | Estrutura preservada, sem ativação ou homologação. Decisão de ativação na F10. Sem liberação funcional por esta formalização |
| PEN-002 | Dupla autorização para ações críticas | Pendente | Definir operações, autoridades e evidências antes de implementar os fluxos que dependam dela |
| PEN-003 | Retenção e proteção da auditoria | Pendente | Formalizar política; requisitos de auditoria devem ser considerados desde a fundação |
| PEN-004 | Congelamento e descongelamento | Pendente — F0 | Permanece no Gate F0; não transferir para F1 |
| PEN-009 | Catálogo definitivo de perfis | Resolvida — catálogo aprovado pela DEC-F1-004 | Catálogo ordinário de seis perfis aprovado; implementação continua sujeita às permissões, escopos e regras aplicáveis |
| PEN-010 | Matriz definitiva de permissões | Validação — em andamento | Regularização PER-005/PER-011 preservada. As 30 operações M1 estão reconciliadas e seus atores/limites foram deliberados; ver RECONCILIACAO_PEN-010_M1_V0.2.md. As deliberações de M2 — Associados (DEC-F1-008), M3 — Catálogo (DEC-F1-009), M4 — Preços (DEC-F1-005), M7 — Pedidos (DEC-F1-006) e M8 — Pagamentos (DEC-F1-007) foram aprovadas e registradas. A MAT-036 revisão de trabalho v1.4 incorpora as deliberações aprovadas de M1, M2, M3 (dezesseis deliberações originais, harmonizadas pelo adendo próprio), M4, M7 e M8, sem constituir matriz definitiva. O domínio funcional M3 — Catálogo foi documentalmente fechado em 2026-12-05, conforme o registro próprio; esse fechamento não encerra PEN-010 nem PEN-011, não cria códigos PER ou permissões e não libera implementação. A especificação técnica ESP-M3-ATR-001 v1.0 consolida os atributos mínimos obrigatórios por família, domínios identificados, composição das variações e classificações especializadas. O subtema técnico de atributos/domínios/composição fica documentalmente especificado; atividades de saneamento cadastral e integração operacional permanecem no Mapa de Pendências. A v0.1 permanece preservada como histórico. Não foram criados códigos PER nem concedidas permissões técnicas. Permanecem pendentes a matriz definitiva para todos os domínios, operações ainda não discriminadas, atribuições finais por perfil, condições/restrições, escopos, alçadas, valores-limite, dupla autorização e segregações remanescentes, além da estrutura/codificação de autorizações distintas de PER-030/PER-031 e ações sem código PER. As deliberações M2 e M3, inclusive o fechamento documental do domínio Catálogo, não encerram PEN-010 nem autorizam implementação. Não presumir concessões. Condiciona o fechamento de IMPL-010 ; atualização AUD-05: MAT-036 v1.6 vigente, 22 deliberações funcionais/documentais AUD-01 a AUD-04 e 7 de regularização AUD-05 aprovadas; dez lacunas PER, nove relações condicionais e oito RAST preliminares permanecem abertas. |
| PEN-011 | Atribuição definitiva dos escopos E0–E4 | Validação | Condiciona o fechamento de IMPL-011; DEL-30 a DEL-34 aprovadas, distribuição E/S preliminar, atribuição M1 candidata aprovada (DEL-35 a DEL-39), M2 candidato aprovado (DEL-40 a DEL-45), M3 candidato aprovado (DEL-46 a DEL-51), M4 candidato aprovado (DEL-52 a DEL-58), M5-A candidato aprovado (DEL-59 a DEL-65), M5-B a J aprovados (DEL-66 a DEL-77), matriz candidata consolidada com 144 referências e 40 critérios; DEL-78 a DEL-82 aprovadas; 150 decisões adicionais classificadas individualmente, reconciliação integral e validação de cobertura pendentes; demais módulos pendentes. |
| PEN-012 | Usuário vinculado a múltiplos Tenants | Possibilidade resolvida pela DEC-F1-002; contrato institucional de vínculo e contexto formalizado pela DEC-F1-003 | Implementação técnica de identidade, vínculo, concessão/revogação, sessão, autorização, escopos e troca de contexto permanece pendente conforme especificações aplicáveis; preservar isolamento |
| PEN-013 | Delegações e responsabilidades | Pendente | Tratar o necessário à F1; demais aspectos podem permanecer para F2 conforme dependências |

PEN-005 a PEN-008 são controles de F0. Seus estados documentais e operacionais devem ser avaliados no Gate F0, sem presumir encerramento pela publicação de procedimentos.

As pendências PEN-014 em diante pertencem predominantemente a F2 e fases posteriores. Não devem ser importadas para o escopo F1 sem dependência demonstrada nos documentos oficiais.

## 9. Distinções arquiteturais obrigatórias

### 9.1 Identidade e autorização

Preservar a separação:

**Identidade ≠ Autenticação ≠ Perfil ≠ Permissão ≠ Vínculo ≠ Escopo ≠ Responsabilidade ≠ Estado operacional.**

Autenticar não autoriza automaticamente qualquer operação. Ter perfil não concede acesso irrestrito.

### 9.2 E0–E4 e S0–S4

- DOC-016 apresenta E0–E4 como níveis conceituais de escopo sobre registros e relações.
- DOC-009 apresenta S0–S4 em sua própria matriz de escopo funcional.

As classificações possuem contextos documentais distintos. Não equiparar níveis de mesmo número nem fundir matrizes sem decisão e especificação.

### 9.3 Proprietário e Root

Conforme DEC-F0-003 §4.1 e REG-F0-001 §26, aprovados em 27/12/2026, não há equivalência automática entre proprietário e Root. IMPL-006 exige ato institucional único vigente, verificável e revogável, vinculado ao UUID autenticado. IMPL-007 limita o ingresso auditado aos Tenants expressamente autorizados. A verificação da própria autoridade global e o ingresso não concedem poderes operacionais implícitos. Não há designação individual ou provisionamento decorrente desta decisão.

### 9.4 Princípios técnicos não são escolhas de tecnologia

Este backlog não escolhe banco de dados, provedor de autenticação, infraestrutura, mecanismo de isolamento, protocolo, solução de auditoria, estratégia de backup ou mecanismo de idempotência. Tais escolhas dependem de especificação e aprovação próprias, respeitando os documentos oficiais.

## 10. Critérios de teste do Gate F1

O Roadmap Mestre exige testes obrigatórios para:

1. isolamento entre Tenants;
2. Root;
3. contexto Root/Tenant;
4. auditoria;
5. usuários;
6. permissões;
7. escopos;
8. tentativas de acesso indevido;
9. tentativas de acesso cruzado entre Tenants.

A matriz de testes deverá vincular cada caso a:
- requisito e documento de origem;
- identificador IMPL;
- decisão aplicável;
- pendência relacionada, quando houver;
- cenário positivo e negativo;
- resultado esperado;
- evidência reproduzível;
- versão submetida a teste;
- resultado e responsável pela execução.

Os critérios de aceite deste backlog são uma estrutura de operacionalização e rastreabilidade. Não substituem requisitos, regras, estados ou critérios específicos dos documentos de origem.

### 10.1 Matriz de prontidão para o Gate F1 — 26/12/2026

Versão técnica candidata [0d80c7211314f7795c7a70cbc93902d47459df7e](https://github.com/gestaoescoteira-rgb/gestoque/commit/0d80c7211314f7795c7a70cbc93902d47459df7e), branch `f1/auth-profiles-permissions`. Evidência comum aos nove grupos: [CI #321](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51959188474), GitHub Actions, 322 testes aprovados em 42 arquivos, PostgreSQL 17 descartável e provedor controlado. As referências anteriores identificam os incrementos aprovados. A coluna de resultado descreve exclusivamente o recorte automatizado. A execução operacional, as ressalvas e a decisão do proprietário cabem no [registro de homologação](MODELO_REGISTRO_DE_HOMOLOGACAO.md), §§2–7.

| Grupo e requisito | Implementação e evidência reproduzível | Resultado técnico e condição externa |
|---|---|---|
| 1. Isolamento (§§5.1–5.2, IMPL-004/005, DEC-F1-003 §6) | F1.1, Worker e PostgreSQL, `tenant-context-worker.integration.test.ts`, #265 e #272 | Contextos válidos separados e vínculo inválido recusado. Homologar com dois Tenants, vínculo duplo e revogação isolada. |
| 2. Root (§5.3, IMPL-006, DEC-F0-003) | F1.2, `root-identity.ts` e fronteira HTTP, #273 | Identidade ordinária admitida pelo caminho ordinário e elevação declarada recusada. Definição G0 formalizada no §9.3. Ver HOM-2026-001 para os limites da comprovação técnica. |
| 3. Contexto Root/Tenant (§5.4, IMPL-007, DEC-F1-003) | F1.2, `authenticated-tenant-context-service.test.ts`, #274 | Contexto ordinário válido aceito, global ou serializado recusado. Atuação positiva de Root em Tenant e auditoria dessa atuação permanecem sem comprovação. |
| 4. Auditoria (§5.9, IMPL-012, PEN-003) | F1.6, migrations 023–025, 027, 029, 032 e 053, #270 e #320 | Autoria e resultados correlacionados, rollback sem evento de sucesso persistente e leitura indevida recusada. Confirmar privilégios, proteção e política institucional. |
| 5. Usuários (§5.5, IMPL-008, REG-F0-001 §§19–24) | F1.4, `credentials.integration.test.ts`, #315, #316 e #321 | Convite, vínculo e sessão válidos exercitados. Recusas por expiração, revogação e reutilização. Requer Auth, entrega protegida, publicadores e configuração da 054. |
| 6. Permissões (§§5.6–5.7, IMPL-009/010, DEC-F1-004 e PERF-01–03) | F1.5, `access-management.integration.test.ts`, #317 e #318 | Concessão expressa exercitada, autoelevação e aprovação incompatível recusadas. Exige competências reais e tratamento de PEN-002/010. |
| 7. Escopos (§5.8, IMPL-011, PERF-04) | F1.5, `operation-policy.test.ts` e `operation-grants.integration.test.ts`, #319 | AT/E3/S2 aceito com evidência para PER-030/031. Pares divergentes recusados. Homologar limites desse recorte e tratar PEN-011 antes de ampliar. |
| 8. Acesso indevido (§6.2, IMPL-076) | F1.7, Worker, painel e funções públicas, #266, #267 e #321 | Demonstração restrita, requisições administrativas válidas testadas, navegação direta e parâmetros indevidos recusados. Confirmar origem, Turnstile, limitação e sessões no ambiente autorizado. |
| 9. Acesso cruzado (§§5.2 e 6.2, IMPL-005/076, DEC-F1-003) | F1.1/F1.7, contexto e decisões PostgreSQL, #272, #318 e #321 | Troca explícita revalidada. Identidade ou referência de outro Tenant recusada. Homologar com atores reais e conferir ausência de efeitos e trilha da recusa. |

Evidências anteriores no GitHub: [#265 (9320428)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51478359131), [#266 (0f1c757)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51479293029), [#267 (d79aa9b)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51480225371), [#270 (e20d438)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51483434810), [#272 (8f1d3e2)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51484894298), [#273 (a7affb7)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51620439055), [#274 (015c370)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51621470832), [#315 (9e7ff06)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51875649778), [#316 (e795202)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51876450482), [#317 (db769a4)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51877063579), [#318 (636da57)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51878088868), [#319 (c5e298e)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51878717026), [#320 (5de0cee)](https://github.com/gestaoescoteira-rgb/gestoque/actions/runs/51879637140).

**Condição transversal da F1.3 (§6.1).** A CI #321 inclui avaliação isolada da custódia. Preservar a negação por padrão, a decisão de ativação na F10 e os critérios do Gate. Não exigir ativação antecipada nem registrar homologação real por simulação.

### 10.2 Preparação do ambiente autorizado

1. Identificar projeto e banco de desenvolvimento, versão aplicada e histórico de execução. Conferir a sequência 001–054 em `.github/workflows/ci.yml` e aplicar somente as migrations ausentes em ordem, após autorização do ambiente. Não executar `db/tests`, criar papéis de CI ou substituir o esquema Auth gerenciado.
2. Conferir em `auth.sessions` as colunas UUID `id`, `user_id` e temporais `created_at`, `not_after`. Validar sob o proprietário da função a consulta com `FOR SHARE`, inclusive restrições de linha e concorrência, sem conceder acesso direto aos papéis da aplicação. A CI utilizou `db/tests/auth_session_fixture.sql`. A compatibilidade no serviço real continua pendente.
3. Conferir os bindings efetivos de `gestoque-dev` por função. Em `wrangler.jsonc`, o bloco de desenvolvimento declara `AUDIT_HYPERDRIVE` e variáveis vazias. Verificar os canais de identidade e credenciais, a configuração Auth, Turnstile, controle por origem e entrega privada. Não utilizar o publicador como credencial do Worker.
4. Registrar a versão efetivamente implantada, evidência sem segredos e resultado de cada caso. Tratar as pendências do §11 antes de submeter o Gate. F2/F4, R-11 e a cadeia PER-005 → M5-D12 permanecem dependências de efetivação, com CT11 operacional bloqueado, CT12 não iniciado e Etapa 02 aberta. Não presumir dispensa dos critérios aplicáveis à F1.

## 11. Critérios de encerramento e passagem do Gate F1

A F1 somente poderá ser submetida à homologação quando:
- os componentes previstos para a fase estiverem implementados conforme especificações aprovadas;
- os bloqueios aplicáveis estiverem resolvidos ou formalmente tratados sem violar a arquitetura;
- os testes obrigatórios do Roadmap Mestre tiverem evidências verificáveis;
- os testes de segurança e regressão pertinentes tiverem sido executados;
- a versão submetida estiver identificada e rastreável;
- as evidências e pendências remanescentes estiverem registradas;
- o proprietário realizar a homologação formal.

O resultado esperado pelo Roadmap Mestre é **FUNDAÇÃO HOMOLOGADA**. Somente após essa condição e a decisão formal correspondente poderá ser considerada a passagem para F2.

## 12. Classificação de prontidão — avaliação de planejamento

A tabela abaixo é uma avaliação de planejamento deste backlog, não uma alteração das classificações oficiais C/A/P/B/I/H da Matriz Operacional.

| Entrega | Prontidão documental | Condição principal |
|---|---|---|
| F1.1 — Multi-tenancy | Fundamentos confirmados | DEC-F0-003 e especificação técnica controlada; preservar isolamento G0 desde o primeiro incremento |
| F1.2 — Root | Fundamentos confirmados | Preservar identidade, contexto e autoridade; esclarecer relação institucional quando aplicável |
| F1.3 — Break-Glass | Regra operacional formalizada (PEN-001) | Preservar a estrutura do §6.1 e as pendências operacionais. Decisão de ativação na F10 |
| F1.4 — Usuários | Arquitetura conceitual disponível | Validar DOC-033/DOC-034; considerar múltiplos vínculos conforme DEC-F1-002 e aplicar o contrato institucional DEC-F1-003; manter pendentes os mecanismos técnicos |
| F1.5 — Perfis e permissões | Validação parcial | PEN-009 resolvida; deliberações funcionais M1, M2, M3, M4, M7 e M8 registradas; domínio M3 — Catálogo documentalmente fechado, sem encerrar PEN-010/PEN-011; resolver matriz definitiva e escopos |
| F1.6 — Auditoria | Núcleo conceitual confirmado | Formalizar proteção e retenção conforme PEN-003 |
| F1.7 — Segurança de acesso | Requisitos transversais identificados | Testar autorização, escopo, URLs, consultas, exportações e isolamento |

## 13. Controle de mudanças deste backlog

Qualquer alteração deste documento deverá:
1. identificar a fonte normativa que justifica a mudança;
2. preservar identificadores e classificações originais;
3. distinguir correção editorial, consolidação e mudança de requisito;
4. registrar impacto em decisões, pendências, matrizes e roadmap;
5. observar o procedimento institucional de controle de mudanças;
6. obter aprovação do proprietário quando alterar conteúdo institucional ou estrutural.

## 14. Declaração de estado

Este documento consolida o planejamento controlado da F1. A autorização para iniciar a nova F1 decorre da DEC-F0-003, aprovada pelo proprietário em 2026-12-03, e não da publicação deste backlog. A exceção não declara o encerramento operacional integral dos controles F0 nem libera fases posteriores.

**Estado institucional registrado nesta versão:**
- Gate F0: dispensado excepcionalmente como condição prévia para esta nova F1, sem declaração de encerramento operacional integral;
- F1: autorizada pelo proprietário conforme DEC-F0-003;
- implementação: autorizada, sujeita aos limites, pendências e controles deste backlog;
- homologação da F1: não realizada;
- PEN-001: encerrada no âmbito institucional conforme REG-F0-001 v1.7, §18; F1.3 com estrutura implementada, sem ativação ou homologação. Decisão de ativação na F10.
- domínio funcional M3 — Catálogo: fechamento documental concluído em 2026-12-05; não confundir com o MARCO M3 — Loja Funcional do Roadmap Mestre;
- MARCO M2 — Base Operacional e MARCO M3 — Loja Funcional: não declarados concluídos;
- Gate F1: não declarado aprovado; F2: não liberada;
- a atualização deste backlog não amplia autorização para alterar código, Lovable ou produção.

---

## 15. Histórico de versões

| Versão | Data | Alteração |
|---|---|---|
| 1.0 | 03/12/2026 | Consolidação inicial do Backlog Controlado da F1, com rastreabilidade às fontes oficiais, dependências, pendências e critérios de avaliação. |
| 1.1 | 03/12/2026 | Harmonização com a DEC-F0-003: abertura excepcional da nova F1 sem avaliação retrospectiva de evidências anteriores, preservando pendências e controles F0 aplicáveis. |
| 1.2 | 04/12/2026 | Registro da DEC-F1-002: possibilidade aprovada de vínculos autorizados de uma identidade com múltiplos Tenants; PEN-012 resolvida conceitualmente, com mecanismos técnicos ainda pendentes. |
| 1.3 | 04/12/2026 | Registro da DEC-F1-003: contrato institucional de vínculo, validação de contexto Tenant e autorização; PEN-012 atualizada para refletir a formalização conceitual, mantendo pendências técnicas. |
| 1.4 | 05/12/2026 | Registro da DEC-F1-004: aprovação do catálogo ordinário de seis perfis; PEN-009 resolvida conceitualmente, mantendo PEN-010 e PEN-011 abertas e F1.5 em validação. |
| 1.5 | 05/12/2026 | Regularização aprovada da duplicidade PER-005/PER-011 na revisão de trabalho da PEN-010: manter PER-005; descontinuar PER-011 sem reutilização e preservar histórico. Matriz mestre MAT-036 v0.1 preservada; PEN-010 permanece em validação. |
| 1.6 | 05/12/2026 | Registro das três deliberações iniciais do proprietário para M1 e da reconciliação funcional das 30 operações; atribuições por ator ainda pendentes. |
| 1.7 | 05/12/2026 | Registro das dez deliberações aprovadas para atribuição de atores e salvaguardas das 30 operações M1; reconciliação v0.2 e MAT-036 revisão de trabalho v0.6. PEN-010 permanece em andamento para matriz definitiva, condições, alçadas e segregações remanescentes; PEN-011 permanece aberta. |
| 1.8 | 05/12/2026 | Registro das cinco deliberações aprovadas para M4 — Preços (DEC-F1-005) e atualização da referência para MAT-036 revisão de trabalho v0.7. PEN-010 permanece em andamento; matriz definitiva e demais condições, escopos, alçadas e segregações continuam pendentes. |
| 1.9 | 05/12/2026 | Registro das deliberações aprovadas para M7 — Pedidos (DEC-F1-006) e atualização da revisão de trabalho para MAT-036 v0.8. PEN-010 permanece em andamento; ações sem código PER, matriz definitiva, escopos, alçadas e segregações remanescentes continuam pendentes. |
| 2.0 | 05/12/2026 | Registro das deliberações funcionais aprovadas para M8 — Pagamentos (DEC-F1-007) e atualização da revisão de trabalho para MAT-036 v0.9. PEN-010 permanece em andamento; atribuições finais, escopos, alçadas, dupla autorização e matriz definitiva continuam pendentes. |
| 2.1 | 05/12/2026 | Registro das deliberações aprovadas para M2 — Associados (DEC-F1-008) e atualização da revisão de trabalho para MAT-036 v1.0. PEN-010 e PEN-011 permanecem abertas; matriz definitiva, atribuições finais por perfil, escopos, alçadas, dupla autorização e implementação continuam pendentes. |
| 2.2 | 05/12/2026 | Registro das deliberações aprovadas para M3 — Catálogo (DEC-F1-009) e atualização da revisão de trabalho para MAT-036 v1.1. PEN-010 e PEN-011 permanecem abertas; matriz definitiva, atribuições finais por perfil, escopos, alçadas, estados/transições e implementação continuam pendentes. |
| 2.4 | 05/12/2026 | Registro da ESP-M3-ATR-001 v0.1, aprovada como especificação técnica inicial de atributos por família; DOC-020 referenciado e MAP-FLUXO-ESTOQUE-001 v1.45 registra tratamento parcial da pendência. Domínios, obrigatoriedade definitiva, combinações identificadoras e classificações especializadas permanecem pendentes; PEN-010/PEN-011 e autorização de implementação não são alteradas. |
| 2.6 | 05/12/2026 | Atualização do acompanhamento após o fechamento documental do domínio funcional M3 — Catálogo: referência ao registro de fechamento e ao adendo do Roadmap Mestre; distinção expressa em relação ao MARCO M3 — Loja Funcional; preservação de PEN-010, PEN-011, pendências operacionais de estoque, Gate F1 e bloqueio de passagem para F2. |
| 2.8 | 24/12/2026 | Atualização de F1.3 e da PEN-001 após formalização do procedimento institucional no REG-F0-001 v1.7; sem implementação, ativação ou homologação e sem alteração dos demais bloqueios. |
| 2.9 | 24/12/2026 | DEL-01 a DEL-03 da F1.3, conforme REG-F0-001 v1.8, §18.6. Integração estrutural sem ativação. |
| 2.10 | 24/12/2026 | Custódia estrutural da F1.3 conforme REG-F0-001 v1.9, §18.7, DEL-04 a DEL-06. |
| 2.11 | 24/12/2026 | DEL-07, integração estrutural do diagnóstico PostgreSQL conforme REG-F0-001 v1.10, §18.8. |
| 2.12 | 24/12/2026 | Preparação do nono incremento conforme REG-F0-001 v1.11, §18.9. |
| 2.13 | 24/12/2026 | Infraestrutura preparatória conforme REG-F0-001 v1.12, §18.10. |
| 2.14 | 24/12/2026 | Decisão de ativação na F10 e continuidade da F1.4 conforme REG-F0-001 v1.13, §18.11. |
| 2.27 | 26/12/2026 | Consolidação de evidências nos §§10.1–10.2 conforme Roadmap Mestre e §§10–11. Sem mudança de requisitos, classificações, pendências, matriz de permissões ou decisão de Gate. |
| 2.28 | 27/12/2026 | Definição G0 de Root no §9.3, conforme DEC-F0-003 §4.1 e REG-F0-001 §26. Sem habilitação ou passagem de fase. |


## 16. Autorização de início e limites vigentes

A F1 está autorizada para início por decisão expressa do proprietário, formalizada na [DEC-F0-003](../especificacao/DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md) e registrada no REG-F0-001 v1.3.

A autorização dispensa a avaliação retrospectiva de evidências de implementação anterior, mas não declara o encerramento operacional integral dos controles F0. Os fundamentos G0 permanecem obrigatórios desde a fundação. A definição institucional do procedimento Break-Glass está formalizada; a sua especificação técnica e ativação, a matriz definitiva de perfis/permissões e as demais definições de autoridade continuam condicionando as decisões e componentes que delas dependam.

A homologação formal da F1 pelo proprietário permanece obrigatória antes da passagem para F2.

A DEC-F1-002 resolve conceitualmente PEN-012 quanto à possibilidade de múltiplos vínculos por identidade. Não resolve o desenho técnico de concessão, revogação, autenticação, sessão, autorização ou troca de contexto. A DEC-F1-003 formaliza o contrato institucional que deverá orientar esses fluxos, sem escolher os mecanismos técnicos correspondentes. A presente autorização não permite integração com banco real nem publicação automática em Produção.


## Atualização v2.7 — 06/12/2026
AUD-01 a AUD-05: 29 deliberações aprovadas; MAT-036 v1.6 revisão de trabalho. PEN-009 resolvida conceitualmente (DEC-F1-004); PEN-002, PEN-010 e PEN-011 abertas. IMPL-044 depende de IMPL-043. F1.5 em validação parcial; sem liberação de implementação ou passagem de fase. Ver [AUD-05](../especificacao/AUD-05_CONTROLE_DE_VERSOES_V1.0.md).


Atualização PEN-011 (06/12/2026): referência vigente MAT-036 v1.6; menções anteriores a v1.4 são históricas. DEL-30 a DEL-34 registradas em [registro PEN-011](../especificacao/REGISTRO_DELIBERACOES_ESCOPOS_PEN-011_V1.0.md). Sem encerramento ou implementação.


Atualização PEN-011 M1: [matriz candidata das 30 operações](../especificacao/PEN-011_M1_ESCOPOS_POR_OPERACAO_V1.0.md); sem fechamento ou implementação.


Atualização PEN-011 M2: [matriz candidata](../especificacao/PEN-011_M2_ESCOPOS_POR_OPERACAO_V1.0.md); seis operações principais, oito ações complementares e doze critérios de aceite; sem fechamento ou implementação.


Atualização PEN-011 M3: [matriz candidata](../especificacao/PEN-011_M3_ESCOPOS_POR_OPERACAO_V1.0.md); 23 operações e 15 critérios de aceite; fechamento cadastral preservado, sem implementação.


Atualização PEN-011 M4: [matriz candidata](../especificacao/PEN-011_M4_ESCOPOS_POR_OPERACAO_V1.0.md); quinze operações, nove lacunas e dezoito critérios de aceite; sem implementação.


Atualização PEN-011 M5-A: [matriz candidata](../especificacao/PEN-011_M5-A_ESCOPOS_POR_OPERACAO_V1.0.md); vinte operações, dezesseis critérios de aceite; M5 permanece aberto.


Atualização M5: [matriz candidata consolidada](../especificacao/PEN-011_M5_MATRIZ_CANDIDATA_CONSOLIDADA_V1.0.md). Sem encerramento PEN-011 ou implementação.


Auditoria M5: [confronto 552–701](../especificacao/PEN-011_M5_CONFRONTO_552_A_701_V1.0.md). Parecer não favorável ao encerramento definitivo nesta etapa.
