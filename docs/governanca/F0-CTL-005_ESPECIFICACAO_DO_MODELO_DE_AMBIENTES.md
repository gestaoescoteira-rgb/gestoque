# F0-CTL-005 — ESPECIFICAÇÃO DO MODELO DE AMBIENTES

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-005 — Ambientes  
**Versão:** 1.1  
**Status:** Aprovado pelo proprietário e publicado — versão 1.1  
**Natureza:** Especificação institucional e operacional

---

## 1. Finalidade

Estabelecer o modelo institucional dos ambientes e das etapas de desenvolvimento, homologação e produção do GESTOQUE, distinguindo ambientes técnicos de etapas de governança.

Este documento complementa os documentos mestres e as especificações arquiteturais. Não substitui requisitos existentes, não altera decisões confirmadas e não autoriza escolhas técnicas ainda pendentes.

## 2. Base documental e decisões já confirmadas

Esta especificação observa especialmente:

- Documento Mestre de Requisitos v1.0;
- Roadmap Mestre de Desenvolvimento v1.0;
- Matriz Operacional de Implementação v1.0;
- Matriz de Perfis v1.0;
- REG-F0-001;
- M-GOV-001;
- DOC-017 — Segurança, Auditoria e Rastreabilidade;
- DOC-040 — Integrações Externas;
- DOC-042 — Backup, Recuperação, Continuidade e Resiliência.

### 2.1 Decisão institucional confirmada — versão revisada

Conforme DEC-F0-002, em sua redação revisada em 2026-12-03, o GESTOQUE terá dois ambientes operacionais:

1. **Desenvolvimento:** projeto de desenvolvimento no Lovable, sincronizado com o GitHub;
2. **Produção:** versão publicada no Lovable.

A **Homologação** permanece como etapa formal de governança, realizada pelo proprietário dentro do próprio ambiente de Desenvolvimento do Lovable. Não será exigido um terceiro ambiente técnico separado para homologação.

A separação de finalidade deverá impedir que atividades de construção e testes sejam confundidas com operações oficiais. O fluxo de governança permanece **Desenvolvimento → Homologação → Produção**.

A versão atualmente publicada no Lovable é considerada tecnicamente em Produção e permanecerá nesse estado até que o proprietário execute manualmente uma nova publicação. A publicação é decisão e ação exclusiva do proprietário; não ocorre automaticamente após homologação ou sincronização com o GitHub.

Os detalhes técnicos de implantação, controle de acesso, dados, sincronização, identificação da versão homologada e promoção permanecem sujeitos às especificações e evidências operacionais pertinentes.

### 2.2 Responsabilidade pela homologação

Conforme DEC-F0-001, a homologação formal das entregas é responsabilidade exclusiva do proprietário do GESTOQUE.

Colaboradores e responsáveis técnicos poderão executar testes, avaliações e apresentar evidências, mas não substituirão a aceitação formal do proprietário.

## 3. Princípios obrigatórios

Os dois ambientes operacionais e as três etapas do fluxo de governança deverão observar os seguintes princípios:

1. Separação de finalidade entre Desenvolvimento e Produção, com Homologação formal como etapa controlada dentro de Desenvolvimento.
2. Preservação do isolamento entre Tenants.
3. Respeito às zonas de governança G0–G4.
4. Controle de identidade, permissões e escopos.
5. Rastreabilidade das versões e alterações.
6. Proteção dos dados e registros históricos.
7. Homologação proporcional ao risco e impacto.
8. Proibição de utilizar produção como ambiente ordinário de testes.
9. Preservação da auditoria e da integridade dos registros.
10. Publicação controlada de versões em Produção, exclusivamente por ação manual do proprietário.

A existência dos ambientes e a execução da homologação, por si sós, não comprovam a implementação efetiva desses controles.

## 4. Ambiente de desenvolvimento

### 4.1 Finalidade

Ambiente destinado à construção, configuração, correção, execução de testes técnicos e realização da homologação formal do produto.

### 4.2 Atividades permitidas

- Desenvolvimento de funcionalidades autorizadas.
- Testes unitários e técnicos.
- Correções e ajustes controlados.
- Testes de integração.
- Verificações de segurança.
- Avaliação de alterações antes da homologação formal.
- Execução da homologação formal pelo proprietário, em área/versão identificável do próprio ambiente de Desenvolvimento do Lovable.

### 4.3 Restrições

- Não deverá ser utilizado para operações oficiais.
- Não deverá alterar diretamente dados de produção.
- Não deverá ser confundido com Produção nem utilizado para operações oficiais.
- Não poderá modificar elementos G0 por iniciativa ordinária do desenvolvimento.
- Alterações deverão respeitar requisitos, decisões e controle de mudanças.

### 4.4 Dados

A utilização de dados de teste deverá preservar a privacidade, o isolamento entre Tenants e a integridade dos ambientes oficiais.

A eventual utilização de cópias de dados de produção dependerá de política específica, proteção adequada e autorização formal.

## 5. Homologação formal no ambiente de Desenvolvimento

### 5.1 Natureza e localização

A Homologação não constitui um terceiro ambiente operacional independente. É uma etapa formal de validação realizada pelo proprietário dentro do próprio ambiente de Desenvolvimento do Lovable.

A execução deverá permitir identificar claramente a versão ou conjunto de alterações submetido à avaliação, as evidências examinadas, o resultado e a decisão do proprietário.

### 5.2 Atividades de homologação

- Testes de aceitação.
- Testes de regressão proporcionais ao risco.
- Validação dos fluxos operacionais.
- Testes de permissões e escopos.
- Verificação de isolamento entre Tenants.
- Testes de integrações, quando aplicáveis.
- Avaliação de correções e novas versões.
- Registro das evidências e da decisão formal do proprietário.

### 5.3 Restrições

- A homologação no ambiente de Desenvolvimento não transforma esse ambiente em Produção.
- Não deverá gerar operações comerciais ou financeiras oficiais.
- Não deverá alterar registros oficiais da versão publicada em Produção.
- Não poderá ser utilizada para contornar permissões ou controles de governança.
- Testes técnicos e aprovação informal não substituem a homologação formal do proprietário.
- Alterações posteriores que afetem o conteúdo homologado deverão ser submetidas a nova avaliação, conforme risco e impacto.

### 5.4 Dados

A construção e a homologação inicial utilizarão dados simulados/fictícios, sem conexão com banco de dados real nesta etapa.

Os dados simulados deverão respeitar os modelos, regras, estados, permissões e limites definidos nas especificações aprovadas. A integração com banco de dados real será objeto de decisão e implementação posterior, sem antecipação de tecnologia nesta especificação.

## 6. Ambiente de Produção

### 6.1 Finalidade

Ambiente oficial correspondente à versão publicada no Lovable. A versão atualmente publicada já se encontra tecnicamente neste estado e permanecerá em Produção até nova publicação manual realizada pelo proprietário.

A classificação técnica como Produção não significa, por si só, que a aplicação já disponha de todas as funcionalidades operacionais ou esteja autorizada para operação institucional plena. A entrada em operação efetiva depende dos gates, homologações e autorizações institucionais aplicáveis.

### 6.2 Regras obrigatórias

- Receber somente versões cuja publicação tenha sido expressamente decidida e executada manualmente pelo proprietário.
- Preservar a integridade dos dados e registros históricos.
- Aplicar os controles de identidade, autorização e escopo.
- Manter o isolamento entre Tenants.
- Preservar auditoria e rastreabilidade.
- Restringir alterações diretas e não autorizadas.
- Observar os procedimentos de recuperação e continuidade.
- Não ser utilizado como ambiente ordinário de desenvolvimento ou testes.

### 6.3 Operações oficiais

Os registros realizados em produção deverão ser tratados como fatos operacionais oficiais, sujeitos às regras de negócio, máquinas de estado, auditoria e mecanismos de reversão definidos na arquitetura.

## 7. Fluxo de governança e publicação

O fluxo institucional permanece:

**Desenvolvimento → Homologação → Produção**

Esse fluxo representa etapas de governança e não três ambientes técnicos independentes.

### 7.1 Desenvolvimento e preparação para homologação

A versão submetida à homologação deverá considerar:

- identificação da versão ou commit de referência;
- referência às alterações realizadas;
- testes técnicos pertinentes;
- registro de eventuais limitações;
- compatibilidade com os requisitos aprovados.

### 7.2 Homologação formal

O proprietário realizará a homologação dentro do ambiente de Desenvolvimento do Lovable. A decisão deverá estar associada à versão ou conjunto de alterações efetivamente avaliado e às evidências correspondentes.

A aprovação em homologação não publica automaticamente a aplicação e não altera o estado da versão que já se encontra em Produção.

### 7.3 Publicação em Produção

A publicação no Lovable será um comando manual, executado exclusivamente pelo proprietário, a seu critério.

A versão publicada passa a constituir a versão de Produção e permanece nesse estado até nova publicação. Sincronização do GitHub com o Lovable, alterações no ambiente de Desenvolvimento ou homologação não equivalem a publicação.

Antes da publicação, deverão ser observados os testes, evidências, controles de mudança, identificação da versão e demais critérios institucionais aplicáveis. A publicação técnica não substitui a autorização institucional para operação plena ou passagem de fase.

### 7.4 Retorno de versão

A estratégia técnica de reversão, recuperação e compatibilidade entre versões deverá ser definida em especificação própria, integrada ao controle de mudanças e ao controle de versões.

Não se deverá confundir rollback de versão com recuperação de dados por backup, conforme DOC-042.

## 8. Acesso e responsabilidades

O acesso a cada ambiente deverá respeitar:

- identidade do usuário;
- permissões concedidas;
- escopo de atuação;
- contexto do Tenant;
- segregação de funções;
- registro de operações relevantes.

A matriz definitiva de acesso técnico e operacional ainda deverá ser especificada.

A definição de responsáveis por implantação, aprovação técnica, execução de testes e manutenção deverá ser formalizada sem confundir autoridade institucional do proprietário com autoridade operacional de identidades internas da plataforma, como Root.

## 9. Segurança, auditoria e governança

Os ambientes deverão observar os controles de segurança e rastreabilidade definidos nos documentos arquiteturais.

Deverão ser verificáveis, conforme aplicável:

- identificação do ambiente;
- identificação da versão;
- registros de acesso;
- alterações de configuração;
- operações privilegiadas;
- mudanças relevantes;
- eventos de implantação;
- resultados de testes;
- homologações;
- incidentes e recuperações.

A separação dos ambientes não poderá ser utilizada para enfraquecer controles G0 ou contornar o modelo de autorização.

## 10. Backup, recuperação e continuidade

A estratégia de backup e recuperação deverá observar o DOC-042.

Este documento não define:

- frequência de backup;
- política definitiva de retenção;
- RPO;
- RTO;
- granularidade de recuperação;
- infraestrutura de contingência;
- periodicidade dos testes de restauração.

Essas definições permanecem pendentes e deverão ser tratadas na especificação técnica correspondente.

Os testes de recuperação deverão ocorrer em ambiente controlado sempre que tecnicamente possível, sem colocar dados produtivos em risco.

## 11. Decisões técnicas ainda pendentes

A aprovação deste modelo não representa aprovação automática das seguintes escolhas:

1. Provedor de hospedagem.
2. Arquitetura física ou lógica de infraestrutura.
3. Separação de projetos, serviços e bancos de dados.
4. Tecnologia e estratégia de implantação.
5. Gestão de credenciais e segredos.
6. Política técnica definitiva de dados de homologação.
7. Processo técnico de promoção de versões.
8. Responsáveis técnicos por implantação e manutenção.
9. Monitoramento, alertas e observabilidade.
10. Frequência e retenção de backups.
11. RPO e RTO.
12. Estratégia de rollback e recuperação.

Cada decisão deverá ser documentada e aprovada conforme sua natureza e impacto.

## 12. Relação com os demais controles F0

Este controle deverá manter coerência com:

- F0-CTL-001 — Baseline documental;
- F0-CTL-002 — Registro de decisões;
- F0-CTL-003 — Registro de pendências;
- F0-CTL-004 — Governança G0–G4;
- F0-CTL-006 — Controle de mudanças;
- F0-CTL-007 — Controle de versões;
- F0-CTL-008 — Critérios de passagem.

F0-CTL-005 não substitui os controles de mudança, versionamento, homologação ou passagem de fase.

## 13. Critérios de encerramento de F0-CTL-005

O controle somente poderá ser considerado concluído quando houver:

1. Modelo dos dois ambientes operacionais e das três etapas de governança documentado.
2. Finalidade e limites de Desenvolvimento e Produção, bem como da Homologação formal em Desenvolvimento, definidos.
3. Regras de acesso e proteção estabelecidas.
4. Política de dados definida.
5. Fluxo de homologação em Desenvolvimento e publicação manual em Produção especificado.
6. Responsabilidades institucionais e técnicas identificadas.
7. Relação com segurança, auditoria, backup e recuperação estabelecida.
8. Evidências de identificação e separação de finalidade dos ambientes, bem como de execução controlada da homologação e publicação.
9. Aprovação formal do proprietário.

A aprovação desta especificação documental não comprova, isoladamente, que os ambientes estejam tecnicamente implantados ou separados.

## 14. Estado e aprovação

**Estado:** Aprovado pelo proprietário e publicado — versão 1.1.

**Aprovação:** versão 1.0 aprovada em 2026-12-03; revisão 1.1 aprovada expressamente pelo proprietário em 2026-12-03.

**Histórico:** versão 1.1 substitui a exigência de três ambientes técnicos independentes. Homologação passa a ocorrer formalmente no ambiente de Desenvolvimento do Lovable; Produção corresponde à versão publicada manualmente pelo proprietário.

**Encerramento do controle:** não declarado. Dependerá da apresentação e validação das evidências técnicas previstas neste documento.

---

## 15. Histórico de revisão

| Versão | Data | Descrição | Status |
|---|---|---|---|
| 1.0 | 2026-12-03 | Modelo inicial com três ambientes logicamente separados | Substituída |
| 1.1 | 2026-12-03 | Revisão aprovada: homologação formal no ambiente de Desenvolvimento do Lovable; Produção definida pela publicação manual do proprietário; dados simulados na etapa inicial | Aprovada e publicada |

---

**FIM DO DOCUMENTO — F0-CTL-005**
