# GESTOQUE
# REG-F0-001 — REGISTRO INSTITUCIONAL DE DECISÕES E PENDÊNCIAS — F0

**Versão:** 1.22<br>
**Status:** Aprovado pelo proprietário e publicado — versão 1.22<br>
**Fase:** F0 — Governança e Preparação  
**Classificação:** Documento institucional de governança  
**Localização:** `docs/especificacao/`

---

## 1. Finalidade

Este documento registra as decisões institucionais confirmadas, as pendências que ainda exigem deliberação e os controles necessários à conclusão da Fase F0 do GESTOQUE.

Seu objetivo é impedir que decisões estruturais sejam presumidas, implementadas informalmente ou tomadas por ferramentas e colaboradores sem a autoridade correspondente.

Este registro complementa os documentos mestres existentes. Não os substitui nem altera seus requisitos. A autorização de início de fase depende de decisão expressa do proprietário e de registro institucional correspondente; a exceção específica para a nova F1 está formalizada na DEC-F0-003.

## 2. Hierarquia e autoridade documental

Fica estabelecida a seguinte classificação:

| Artefato | Classificação | Autoridade |
|---|---|---|
| Quatro documentos mestres em PDF | Documentos mestres oficiais | Fonte documental de referência |
| Quatro documentos DOCX correspondentes | Cópias de trabalho dos PDFs | Sem autoridade documental independente |
| Documentos de especificação em PDF | Especificações e decisões documentadas | Conforme seu conteúdo e status |
| `docs/README.md` | Índice documental | Orientação de localização, não substitui os documentos |
| `roadmap.md` | Espelho operacional do Roadmap Mestre | Subordinado ao documento mestre |

Em caso de divergência entre um PDF mestre e sua cópia DOCX, prevalece o PDF mestre.

As cópias DOCX podem ser utilizadas para leitura, extração, revisão e trabalho documental, mas não constituem uma segunda fonte de requisitos.

## 3. Responsabilidades e autoridade

### 3.1 Proprietário do GESTOQUE

Compete ao proprietário:

- aprovar decisões institucionais e estruturais;
- aprovar mudanças na arquitetura e nas regras de negócio;
- homologar formalmente as entregas;
- aprovar a passagem entre fases;
- decidir sobre pendências que dependam de definição institucional;
- autorizar publicações de alterações estruturais no repositório.

A homologação formal é responsabilidade do proprietário. Colaboradores podem executar testes, avaliações técnicas e apresentar evidências, mas não substituem sua aceitação formal.

### 3.2 GitHub

O repositório GitHub é o ambiente de controle do código-fonte, da documentação oficial, do histórico de alterações e das decisões institucionalizadas.

Alterações estruturais devem ser analisadas, propostas e, após aprovação do proprietário, realizadas diretamente no GitHub.

### 3.3 Lovable

O Lovable atua como ferramenta de apoio à implementação técnica e de visualização da aplicação sincronizada com o GitHub.

Não possui autoridade autônoma para:

- decidir regras de negócio;
- alterar arquitetura institucional;
- redefinir requisitos;
- modificar documentos oficiais por iniciativa própria;
- aprovar fases ou homologar entregas.

Sua atuação técnica depende de escopo e especificações previamente aprovados.

## 4. Decisões institucionais confirmadas

### DEC-F0-001 — Responsabilidade pela homologação

**Decisão:** A homologação formal das entregas é responsabilidade exclusiva do proprietário do GESTOQUE.

Colaboradores podem realizar testes e avaliações técnicas, mas a aceitação final e o registro de homologação dependem do proprietário.

**Status:** Confirmada.

### DEC-F0-002 — Modelo de ambientes e etapas de disponibilização (redação revisada em 2026-12-03)

**Decisão:** O GESTOQUE terá dois ambientes operacionais:

1. **Desenvolvimento:** projeto de desenvolvimento no Lovable, sincronizado com o GitHub;
2. **Produção:** versão publicada no Lovable.

A **Homologação** será uma etapa formal de governança realizada pelo proprietário dentro do próprio ambiente de Desenvolvimento do Lovable, sem exigir ambiente técnico separado.

O fluxo de governança permanece **Desenvolvimento → Homologação → Produção**. A homologação formal é responsabilidade exclusiva do proprietário, conforme DEC-F0-001.

A publicação em Produção ocorrerá exclusivamente por comando manual executado pelo proprietário no Lovable, a seu critério. A versão atualmente publicada já se encontra tecnicamente em Produção e permanecerá nesse estado até nova publicação. Sincronização com o GitHub ou homologação não publica automaticamente a aplicação.

Na etapa inicial, desenvolvimento e homologação utilizarão dados simulados/fictícios, sem conexão com banco de dados real. A integração com banco real será tratada posteriormente, conforme especificações e aprovação próprias.

**Status:** Confirmada — redação revisada e aprovada pelo proprietário em 2026-12-03.

**Histórico e prevalência:** Esta redação substitui a decisão anterior que previa três ambientes logicamente separados e a premissa de ambiente técnico de homologação independente. A revisão não apaga o histórico da decisão anterior; estabelece a regra vigente para o projeto.

**Observação:** Permanecem sujeitos a especificação os detalhes técnicos de identificação da versão homologada, evidências, controle de acesso, sincronização, publicação, reversão e operação dos ambientes.

### DEC-F0-003 — Autoridade sobre mudanças estruturais

**Decisão:** Mudanças estruturais serão realizadas diretamente no GitHub, mediante análise e aprovação do proprietário.

O Lovable poderá apresentar os resultados das alterações sincronizadas e participar da implementação técnica quando expressamente autorizado e dentro de especificações aprovadas.

**Status:** Confirmada.

### DEC-F0-004 — Classificação dos documentos DOCX

**Decisão:** Os quatro arquivos DOCX existentes em `docs/mestre/` são cópias de trabalho dos respectivos documentos mestres em PDF.

Os PDFs permanecem como fontes oficiais de autoridade documental. Os DOCX não possuem autoridade independente e não podem prevalecer sobre os PDFs.

**Status:** Confirmada.

## 5. Fundamentos arquiteturais protegidos

As seguintes distinções e fundamentos devem ser preservados durante a evolução do sistema:

- Tenant e isolamento entre Tenants;
- governança central e identidade Root;
- Root e Break-Glass como mecanismos distintos;
- usuário, associado, solicitante, responsável financeiro e aprovador como conceitos distintos;
- perfil, permissão e escopo de acesso como conceitos distintos;
- produto, estoque, movimento de estoque e disponibilidade como conceitos distintos;
- pedido e seus itens como estruturas relacionadas, mas individualizáveis;
- obrigação financeira, pagamento, autorização, receita e resultado econômico como conceitos distintos;
- preservação do histórico de pedidos, preços, pagamentos e movimentações;
- método de valorização de estoque por Custo Médio;
- auditoria e rastreabilidade de operações relevantes;
- isolamento e segurança entre Tenants.

Nenhum desses fundamentos poderá ser alterado por conveniência de implementação sem análise, decisão e aprovação formal.

## 6. Registro de pendências institucionais

As pendências abaixo permanecem abertas, salvo disposição expressa de encerramento no próprio registro. Sua inclusão neste registro não representa decisão antecipada nem autorização para implementação.

| Identificador | Pendência | Impacto principal |
|---|---|---|
| PEN-F0-001 | Definição operacional do mecanismo Break-Glass — encerrada no âmbito institucional (PEN-001, seção 18); implementação e ativação pendentes | Segurança e governança |
| PEN-F0-002 | Definição definitiva de perfis | Autorização |
| PEN-F0-003 | Matriz de permissões | Segurança e controle |
| PEN-F0-004 | Matriz de escopos de acesso | Isolamento e operação |
| PEN-F0-005 | Regras de dupla autorização e alçadas | Governança |
| PEN-F0-006 | Regras complementares de identidade e autenticação | Segurança |
| PEN-F0-007 | Estrutura de obrigações financeiras e responsabilidades | Financeiro |
| PEN-F0-008 | Regras de preços, descontos e promoções | Comercial |
| PEN-F0-009 | Reserva de estoque, estoque negativo e momento da baixa | Patrimonial e operacional |
| PEN-F0-010 | Precisão, arredondamento e gatilhos do Custo Médio | Integridade patrimonial |
| PEN-F0-011 | Reconhecimento de receita | Financeiro e econômico |
| PEN-F0-012 | Tratamento de perdas, danos, devoluções e estornos | Patrimonial e financeiro |
| PEN-F0-013 | Indicadores, relatórios e critérios de resultado | Gestão |
| PEN-F0-014 | Integrações, backup, recuperação, RPO e RTO | Continuidade operacional |

Cada pendência deverá ser detalhada em artefato próprio ou decisão formal, conforme sua natureza.

A ausência de definição não autoriza a adoção silenciosa de uma regra provisória quando houver impacto sobre segurança, integridade financeira ou patrimonial, autorização, isolamento, auditoria ou histórico.

## 7. Controles obrigatórios da F0

| Controle | Descrição | Evidência esperada |
|---|---|---|
| F0-CTL-001 | Baseline documental | Índice e documentos oficiais identificados |
| F0-CTL-002 | Registro de decisões | Decisões confirmadas e aprovadas |
| F0-CTL-003 | Registro de pendências | Pendências identificadas e classificadas |
| F0-CTL-004 | Regras de governança G0–G4 | Classificação e autoridade documentadas |
| F0-CTL-005 | Ambientes | Modelo de Desenvolvimento e Produção especificado; Homologação formal realizada em Desenvolvimento |
| F0-CTL-006 | Controle de mudanças | Processo de proposta, aprovação, execução e registro |
| F0-CTL-007 | Controle de versões | Identificação de versão, commits e rastreabilidade |
| F0-CTL-008 | Critérios de passagem | Evidências e aprovação formal para encerramento da fase |

## 8. Processo obrigatório de mudança

Toda mudança estrutural ou institucional deverá seguir o seguinte fluxo:

1. Identificação da necessidade.
2. Auditoria do estado atual.
3. Diagnóstico da causa e dos domínios afetados.
4. Classificação do impacto e das dependências.
5. Elaboração da proposta de mudança.
6. Aprovação explícita do proprietário.
7. Implementação controlada.
8. Testes e apresentação das evidências.
9. Homologação formal pelo proprietário.
10. Atualização da documentação e institucionalização da decisão.

A aprovação de uma proposta não representa automaticamente homologação da implementação.

Mudanças não aprovadas não devem ser publicadas como decisões oficiais.

## 9. Critérios para encerramento da F0

A F0 somente poderá ser considerada encerrada quando houver evidência suficiente de que:

- a baseline documental está identificada e coerente;
- a autoridade dos documentos mestres e das cópias de trabalho está estabelecida;
- as regras estruturais de governança estão documentadas;
- as decisões críticas necessárias à preparação da F1 estão resolvidas ou formalmente classificadas;
- as pendências que bloqueiam a F1 estão identificadas e tratadas;
- o modelo de ambientes está especificado;
- o processo de controle de mudanças está institucionalizado;
- o mecanismo de acompanhamento de versões está estabelecido;
- os artefatos preparatórios exigidos pelo Roadmap Mestre estão definidos;
- o proprietário aprovou formalmente o encerramento da fase.

A conclusão deste registro, isoladamente, não encerra a F0.

## 10. Relação com a F1

A F1 não será iniciada automaticamente após a publicação deste documento.

Antes de sua autorização, deverão ser preparados e avaliados os artefatos exigidos pelo Roadmap Mestre, incluindo:

- matriz de entidades;
- matriz de perfis e permissões;
- matriz de estados e transições;
- matriz de requisitos;
- backlog controlado da F1.

As pendências críticas deverão ser resolvidas antes de qualquer implementação que dependa delas.

A regra geral de passagem para a F1 dependerá de avaliação das evidências e aprovação explícita do proprietário. Para a nova implementação iniciada do zero, aplica-se a autorização excepcional e específica DEC-F0-003, aprovada pelo proprietário em 2026-12-03, que dispensa a avaliação retrospectiva de evidências da implementação anterior e autoriza o início da F1 sem declarar encerramento operacional integral dos controles F0.

## 11. Histórico do documento

| Versão | Descrição | Status |
|---|---|---|
| 0.1 | Proposta inicial do registro institucional | Substituída |
| 1.0 | Consolidação das decisões confirmadas, classificação DOCX/PDF, pendências e controles F0 | Substituída pela revisão 1.1 |
| 1.1 | Revisão da DEC-F0-002: dois ambientes operacionais, homologação formal no ambiente de Desenvolvimento do Lovable e publicação manual em Produção pelo proprietário | Aprovada e publicada em 2026-12-03 |
| 1.2 | Harmonização do M-GOV-001 por adendo de revisão 1.1; atualização dos procedimentos F0-CTL-007 e F0-CTL-008; criação dos modelos operacionais de mudança, homologação e versões/publicações | Aprovada e publicada em 2026-12-03 |
| 1.3 | Registro da DEC-F0-003: autorização excepcional de abertura da F1 para a nova implementação do zero, com dispensa de avaliação retrospectiva de evidências anteriores, sem declarar encerramento operacional integral da F0 | Aprovada e publicada em 2026-12-03 |
| 1.4 | Registro da DEC-F1-002: aprovação de vínculos autorizados de uma mesma identidade com múltiplos Tenants, preservando contexto explícito, autorização independente e rastreabilidade | Aprovada e publicada em 2026-12-04 |
| 1.5 | Registro da DEC-F1-003: formalização do contrato institucional de vínculo, validação do contexto Tenant, autorização no processamento efetivo e negação por falha ou ambiguidade | Aprovada e publicada em 2026-12-04 |
| 1.6 | Registro da aprovação do proprietário ao CDF1-M1-002 v0.1 já publicado, sem alteração do conteúdo do caderno e sem encerramento das pendências da matriz definitiva | Aprovada e publicada em 2026-12-04 |
| 1.7 | Formalização institucional da PEN-001 (PEN-F0-001): procedimento de Break-Glass, matriz de autoridade, DEL-BG-07 a DEL-BG-20, parâmetros e condições finais de ativação; sem implementação funcional | Aprovada e publicada em 2026-12-24 |
| 1.8 | Designações excepcionais da F1.3, DEL-01 a DEL-03 (§18.6) | Aprovada em 2026-12-24 |
| 1.9 | Custódia excepcional, DEL-04 a DEL-06 (§18.7) | Aprovada em 2026-12-24 |
| 1.10 | Diagnóstico de conectividade PostgreSQL, DEL-07 (§18.8) | Aprovada em 2026-12-24 |
| 1.11 | Fontes independentes, avaliação de custódia e conta técnica, DEL-08 a DEL-11 (§18.9) | Aprovada em 2026-12-24 |
| 1.12 | Infraestrutura preparatória do Break-Glass, DEL-12 a DEL-15 (§18.10) | Aprovada em 2026-12-24 |
| 1.13 | Decisão de ativação do Break-Glass postergada para F10 (§18.11) | Aprovada em 2026-12-24 |

---

**Autoridade de aprovação:** Proprietário do GESTOQUE.

**Regra de publicação:** Esta versão foi aprovada pelo proprietário e publicada no repositório oficial.

**Regra de vigência:** Este registro integra a documentação institucional de governança do GESTOQUE, respeitando a hierarquia documental e os documentos mestres oficiais.


## 12. Registro de revisão da DEC-F0-002

A revisão aprovada em 2026-12-03 substitui a premissa anterior de três ambientes técnicos independentes e a previsão de homologação em ambiente separado do Lovable, constantes de versões anteriores de especificações, inclusive trechos dos DOC-003 e DOC-004. Esses documentos e seus históricos permanecem preservados; para o modelo de ambientes vigente, prevalece a DEC-F0-002 revisada e a especificação F0-CTL-005 versão 1.1. Esta atualização do registro não altera os PDFs mestres nem os DOC-003/DOC-004; eventual revisão desses artefatos deverá seguir controle documental próprio.

A nova decisão não elimina a etapa de Homologação, não reduz a responsabilidade exclusiva do proprietário e não autoriza publicação automática. Distingue a etapa formal de homologação do ambiente técnico em que ela ocorre.


## 13. Registro de harmonização documental — revisão 1.2

A revisão 1.2 registra a harmonização dos artefatos de governança com a DEC-F0-002 vigente, preservando as decisões e os históricos anteriores.

Foram publicados:

- **M-GOV-001 — revisão 1.1 por adendo:** regulariza o status de aprovação pelo proprietário e substitui, para o modelo de ambientes vigente, a premissa de três ambientes técnicos independentes. O arquivo-base RTF/DOCX/PDF de versão 1.0 permanece preservado; o adendo de revisão 1.1 é a referência complementar vigente para o status e a seção 14.
- **F0-CTL-007 — versão 1.1:** alinha a identificação de versões ao modelo de dois ambientes operacionais e Homologação como etapa formal em Desenvolvimento.
- **F0-CTL-008 — versão 1.1:** alinha os critérios de avaliação ao modelo vigente e registra como confirmada a aprovação do M-GOV-001.
- **Modelos operacionais:** publicados os modelos de Registro de Mudança, Registro de Homologação e Registro de Versões e Publicações.

A publicação desses artefatos não comprova a execução operacional dos controles. Permanecem pendentes as evidências de aplicação, rastreabilidade da versão publicada, critérios de congelamento/descongelamento e esclarecimento formal da relação entre autoridade institucional do proprietário e autoridade operacional do Root.

A revisão 1.2 não declara encerrados os controles F0.4 a F0.8, não aprova o Gate F0 e não autoriza o início da F1.


## 14. Registro da DEC-F0-003 — autorização excepcional de abertura da F1

Em 2026-12-03, o proprietário autorizou expressamente a abertura da F1 para a nova implementação do GESTOQUE construída do zero, com regularização documental do Gate F0 e sem exigir avaliação retrospectiva de evidências operacionais de uma implementação anterior.

A decisão está formalizada em [DEC-F0-003 — Autorização Excepcional de Abertura da F1](DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md) e vinculada ao registro de mudança [MUD-2026-001](../governanca/MUD-2026-001_REGISTRO_DE_ABERTURA_EXCEPCIONAL_DA_F1.md).

**Efeito institucional:** o Gate F0 fica excepcionalmente dispensado como condição prévia para o início desta nova F1. Essa dispensa não declara que todos os controles F0 foram operacionalizados, não presume evidências inexistentes e não encerra operacionalmente os controles F0-CTL-004 a F0-CTL-008. As pendências aplicáveis permanecem registradas e deverão ser tratadas prospectivamente, sem flexibilizar os fundamentos G0.

**Estado vigente:** F1 autorizada para início; Gate F0 dispensado excepcionalmente para esta abertura, sem declaração de encerramento operacional integral; Gate F1 e homologação formal pelo proprietário permanecem obrigatórios antes da passagem para F2.

A autorização não resolve pendências específicas, não libera fases posteriores, não autoriza banco real e não permite publicação automática em Produção.


## 15. Registro da DEC-F1-002 — vínculos de usuários com múltiplos Tenants

Em 2026-12-04, o proprietário aprovou a possibilidade de uma mesma identidade de usuário possuir vínculos autorizados com mais de um Tenant, sem acesso global automático. Cada vínculo deverá ser explícito e individualmente autorizado; a atuação deverá ocorrer em contexto de Tenant determinado, com preservação da identidade, isolamento e rastreabilidade.

A decisão está formalizada em [DEC-F1-002 — Decisão sobre Vínculos de Usuários com Múltiplos Tenants](DEC-F1-002_DECISAO_SOBRE_VINCULOS_DE_USUARIOS_COM_MULTIPLOS_TENANTS.md).

**Efeito institucional:** fica resolvida a pendência conceitual de múltiplos vínculos registrada na seção 4.3 do DOC-033. O documento original e seus arquivos oficiais permanecem preservados; a DEC-F1-002 constitui complemento vigente para essa matéria específica.

**Limites:** permanecem pendentes os detalhes de autenticação, sessões, concessão e revogação de vínculos, autorização técnica, perfis, permissões e mecanismo de seleção/troca de Tenant. A decisão não escolhe tecnologia, banco, provedor ou modelo físico, não comprova isolamento G0 implementado e não homologa qualquer entrega técnica.


## 16. Registro da DEC-F1-003 — contrato institucional de vínculo e contexto Tenant

Em 2026-12-04, o proprietário aprovou e autorizou a publicação do contrato institucional que estabelece as condições para atuação operacional em nome de um Tenant. A decisão formaliza a separação entre identidade autenticada, vínculo explícito, Tenant selecionado, contexto operacional efetivo, autorização e auditoria.

A decisão está formalizada em [DEC-F1-003 — Contrato Institucional de Vínculo e Contexto Tenant](DEC-F1-003_CONTRATO_INSTITUCIONAL_DE_VINCULO_E_CONTEXTO_TENANT.md).

**Efeito institucional:** operações tenantizadas deverão validar no servidor a identidade, o vínculo aplicável, o contexto efetivo e a autorização correspondente antes do processamento. Seleção de Tenant na interface é apenas solicitação de contexto. Ausência, ambiguidade, vínculo inválido ou autorização insuficiente deverão resultar em negação, sem liberação implícita.

**Limites:** a decisão não define método/provedor de autenticação, sessão, modelo físico, banco, mecanismo técnico de autorização, catálogo definitivo de perfis/permissões/escopos, processo técnico de concessão/revogação ou mecanismo de auditoria. A seleção demonstrativa atual não constitui contexto operacional validado. DOC-005, DOC-016, DOC-017, DOC-033 e DOC-034 permanecem preservados; a DEC-F1-003 é complemento institucional para o contrato aqui definido. Não há homologação técnica ou autorização de publicação em Produção.


## 17. Registro da aprovação do CDF1-M1-002 — Detalhamento Operacional das Operações de Identidade e Acesso

Em 2026-12-04, após a publicação do CDF1-M1-002 — Detalhamento Operacional das Operações de Identidade e Acesso, versão 0.1, nos formatos PDF, DOCX e RTF, o proprietário confirmou expressamente a aprovação da minuta já publicada.

A aprovação incide sobre o conteúdo da versão 0.1 existente nos três formatos. Não houve revisão, substituição ou alteração do conteúdo do CDF1-M1-002 nesta atualização do registro. O índice documental identifica o caderno como aprovado pelo proprietário.

**Efeito institucional:** o CDF1-M1-002 passa a constar formalmente como documento aprovado pelo proprietário, preservando sua função de detalhamento operacional das 30 operações M1-001 a M1-030 e sua relação complementar com o CDF1-M1-001 — Inventário de Operações de Identidade e Acesso.

**Limites preservados:** a aprovação do detalhamento não congela a MAT-036 definitiva, não encerra PEN-009 (catálogo definitivo de perfis), PEN-010 (matriz definitiva de permissões) ou PEN-011 (atribuição definitiva de escopos), não resolve as demais decisões técnicas pendentes e não autoriza, isoladamente, a implementação de autorização real ou simulada. Permanecem aplicáveis as decisões, dependências e critérios de aceite do Roadmap Mestre, da Matriz Operacional e do Backlog Controlado da F1.

Os arquivos PDF, DOCX e RTF do CDF1-M1-002 permanecem preservados, sem alteração de conteúdo ou histórico. Esta revisão atualiza exclusivamente o registro institucional de decisões e o índice documental.

---

## 18. Formalização institucional do procedimento Break-Glass — PEN-001

**Autoridade e aprovação:** em 2026-12-24, o proprietário do GESTOQUE aprovou a matriz de autoridade, as deliberações DEL-BG-07 a DEL-BG-20, os parâmetros consolidados e as três definições finais de autoridade, custódia e formalização institucional. Autorizou expressamente a publicação nos instrumentos oficiais existentes no GitHub, sem documentação paralela, alteração de código ou antecipação de implementação funcional.

**Fundamento e abrangência:** PEN-F0-001 deste registro, PEN-001 e seção 6.1 do BACKLOG-F1-001, Documento Mestre de Requisitos (RN-002 e RN-005), Matriz Operacional de Implementação, Matriz de Perfis, DOC-003 (seção 5), DOC-016, DOC-017, DOC-033, DOC-034, DOC-042, DEC-F0-003 (abertura excepcional da F1), DEC-F1-003 (identidade, vínculo e contexto Tenant) e DEC-F1-004 (catálogo ordinário de perfis). O procedimento complementa esses instrumentos, sem substituir os PDFs oficiais, alterar códigos PER ou estabelecer equivalência entre proprietário e Root. A referência à dupla autorização aplica-se especificamente ao Break-Glass e não encerra a PEN-002.

### 18.1. Procedimento institucional aprovado

| Requisito do BACKLOG-F1-001, §6.1 | Definição aprovada |
|---|---|
| Condições de acionamento | Incidente crítico comprovado que exija diagnóstico, contenção ou recuperação excepcional da plataforma ou de Tenant, quando os procedimentos ordinários forem insuficientes. Não se destina à administração cotidiana, à recuperação ordinária de senha ou à substituição do Root. |
| Autoridade e autorização | Dupla autorização prévia, independente e expressa: proprietário ou delegado formal como primeiro aprovador e segunda autoridade independente expressamente designada. Separação por identidade real, conta de emergência distinta de Root e dos usuários/perfis ordinários, custódia controlada e identificação individual do executor. Ausência de autoridade, designação ou autorização aplicável implica negação. |
| Justificativa e evidências | Identificação do incidente, justificativa de excepcionalidade e insuficiência dos meios ordinários, evidências vinculadas ao incidente, à operação e aos atores reais; delimitação das operações, recursos e contexto/Tenant envolvidos. |
| Duração e limites de escopo | Máximo de 30 minutos de acesso excepcional; eventual renovação depende de nova dupla aprovação prévia e expressa. Menor privilégio e escopo estritamente delimitado. E4 somente mediante autorização excepcional específica; não pressupõe acesso global nem gera concessões ordinárias ou permanentes. |
| Encerramento e revogação | Encerramento por conclusão, expiração ou revogação; revogação imediata pela autoridade competente e bloqueio de novas operações. A autorização encerrada não pode ser reutilizada; preservar integridade transacional e consistência dos efeitos já produzidos. |
| Auditoria e revisão posterior | Registro obrigatório do incidente, justificativa, evidências, aprovações, identidades reais, custódia/liberação, contexto, recursos, ações, resultados, início, encerramento e revogação, conforme aplicável. Revisão posterior independente em até 24 horas após o encerramento. Proteção e retenção das evidências subordinadas à política da PEN-003. |

### 18.2. Matriz de autoridade aprovada

| Responsabilidade | Autoridade e condição |
|---|---|
| Solicitar | Pessoa autenticada e institucionalmente habilitada, identificada individualmente. |
| Primeira aprovação | Proprietário do GESTOQUE ou autoridade formalmente delegada para o propósito. |
| Segunda aprovação | Outra autoridade expressamente designada, independente da primeira e do executor; não há autoaprovação. |
| Custodiar e liberar a conta de emergência | Custodiante formalmente designado; liberação controlada somente após as duas aprovações válidas, preservando a identificação do operador real. |
| Executar | Pessoa individualmente autorizada para as operações, recursos, contexto e prazo aprovados; jamais se confunde a conta de emergência com a identidade real do executor. |
| Revogar | Proprietário ou autoridade de segurança formalmente designada, com efeito imediato. |
| Revisar posteriormente | Revisor independente, não responsável pela aprovação nem pela execução. |

A primeira e a segunda aprovação são distintas, prévias e não substituíveis pela posse ou custódia de credencial. As designações institucionais individuais, inclusive a do custodiante, poderão ser formalizadas antes de eventual ativação; nenhuma pessoa é designada, habilitada ou investida de autoridade por este registro. Na falta de designações válidas, dupla autorização, identificação ou demais requisitos, o acesso é negado por padrão.

### 18.3. Deliberações expressamente aprovadas

| Identificador | Deliberação |
|---|---|
| DEL-BG-07 | Proibir autoaprovação, preservando segregação por identidade real. |
| DEL-BG-08 | Negar o acesso quando ausente autoridade competente. |
| DEL-BG-09 | Preservar integralmente os fundamentos G0. |
| DEL-BG-10 | Proibir contorno de bloqueios institucionais, financeiros ou operacionais. |
| DEL-BG-11 | Exigir autorização excepcional específica para E4. |
| DEL-BG-12 | Proibir concessões permanentes decorrentes do regime excepcional. |
| DEL-BG-13 | Exigir incidente crítico comprovado e insuficiência dos procedimentos ordinários. |
| DEL-BG-14 | Identificar incidente, justificativa, evidências, contexto, recursos e operações autorizados. |
| DEL-BG-15 | Manter conta de emergência separada de Root, sob custódia controlada e com identificação individual do operador. |
| DEL-BG-16 | Exigir dupla autorização prévia e independente. |
| DEL-BG-17 | Limitar a atuação ao diagnóstico, contenção e recuperação expressamente autorizados. |
| DEL-BG-18 | Impedir contorno de permissões, segregações, bloqueios e fundamentos G0. |
| DEL-BG-19 | Bloquear imediatamente novas operações após expiração ou revogação, preservando a integridade transacional. |
| DEL-BG-20 | Proteger as evidências e a auditoria, observada a política de retenção e proteção a definir na PEN-003. |

### 18.4. Estado institucional, limites e dependências preservadas

**PEN-001 (PEN-F0-001): encerrada exclusivamente quanto à definição institucional do procedimento operacional.** Os seis requisitos da seção 6.1 do BACKLOG-F1-001 estão definidos. As três definições finais (autoridades de aprovação independentes, custódia/liberação controlada e registro institucional) estão formalizadas neste instrumento existente.

**F1.3 — Break-Glass:** não implementado, não ativado e não homologado. A especificação técnica, os controles efetivos, as designações individuais aplicáveis à ativação, a autorização e as evidências de implementação e homologação deverão ser tratados nas etapas correspondentes, sem presunção de acesso. A formalização não cria conta, credencial, sessão, autoridade Root, permissão, vínculo, delegação ou acesso excepcional. O proprietário não se torna Root por esta decisão.

PEN-002, PEN-003, PEN-010 e PEN-011 permanecem abertas. Preservam-se a fonte institucional da identidade Root, a definição da autoridade operacional Root e da relação proprietário/Root, as dependências F2/F4, o bloqueio PER-005 → M5-D12 e CT11 operacional, CT12 não iniciado, F1-AUTH-04 — Etapa 02 aberta e Gate F1 não homologado. Não se autoriza contornar qualquer bloqueio existente, nem antecipar implementação funcional.

### 18.5. Rastreabilidade da formalização

- Identificador: PEN-001 / PEN-F0-001; aprovação expressa do proprietário e autorização de publicação em 2026-12-24.
- Natureza: decisão institucional de governança e segurança, classificação de risco crítico pelo tema e G0; execução desta rodada restrita à atualização documental.
- Base técnica preservada: branch `f1/auth-profiles-permissions`, commit `015c370ac8026ca75611f41edf0722fe6340b0b5`, CI #274 previamente aprovada.
- Instrumentos existentes atualizados: REG-F0-001 v1.7, BACKLOG-F1-001 v2.8, índice documental e espelho do roadmap. A rastreabilidade da revisão é mantida no commit documental da branch, sem nova documentação paralela.
- Validação desta formalização: conferência do conteúdo aprovado, correspondência entre registro, backlog, índice e roadmap e delimitação do diff a esses instrumentos. Sem mudança funcional, teste operacional ou homologação; os PDFs mestres e especificações-base permanecem preservados.

### 18.6. Fonte institucional das designações excepcionais — F1.3

Em 2026-12-24, o proprietário aprovou expressamente as três deliberações seguintes, preservando a PEN-001 e a matriz do §18.2.

- **DEL-01 — Fonte institucional.** A designação ou delegação decorre de ato formal individualizado, datado e verificável, emitido por autoridade competente. O registro controlado preserva a evidência de origem, o emissor, a identidade real, a competência, a abrangência, a vigência e a rastreabilidade de substituições e revogações. Uma referência cadastral isolada é insuficiente.
- **DEL-02 — Competência designante.** O proprietário possui competência originária para emitir, substituir e revogar designações excepcionais. A delegação dessa competência exige ato formal específico com limites expressos. Aprovar uma intervenção não habilita a designar autoridades. Permanece distinta a revogação de uma intervenção em curso, regida pelo §18.2.
- **DEL-03 — Identidade institucional do proprietário.** A associação inicial exige ato institucional expresso, identificação individual, UUID autenticado correspondente e evidência de origem verificável. A associação deve ser rastreável, protegida contra alteração unilateral e substituída somente por procedimento formal. E-mail, ordem de cadastro, perfil administrativo, propriedade técnica da infraestrutura ou identidade Root não comprovam essa condição. O proprietário não se torna Root.

O sexto incremento admite exclusivamente implementação estrutural. A decisão não identifica pessoas, emite atos individuais, concede acesso ou ativa custódia. Na ausência de comprovação independente da origem ou da competência aplicável, permanece a negação. Preservam-se os demais bloqueios do §18.4.

### 18.7. Custódia da conta de emergência — F1.3

Em 2026-12-24, o proprietário aprovou expressamente as seguintes deliberações, preservando os §§18.1 a 18.6.

- **DEL-04 — Custódia externa.** A conta ficará sob custódia de provedor externo especializado e independente da aplicação principal. A integração será privada, pelo servidor, com gestão protegida de segredos. A credencial permanente permanecerá sob controle do provedor.
- **DEL-05 — Disponibilização temporária intermediada.** Exigir custodiante comprovado, dupla aprovação prévia e vínculo exato ao executor individual, à intenção, ao contexto, às operações, aos recursos e ao menor prazo aplicável, limitado a 30 minutos. Proibir exposição de credenciais privilegiadas ao operador ou navegador. Exigir revogação comprovável e indisponibilidade após encerramento.
- **DEL-06 — Falhas e divergências.** Negar por padrão diante de indisponibilidade, inconsistência ou falta de confirmação. Se houver possibilidade de disponibilização externa sem confirmação integral, exigir revogação compensatória e reconciliação. Proibir reativação automática, reutilização e renovação sem nova dupla aprovação.

O sétimo incremento autoriza somente infraestrutura estrutural com provedor simulado e auditoria sem segredos. Permanecem pendentes a seleção e autorização do provedor, os atos individuais, a custódia efetiva, a integração operacional, a ativação e a homologação. Nenhuma conta ou credencial é criada por esta decisão.

### 18.8. DEL-07 — Diagnóstico de conectividade PostgreSQL

Em 2026-12-24, o proprietário aprovou exclusivamente a integração estrutural interna de checkPostgresConnection() para diagnóstico de plataforma. Preserva-se a utilização técnica ordinária. A necessidade excepcional exige incidente crítico comprovado e insuficiência comprovada dos meios ordinários.

O recurso é a conexão PostgreSQL configurada no servidor. A sondagem limita-se a SELECT 1 e ao resultado booleano, sem seleção de destino pelo cliente, leitura de dados institucionais, mutação de negócio, exposição de detalhes da conexão ou nova rota pública.

A avaliação no ponto de execução é distinta da aprovação anterior à disponibilização. Exige correspondência exata da intenção, operação, recurso, contexto e executor, revalidação das evidências institucionais, vigência, revogação, custódia efetiva e auditoria. Custódia simulada não comprova disponibilidade operacional. Preservam-se os §§18.1–18.7, a negação por padrão e os bloqueios existentes. Esta decisão não cria PER, amplia escopo, concede acesso ou autoriza ativação.

### 18.9. DEL-08 a DEL-11 — Preparação operacional do Break-Glass

Em 2026-12-24, o proprietário aprovou as seguintes deliberações, preservados os §§18.1–18.8.

- **DEL-08 — Atos institucionais.** Exigir fonte documental independente de atos assinados digitalmente. Verificar original, assinatura, identidade, competência, abrangência, vigência e revogação antes de aceitar o índice local.
- **DEL-09 — Incidente.** Exigir monitoramento externo e declaração formal de criticidade pelo proprietário ou autoridade de segurança especificamente designada. Comprovar a insuficiência dos meios ordinários e vincular as evidências ao incidente e à intenção exata.
- **DEL-10 — Custódia.** Avaliar prioritariamente o OpenBao em isolamento, incluindo revogação e reconciliação. A avaliação não implica adoção definitiva ou contratação.
- **DEL-11 — Conta técnica.** Reservar conta exclusiva de emergência sob custódia externa, sem acesso interativo nem privilégios administrativos globais. Preservar a identificação pessoal do executor.

Estas decisões não autorizam criar contas, credenciais ou designações reais, conceder acesso, ativar ou declarar homologado o Break-Glass.

### 18.10. DEL-12 a DEL-15 — Infraestrutura preparatória do Break-Glass

Em 2026-12-24, o proprietário aprovou a adoção do OpenBao condicionada à validação da infraestrutura definitiva e à homologação operacional. Permanecem vigentes os controles dos §§18.1–18.9.

- **DEL-12 — Oracle Cloud Always Free.** Limitar o uso à preparação técnica e aos ensaios controlados. A escolha da infraestrutura definitiva continua pendente.
- **DEL-13 — Amazon S3.** Manter os atos em repositório privado, com versionamento e capacidade de Object Lock. Preservar a PEN-003 sem fixar retenção ou descarte.
- **DEL-14 — AWS KMS.** Utilizar ECC P-256 com ECDSA SHA-256, condicionado à interoperabilidade das assinaturas e à vinculação institucional verificável de cada emissor.
- **DEL-15 — Grafana Cloud Free.** Utilizar monitoramento externo independente. Exigir a correlação da observação com o recurso e a declaração formal prevista na DEL-09.

A preparação independe de contas e credenciais reais. Contratação, provisionamento faturável, criação de credenciais reais e ativação exigem autorização específica.

### 18.11. Momento da decisão de ativação operacional

Em 2026-12-24, o proprietário determinou que a decisão sobre ativação operacional do Break-Glass seja tomada na F10. A chegada à F10 não autoriza ativação automática. Preservam-se as deliberações dos §§18.1–18.10, a infraestrutura técnica e a negação por padrão. Não contratar serviços, provisionar infraestrutura externa ou antecipar credenciais ou designações reais.

Continuam pendentes as comprovações operacionais, a validação da infraestrutura definitiva e a homologação. A postergação não dispensa, transfere ou satisfaz critérios de Gate. A F1 prossegue com as parcelas elegíveis da F1.4 (IMPL-008), sem encerrar F1.3 ou o Gate F1.

## 19. Deliberação F1.4 — cadastro institucional de identidades (IMPL-008)

Em 2026-12-25, o proprietário aprovou expressamente as cinco definições e autorizou a implementação controlada de M1-001 (consultar identidade) e M1-002 (criar identidade) na branch `f1/auth-profiles-permissions`, com testes e CI, sem alteração da main ou produção.

1. **Competência de criação.** Root poderá administrar identidades institucionais conforme sua autoridade. Administradores de Tenant somente poderão solicitar ou realizar cadastros nos limites de autorização expressamente concedidos. Preserva-se o ator deliberado do próprio Tenant na RECONCILIACAO-PEN-010-M1 v0.2, §3.1, incluindo a dupla autorização para criação ou alteração da identidade do administrador principal. Não se confere autoridade técnica a Root nem a perfil ordinário pela presente decisão.
2. **Supabase Auth.** Mantém-se como mecanismo técnico de autenticação. O cadastro institucional conserva identidade e histórico próprios, vinculados inequivocamente à identidade autenticada; credencial e endereço de contato não substituem a identidade institucional.
3. **Estado inicial.** Identidade criada permanece sem acesso operacional até a satisfação dos requisitos de ativação, vínculo e autorização.
4. **Associação ao Tenant.** Exige vínculo explícito, autorizado e vigente. Criar identidade não estabelece automaticamente vínculo.
5. **Separação de competências.** Criar identidade, conceder vínculo, atribuir perfil, conceder permissões e ampliar escopos são operações distintas, com controles e auditoria próprios.

O primeiro incremento admite persistência e consulta internas do cadastro, histórico e negação por padrão, sem cadastrar contas reais no provedor, ativar usuários, conceder vínculos, perfis, permissões ou escopos. A atribuição dos atores e o enquadramento PER-030/E3/S2 já deliberados não constituem concessão técnica de acesso; condições, escopos efetivos, alçadas e matriz definitiva continuam subordinados à PEN-002, PEN-010 e PEN-011. A implementação interna não autoriza rota pública ou credencial privilegiada de execução. Preserve-se a separação de Root, a decisão de ativação do Break-Glass na F10 (§18.11), PEN-003 e demais bloqueios vigentes. Não há homologação operacional, encerramento da F1.4 ou do Gate F1.

Referências: documentos mestres 000_1 (seções 75–76), 000_2 (F1.4), 000_3 (IMPL-008) e 000_4 (Administrador do Tenant, PER-030); DOC-033 §§3, 8–12, 41 e 50; DOC-034 §§11–12, 16 e 49; DEC-F1-003; CDF1-M1-001; RECONCILIACAO-PEN-010-M1 v0.2; PEN-011 M1 v1.0; BACKLOG-F1-001 §5.5. A referência histórica à decisão de 2026-12-24 permanece inalterada.

## 20. Deliberação F1.4 — convites institucionais (IMPL-008)

Em 2026-12-25, o proprietário aprovou CONV-01 a CONV-08 para M1-020 a M1-025, preservando os §§18.11 e 19.

1. **CONV-01 — Destinatário.** Vincular o convite à identidade institucional verificável. O e-mail é canal de contato. Preservar a identidade única.
2. **CONV-02 — Vigência.** Validade padrão de 72 horas, expiração automática e utilização única.
3. **CONV-03 — Estados.** Pendente, aceito, recusado, expirado e cancelado. O aceite permanece separado da ativação.
4. **CONV-04 — Consulta.** AT com autorização efetiva consulta convites do próprio Tenant. O destinatário consulta exclusivamente o próprio convite. Não expor segredos.
5. **CONV-05 — Reenvio e renovação.** Reenvio mantém o vencimento original e invalida o mecanismo anterior. Renovação exige nova validação institucional e registro rastreável.
6. **CONV-06 — Cancelamento.** Admitir cancelamento de convite pendente. Após aceite, aplicar o fluxo próprio de gestão de acesso.
7. **CONV-07 — Alteração da intenção.** Alterações de perfil, autorização ou escopo invalidam a intenção anterior e exigem nova manifestação do destinatário.
8. **CONV-08 — Confirmação e entrega.** Usar Supabase Auth para confirmar a identidade e mecanismo individual de aceite de uso único, sem credenciais compartilhadas ou concessões automáticas.

Permanecem a segregação de competências, as exigências de autorização, escopo, histórico e auditoria, e os bloqueios dos Gates. Nenhum convite cria automaticamente vínculo, perfil, permissão ou escopo.

### 20.1. Limites de reenvio e renovação

Em 2026-12-25, o proprietário aprovou os limites quantitativos anteriormente pendentes do §20.

- **CONV-09 — Reenvio (M1-022).** No máximo três reenvios por convite, com intervalo mínimo de 30 minutos entre envios. Preservar o vencimento vigente.
- **CONV-10 — Renovação (M1-023).** No máximo uma renovação por convite, com nova validade de até 72 horas a partir da renovação. A renovação não reinicia a contagem de reenvios.

Preservam-se CONV-01 a CONV-08, os requisitos de autorização e a separação entre convite, vínculo e ativação.

## 21. F1.4 — Onboarding, ativação e primeiro acesso (M1-004)

Em 2026-12-25, o proprietário aprovou as seguintes condições para a continuidade da F1.4.

1. O onboarding exige identidade autenticada e verificada, cadastro institucional, aceite válido do convite e associação institucional comprovada ao Tenant.
2. Exigir somente os dados, confirmações e termos obrigatórios definidos nos documentos oficiais.
3. Manter o vínculo inativo até comprovar a conclusão do onboarding.
4. A ativação exige autorização administrativa expressa, individual, vigente e rastreável.
5. A ativação é independente da atribuição de perfis, permissões e escopos.
6. Impedir o primeiro acesso operacional se qualquer requisito obrigatório estiver ausente, inválido, expirado ou revogado.
7. Registrar as transições, decisões e recusas em histórico auditável.

Preservam-se as competências e salvaguardas da reconciliação PEN-010 M1 v0.2, os escopos PEN-011 M1 v1.0 e os §§19–20.1. A decisão não encerra a F1.4 ou o Gate F1.

## 22. F1.4 — Suspensão, inativação e reativação (M1-005 e M1-006)

Em 2026-12-25, o proprietário aprovou as oito deliberações seguintes.

1. **CICLO-01 — Suspensão.** Bloqueio temporário com motivo obrigatório e preservação do histórico.
2. **CICLO-02 — Inativação.** Bloqueio por prazo indeterminado, preservando identidade e histórico.
3. **CICLO-03 — Competência.** Exigir AT expressamente autorizado, PER-030/E3/S2, no próprio Tenant. Preservar segregação e exigências superiores.
4. **CICLO-04 — Sessões.** Impedir imediatamente novas operações protegidas e invalidar as sessões abrangidas pela medida.
5. **CICLO-05 — Operações pendentes.** Revalidar a elegibilidade antes da efetivação, impedindo operações incompatíveis com o novo estado e preservando o histórico.
6. **CICLO-06 — Reativação.** Exigir decisão administrativa individual, expressa, vigente e rastreável após resolução da causa do bloqueio.
7. **CICLO-07 — Atribuições anteriores.** Impedir restauração automática de privilégios. Exigir revalidação dos vínculos, perfis, concessões e escopos aplicáveis.
8. **CICLO-08 — Isolamento.** Restringir a medida ao Tenant competente, sem bloquear automaticamente vínculos independentes em outros Tenants.

Preservam-se as condições dos §§19–21, os Gates e a decisão sobre ativação do Break-Glass na F10.

## 23. F1.4 — Recuperação e gestão de credenciais (M1-026 a M1-028)

Em 2026-12-25, o proprietário aprovou as decisões seguintes, condicionadas à compatibilidade técnica com o Supabase Auth.

1. **CRED-01 — Provedor.** Utilizar exclusivamente Supabase Auth para recuperar e alterar credenciais.
2. **CRED-02 — Canal.** Utilizar o endereço eletrônico verificado da identidade autenticada.
3. **CRED-03 — Validade.** Exigir mecanismo individual de uso único com validade máxima de 30 minutos.
4. **CRED-04 — Limites.** Admitir no máximo três solicitações por identidade por hora, com intervalo mínimo de cinco minutos e proteção adicional contra abuso por origem.
5. **CRED-05 — Confidencialidade.** Uniformizar as respostas externas sem revelar existência do cadastro, credenciais ou segredos.
6. **CRED-06 — Alteração voluntária.** Exigir autenticação válida e comprovação recente da identidade antes da alteração.
7. **CRED-07 — Sessões.** Invalidar as sessões anteriores da identidade após recuperação. Após alteração voluntária, invalidar as demais sessões e exigir renovação segura da sessão atual.
8. **CRED-08 — Preservação institucional.** Recuperar ou alterar credenciais não elimina suspensão, inativação ou restrições e não restaura vínculos, perfis, permissões ou escopos.
9. **CRED-09 — Auditoria.** Registrar solicitações, decisões, recusas, conclusão e invalidação de sessões sem armazenar senhas ou mecanismos de recuperação.

Preservar a competência do titular e os limites E0/S0 da PEN-011 M1 v1.0, a reconciliação PEN-010 M1 v0.2 e os bloqueios dos §§19–22.

## 24. F1.4 — Ativação e revalidação institucional do vínculo (M1-009)

Em 2026-12-25, o proprietário aprovou as seis deliberações seguintes.

1. **VINC-01.** Permitir a passagem do vínculo inativo para ativo mediante decisão administrativa individual, expressa e vigente.
2. **VINC-02.** Exigir onboarding comprovado, identidade ativa e vínculo válido no próprio Tenant.
3. **VINC-03.** Exigir AT efetivamente autorizado mediante PER-031/E3/S2, preservando segregação e exigências superiores.
4. **VINC-04.** Permitir revalidação do vínculo após reativação da identidade, sem restaurar automaticamente perfis, permissões ou escopos.
5. **VINC-05.** Preservar identidade, Tenant e histórico. Registrar situação anterior, situação posterior, responsável, motivo e evidências.
6. **VINC-06.** Impedir ativação diante de suspensão, inativação, revogação, expiração ou evidência incompatível.

Preservam-se os §§19–23, a separação de competências, a dupla autorização aplicável e os critérios dos Gates. A decisão de ativação do Break-Glass permanece reservada à F10.

## 25. F1.5 — Gestão institucional de perfis e escopos

Deliberações aprovadas pelo proprietário em 2026-12-25, complementares à reconciliação PEN-010 M1 e à PEN-011 M1.

1. **PERF-01.** M1-012 a M1-015 exigem competência funcional específica de gestão de perfis, independente de PER-030.
2. **PERF-02.** M1-016 a M1-019 exigem competência específica de gestão de escopos, independente de PER-031. O escopo não cria permissão.
3. **PERF-03.** Nos casos de dupla autorização, incluindo concessão ou alteração do perfil de Administrador do Tenant, exigir duas identidades reais distintas, expressamente competentes, sem autoautorização e com evidências vinculadas à mesma decisão.
4. **PERF-04.** Utilizar exclusivamente pares de escopos expressamente aprovados. Negar por padrão na ausência de competência, autorização ou evidência válida.

Preservam-se o próprio Tenant, a vedação à autoelevação e à alteração da própria autoridade, os demais recortes de PEN-002, PEN-010 e PEN-011 e as dependências F2/F4. Não se criam códigos PER, designações individuais ou autoridade por inferência.

## 26. Definição G0 de Root na F1 — 27/12/2026

Por manifestação expressa do proprietário na Etapa 1 do encerramento operacional controlado do Gate F1, fica definida a relação proprietário/Root no recorte de [DEC-F0-003, §4.1](DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md). Exige-se ato único vigente, verificável e revogável, associado ao UUID autenticado, sem equivalência automática com o proprietário. O escopo limita-se à verificação da própria autoridade global e ao ingresso auditado em Tenant expressamente autorizado. Não há poderes operacionais implícitos.

Esta decisão resolve a definição antes pendente nesse recorte. Não constitui designação individual, provisionamento, concessão de acesso, aprovação do Gate ou alteração da PEN-003. Break-Glass permanece desativado, com decisão reservada à F10.
