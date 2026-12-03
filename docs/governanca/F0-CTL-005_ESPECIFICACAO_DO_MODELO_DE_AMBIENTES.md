# F0-CTL-005 — ESPECIFICAÇÃO DO MODELO DE AMBIENTES

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-005 — Ambientes  
**Versão:** 1.0  
**Status:** Aprovado pelo proprietário para publicação  
**Natureza:** Especificação institucional e operacional

---

## 1. Finalidade

Estabelecer o modelo institucional e operacional dos ambientes de desenvolvimento, homologação e produção do GESTOQUE.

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

### 2.1 Decisão institucional confirmada

Conforme DEC-F0-002, o GESTOQUE deverá possuir três ambientes logicamente separados:

1. Desenvolvimento;
2. Homologação;
3. Produção.

A separação deverá impedir que atividades de construção e testes sejam confundidas com operações oficiais.

Os detalhes técnicos de implantação, acesso, dados, sincronização e promoção entre ambientes permanecem pendentes de especificação.

### 2.2 Responsabilidade pela homologação

Conforme DEC-F0-001, a homologação formal das entregas é responsabilidade exclusiva do proprietário do GESTOQUE.

Colaboradores e responsáveis técnicos poderão executar testes, avaliações e apresentar evidências, mas não substituirão a aceitação formal do proprietário.

## 3. Princípios obrigatórios

Os três ambientes deverão observar os seguintes princípios:

1. Separação de finalidade e operação.
2. Preservação do isolamento entre Tenants.
3. Respeito às zonas de governança G0–G4.
4. Controle de identidade, permissões e escopos.
5. Rastreabilidade das versões e alterações.
6. Proteção dos dados e registros históricos.
7. Homologação proporcional ao risco e impacto.
8. Proibição de utilizar produção como ambiente ordinário de testes.
9. Preservação da auditoria e da integridade dos registros.
10. Promoção controlada de versões entre ambientes.

A existência de ambientes distintos, por si só, não comprova a implementação efetiva desses controles.

## 4. Ambiente de desenvolvimento

### 4.1 Finalidade

Ambiente destinado à construção, configuração, correção e execução de testes técnicos durante o desenvolvimento do produto.

### 4.2 Atividades permitidas

- Desenvolvimento de funcionalidades autorizadas.
- Testes unitários e técnicos.
- Correções e ajustes controlados.
- Testes de integração.
- Verificações de segurança.
- Avaliação de alterações antes da homologação.

### 4.3 Restrições

- Não deverá ser utilizado para operações oficiais.
- Não deverá alterar diretamente dados de produção.
- Não deverá servir como ambiente de homologação formal.
- Não poderá modificar elementos G0 por iniciativa ordinária do desenvolvimento.
- Alterações deverão respeitar requisitos, decisões e controle de mudanças.

### 4.4 Dados

A utilização de dados de teste deverá preservar a privacidade, o isolamento entre Tenants e a integridade dos ambientes oficiais.

A eventual utilização de cópias de dados de produção dependerá de política específica, proteção adequada e autorização formal.

## 5. Ambiente de homologação

### 5.1 Finalidade

Ambiente destinado à validação funcional, operacional, técnica e de segurança das entregas antes de sua disponibilização em produção.

### 5.2 Atividades permitidas

- Testes de aceitação.
- Testes de regressão.
- Validação dos fluxos operacionais.
- Testes de permissões e escopos.
- Verificação de isolamento entre Tenants.
- Testes de integrações, quando aplicáveis.
- Avaliação de correções e novas versões.
- Produção de evidências para homologação formal.

### 5.3 Restrições

- Não deverá ser confundido com produção.
- Não deverá gerar operações comerciais ou financeiras oficiais.
- Não deverá alterar registros oficiais de produção.
- Não poderá ser utilizado para contornar permissões ou controles de governança.
- A homologação técnica não substitui a homologação formal do proprietário.

### 5.4 Dados

Deverá existir uma política de dados de homologação que preserve a segurança e a privacidade.

A preferência por dados fictícios, anonimizados ou adequadamente protegidos é adotada como diretriz deste modelo. A política técnica definitiva deverá estabelecer as condições de utilização, acesso, atualização e descarte desses dados.

## 6. Ambiente de produção

### 6.1 Finalidade

Ambiente oficial de operação do GESTOQUE, destinado à utilização efetiva pelos Tenants e seus usuários autorizados.

### 6.2 Regras obrigatórias

- Receber somente versões aprovadas para disponibilização.
- Preservar a integridade dos dados e registros históricos.
- Aplicar os controles de identidade, autorização e escopo.
- Manter o isolamento entre Tenants.
- Preservar auditoria e rastreabilidade.
- Restringir alterações diretas e não autorizadas.
- Observar os procedimentos de recuperação e continuidade.
- Não ser utilizado como ambiente ordinário de desenvolvimento ou testes.

### 6.3 Operações oficiais

Os registros realizados em produção deverão ser tratados como fatos operacionais oficiais, sujeitos às regras de negócio, máquinas de estado, auditoria e mecanismos de reversão definidos na arquitetura.

## 7. Relação entre os ambientes

O fluxo operacional estabelecido é:

**Desenvolvimento → Homologação → Produção**

### 7.1 Desenvolvimento para homologação

A disponibilização de uma versão em homologação deverá considerar:

- identificação da versão;
- referência às alterações realizadas;
- testes técnicos pertinentes;
- registro de eventuais limitações;
- compatibilidade com os requisitos aprovados.

### 7.2 Homologação para produção

A promoção deverá depender de:

- testes aplicáveis concluídos;
- evidências registradas;
- avaliação dos riscos e impactos;
- ausência de bloqueios críticos não resolvidos;
- homologação formal do proprietário;
- identificação inequívoca da versão aprovada.

### 7.3 Promoção e retorno de versão

A estratégia técnica de implantação, promoção, reversão e compatibilidade entre versões deverá ser definida em especificação própria, integrada ao controle de mudanças e ao controle de versões.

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

1. Modelo dos três ambientes documentado.
2. Finalidade e limites de cada ambiente definidos.
3. Regras de acesso e proteção estabelecidas.
4. Política de dados definida.
5. Fluxo de promoção de versões especificado.
6. Responsabilidades institucionais e técnicas identificadas.
7. Relação com segurança, auditoria, backup e recuperação estabelecida.
8. Evidências de separação efetiva dos ambientes.
9. Aprovação formal do proprietário.

A aprovação desta especificação documental não comprova, isoladamente, que os ambientes estejam tecnicamente implantados ou separados.

## 14. Estado e aprovação

**Estado:** Aprovado pelo proprietário e publicado.

**Aprovação:** autorização expressa do proprietário em 2026-12-03.

**Encerramento do controle:** não declarado. Dependerá da apresentação e validação das evidências técnicas previstas neste documento.

---

**FIM DO DOCUMENTO — F0-CTL-005**
