# F0-CTL-008 — PROCEDIMENTO DE CRITÉRIOS DE PASSAGEM E ENCERRAMENTO DA F0

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-008 — Critérios de Passagem  
**Versão documental:** 1.2  
**Status:** Aprovado pelo proprietário e publicado — documento canônico, versão 1.1  
**Natureza:** Procedimento institucional de avaliação, evidências e autorização de passagem de fase

---

## 1. Finalidade

Estabelecer os critérios, as evidências e o procedimento institucional para avaliar a conclusão da Fase F0 — Governança e Preparação e decidir sobre a autorização de início da F1 — Fundação da Plataforma.

Este documento operacionaliza o F0-CTL-008 previsto no REG-F0-001 e os critérios de passagem estabelecidos no Roadmap Mestre.

A publicação deste procedimento não representa aprovação automática do Gate F0 nem autorização para iniciar a F1.

## 2. Fundamentos documentais

Este procedimento observa:

- Documento Mestre de Requisitos v1.0;
- Roadmap Mestre de Desenvolvimento v1.0;
- Matriz Operacional de Implementação v1.0;
- Matriz de Perfis v1.0;
- REG-F0-001 — Registro Institucional de Decisões e Pendências — F0;
- DOC-003 — Requisitos Funcionais, Regras de Negócio e Matriz de Autoridade;
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade;
- DOC-042 — Arquitetura de Backup, Recuperação, Continuidade e Resiliência;
- F0-CTL-005 — Modelo de Ambientes;
- F0-CTL-006 — Controle de Mudanças;
- F0-CTL-007 — Controle de Versões.

## 3. Princípios de passagem

A avaliação da passagem deverá observar:

1. Nenhuma fase será considerada concluída apenas pela publicação de documentos.
2. Toda conclusão deverá possuir evidência verificável.
3. A documentação oficial deverá ser coerente com os documentos mestres e especificações aprovadas.
4. Pendências deverão ser identificadas, classificadas e avaliadas quanto ao impacto sobre a fase seguinte.
5. Pendências críticas não poderão ser transferidas para a F1 quando comprometerem sua segurança, integridade ou viabilidade.
6. A aprovação de um procedimento não equivale à comprovação de sua implantação.
7. Testes e avaliações técnicas poderão ser executados por colaboradores, mas não substituem a homologação formal do proprietário.
8. A passagem de fase depende de aprovação explícita do proprietário do GESTOQUE.

## 4. Critérios de avaliação do Gate F0

O Gate F0 deverá avaliar, no mínimo, os seguintes requisitos:

### 4.1 Baseline documental

Deverá existir identificação clara dos documentos oficiais, de sua autoridade e de suas relações.

Evidências esperadas:

- quatro documentos mestres oficiais em PDF;
- identificação das cópias DOCX como documentos de trabalho;
- especificações arquiteturais e registros institucionais identificados;
- índice documental coerente;
- ausência de divergências documentais críticas sem tratamento formal.

### 4.2 Governança G0–G4

Deverão estar documentados os fundamentos de governança, classificação, proteção e autoridade.

Evidências esperadas:

- classificação das zonas;
- identificação dos elementos protegidos;
- regras de alteração;
- responsabilidades e autoridades;
- tratamento das lacunas de governança;
- situação documental aprovada e coerente.

A relação entre a autoridade institucional do proprietário e a autoridade operacional do Root deverá estar suficientemente esclarecida para os controles que dependam dessa distinção.

### 4.3 Registro de decisões e pendências

Deverão existir registros que permitam distinguir:

- decisões confirmadas;
- decisões consolidadas;
- pendências;
- itens aguardando validação;
- pendências que bloqueiam a F1;
- pendências que podem ser tratadas em fases posteriores.

As pendências bloqueadoras deverão estar resolvidas ou formalmente encaminhadas de maneira compatível com a arquitetura aprovada.

### 4.4 Modelo de ambientes e homologação

O modelo vigente contempla dois ambientes operacionais:

- Desenvolvimento;
- Produção.

A Homologação constitui uma etapa formal de governança realizada pelo proprietário dentro do ambiente de Desenvolvimento do Lovable, sem exigir ambiente técnico independente.

O fluxo institucional permanece Desenvolvimento → Homologação → Produção, conforme DEC-F0-002 e F0-CTL-005.

Evidências esperadas:

- especificação aprovada do modelo de ambientes;
- identificação da versão submetida à homologação;
- registros e resultados dos testes pertinentes;
- decisão formal do proprietário;
- identificação da versão efetivamente publicada em Produção;
- rastreabilidade entre versão homologada e versão publicada, quando tecnicamente comprovável;
- registro explícito de eventual impossibilidade de comprovar essa correspondência.

A especificação aprovada não será considerada prova suficiente da operacionalização técnica dos controles.

Não será exigida a implantação de um terceiro ambiente técnico de Homologação, pois essa premissa foi substituída pela DEC-F0-002 revisada.

### 4.5 Controle de mudanças

Deverá existir processo institucional de mudança.

Evidências esperadas:

- procedimento aprovado;
- identificação e registro das solicitações;
- classificação de risco e impacto;
- aprovação prévia;
- implementação controlada;
- testes;
- evidências;
- homologação aplicável;
- atualização documental.

Deverá ser demonstrado que o processo pode ser aplicado às mudanças do projeto.

### 4.6 Controle de versões

Deverá existir mecanismo de acompanhamento de versões.

Evidências esperadas:

- procedimento aprovado;
- identificação das versões;
- rastreabilidade dos commits;
- relação entre mudanças e implementações;
- identificação das versões por ambiente;
- correspondência entre testes, evidências e versões;
- identificação das versões homologadas.

A estratégia definitiva de releases poderá permanecer como pendência técnica, desde que isso não comprometa o mecanismo mínimo de acompanhamento exigido pelo Gate.

## 5. Critérios de preparação da F1

Além dos controles institucionais da F0, o REG-F0-001 exige que os artefatos preparatórios da F1 estejam disponíveis para avaliação.

Deverão ser preparados e avaliados:

1. Matriz de entidades.
2. Matriz de perfis e permissões.
3. Matriz de estados e transições.
4. Matriz de requisitos.
5. Backlog controlado da F1.

Esses artefatos deverão manter coerência com os documentos mestres e as especificações oficiais.

A existência de conteúdo preliminar não significa que esteja validado ou pronto para implementação.

As pendências críticas deverão ser resolvidas antes de qualquer implementação que dependa delas.

## 6. Classificação dos resultados da avaliação

Cada critério deverá receber uma das seguintes classificações:

**Atendido**

Existe documentação e evidência suficiente para demonstrar o cumprimento do critério.

**Parcialmente atendido**

Existe documentação ou implementação parcial, mas faltam evidências ou providências necessárias.

**Não atendido**

O requisito não foi cumprido ou não há evidência suficiente para demonstrá-lo.

**Bloqueado por pendência**

A avaliação depende de decisão, validação ou providência ainda não concluída.

**Não aplicável**

O critério não se aplica ao objeto avaliado, com justificativa documentada e aprovação quando necessária.

A ausência de evidência não deverá ser interpretada como cumprimento presumido.

## 7. Registro de evidências

Cada critério avaliado deverá possuir registro contendo, no mínimo:

- identificador do critério;
- descrição;
- resultado da avaliação;
- documento ou artefato relacionado;
- localização da evidência;
- versão ou commit, quando aplicável;
- responsável pela avaliação;
- data da avaliação;
- pendências identificadas;
- justificativa;
- decisão necessária;
- resultado de eventual reavaliação.

As evidências deverão ser verificáveis e preservar sua rastreabilidade.

Quando houver teste técnico, deverão ser registrados o escopo, o resultado e a evidência correspondente.

## 8. Procedimento de avaliação do Gate

A avaliação deverá seguir esta sequência:

1. Consolidar a relação dos critérios de passagem.
2. Identificar os documentos e artefatos correspondentes.
3. Verificar a coerência com os documentos mestres e especificações.
4. Verificar as evidências de implantação dos controles aplicáveis.
5. Classificar cada critério.
6. Identificar pendências e seus impactos sobre a F1.
7. Elaborar relatório consolidado de avaliação.
8. Apresentar o resultado ao proprietário.
9. Realizar as correções ou complementações determinadas.
10. Submeter novamente os critérios afetados, quando necessário.
11. Obter decisão formal do proprietário sobre o Gate F0.
12. Registrar a decisão e atualizar a documentação institucional.

## 9. Decisão sobre a passagem

O resultado da avaliação deverá ser apresentado ao proprietário em uma das seguintes condições:

**Aprovado para passagem**

Os critérios obrigatórios foram atendidos, as evidências são suficientes e não existem bloqueios incompatíveis com o início da F1.

**Aprovado com ressalvas formalmente autorizadas**

Existem pendências que não comprometem os fundamentos necessários à F1 e cujo tratamento posterior foi expressamente autorizado pelo proprietário, com justificativa e limites registrados.

Essa condição não poderá ser utilizada para transferir pendências críticas ou contornar requisitos obrigatórios.

**Não aprovado**

Existem critérios não atendidos, evidências insuficientes ou pendências que impedem a passagem.

**Aguardando complementação**

A avaliação não pode ser concluída por ausência de documentos, evidências ou decisões necessárias.

A classificação técnica do resultado não substitui a decisão formal do proprietário.

## 10. Autoridade de aprovação

Compete exclusivamente ao proprietário do GESTOQUE:

- avaliar o relatório consolidado;
- decidir sobre a suficiência das evidências;
- homologar formalmente os controles e entregas;
- decidir sobre pendências institucionais;
- aprovar ou rejeitar o encerramento da F0;
- autorizar expressamente a passagem para a F1.

A execução de testes ou a manifestação técnica de colaboradores não substitui essa autoridade.

A aprovação do Gate F0 não autoriza alterações arquiteturais ou implementação de requisitos ainda pendentes.

## 11. Registro da decisão de passagem

A decisão formal deverá conter:

- fase avaliada;
- data;
- versão dos documentos de referência;
- resultado de cada critério;
- pendências remanescentes;
- ressalvas autorizadas;
- evidências analisadas;
- decisão do proprietário;
- autorização ou não para início da F1;
- identificação do registro institucional correspondente.

A decisão deverá ser preservada no histórico documental do projeto.

## 12. Pendências que não serão presumidas como resolvidas

A avaliação do Gate F0 deverá verificar expressamente, entre outras, as seguintes situações:

1. Evidências de aplicação efetiva das zonas de governança G0–G4.
2. Critérios e mecanismos de congelamento e descongelamento de elementos protegidos.
3. Relação formal entre a autoridade institucional do proprietário e a autoridade operacional do Root.
4. Evidências da realização de homologação formal pelo proprietário.
5. Identificação verificável da versão atualmente publicada em Produção e sua correspondência com o código-fonte.
6. Institucionalização operacional do controle de mudanças.
7. Mecanismo efetivo de acompanhamento e rastreabilidade de versões.
8. Pendências críticas identificadas no REG-F0-001.
9. Preparação e validação dos artefatos exigidos para a F1.

A aprovação expressa do M-GOV-001 pelo proprietário em 03/12/2026 está confirmada. A antiga indicação de minuta no arquivo de trabalho será regularizada por revisão documental correspondente, não constituindo pendência de aprovação ainda em aberto.

A publicação dos documentos e a aprovação de suas redações não resolvem automaticamente as pendências operacionais acima.

## 13. Critérios de encerramento do F0-CTL-008

O controle poderá ser considerado documentalmente concluído quando:

- o procedimento estiver aprovado;
- os critérios de passagem estiverem definidos;
- a classificação dos resultados estiver estabelecida;
- o procedimento de avaliação estiver definido;
- os requisitos de evidência estiverem estabelecidos;
- a autoridade de aprovação estiver identificada;
- o mecanismo de registro da decisão estiver definido;
- o documento estiver publicado no repositório institucional.

O encerramento documental do F0-CTL-008 não significa que o Gate F0 tenha sido aprovado.

## 14. Estado e aprovação

**Estado:** Aprovado pelo proprietário e publicado.

**Aprovação:** manifestação expressa do proprietário registrada em 2026-12-03.

**Encerramento do F0-CTL-008:** não declarado.

**Gate F0:** excepcionalmente dispensado como condição prévia para o início da nova F1, exclusivamente nos termos da DEC-F0-003. Essa dispensa não declara o encerramento operacional integral dos controles F0.

**Autorização para F1:** concedida expressamente pelo proprietário em 2026-12-03, conforme DEC-F0-003. A autorização não equivale à homologação da F1 nem autoriza a passagem para F2.

---

**FIM DO DOCUMENTO — F0-CTL-008**


## 15. Histórico de revisão

| Versão | Data | Descrição | Status |
|---|---|---|---|
| 1.0 | 2026-12-03 | Procedimento canônico inicial de critérios de passagem e encerramento da F0 | Substituída |
| 1.1 | 2026-12-03 | Alinhamento ao modelo vigente de ambientes e regularização da situação de aprovação do M-GOV-001 | Aprovada e publicada |
| 1.2 | 2026-12-03 | Registro da exceção DEC-F0-003: dispensa do Gate F0 como condição prévia para a nova F1, sem declarar encerramento operacional integral dos controles F0 | Aprovada e publicada |


## 16. Exceção institucional específica — DEC-F0-003

O proprietário autorizou expressamente, em 2026-12-03, o início da nova implementação do GESTOQUE pela F1, dispensando a avaliação retrospectiva de evidências operacionais referentes à implementação anterior.

Para esta nova implementação, o Gate F0 fica excepcionalmente dispensado como condição prévia para o início da F1. A decisão está formalizada na [DEC-F0-003](../especificacao/DEC-F0-003_AUTORIZACAO_EXCEPCIONAL_DE_ABERTURA_DA_F1.md) e no registro de mudança [MUD-2026-001](MUD-2026-001_REGISTRO_DE_ABERTURA_EXCEPCIONAL_DA_F1.md).

A exceção não altera os critérios gerais deste procedimento para futuras passagens, não declara os controles F0 operacionalmente concluídos e não presume evidências inexistentes. Os controles e fundamentos G0 continuam obrigatórios durante a construção. As pendências que dependam de definição específica permanecem bloqueadoras para os componentes correspondentes.

A F1 deverá cumprir integralmente seu próprio gate e receber homologação formal do proprietário antes de qualquer passagem para F2. A decisão não autoriza publicação em Produção.
