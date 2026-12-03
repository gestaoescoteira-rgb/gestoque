# F0-CTL-006 — PROCEDIMENTO DE CONTROLE DE MUDANÇAS

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-006 — Controle de Mudanças  
**Versão:** 1.0  
**Status:** Aprovado pelo proprietário e publicado  
**Natureza:** Procedimento institucional de governança

---

## 1. Finalidade

Estabelecer o procedimento operacional para registrar, analisar, aprovar, executar, testar e institucionalizar mudanças no GESTOQUE.

Este documento operacionaliza as regras já estabelecidas no REG-F0-001, no DOC-003 e nos documentos mestres.

Não cria uma nova arquitetura, não substitui decisões existentes e não autoriza alterações sem aprovação.

## 2. Fundamentos documentais

Este procedimento observa:

- Documento Mestre de Requisitos v1.0;
- Roadmap Mestre de Desenvolvimento v1.0;
- Matriz Operacional de Implementação v1.0;
- Matriz de Perfis v1.0;
- REG-F0-001;
- DOC-003;
- DOC-017;
- documentos arquiteturais DOC-001 a DOC-042;
- especificações de governança aplicáveis.

O processo obrigatório de mudança já está definido na seção 8 do REG-F0-001.

## 3. Princípios obrigatórios

Toda mudança deverá respeitar:

1. Documentação oficial vigente.
2. Autoridade do proprietário.
3. Classificação G0–G4.
4. Proteção dos elementos estruturais.
5. Análise de impacto e dependências.
6. Preservação do isolamento entre Tenants.
7. Rastreabilidade das alterações.
8. Testes proporcionais ao risco.
9. Homologação formal quando aplicável.
10. Controle de versões e histórico.

Nenhuma alteração poderá ser considerada aprovada apenas por ter sido tecnicamente executada.

## 4. Fluxo institucional de mudança

Toda mudança estrutural ou institucional deverá seguir a sequência já estabelecida no REG-F0-001:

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

A aprovação da proposta não representa automaticamente homologação da implementação.

Mudanças não aprovadas não poderão ser publicadas como decisões oficiais.

## 5. Classificação da mudança

Toda proposta deverá identificar sua natureza e os elementos afetados.

### 5.1 Classificação por risco

Será observada a classificação já documentada no DOC-003:

**Baixo**
- Ajustes visuais;
- textos;
- pequenos ajustes de UX;
- correções sem impacto funcional relevante.

**Médio**
- alterações de fluxo;
- novas regras de negócio;
- alterações de comportamento;
- alterações de relatórios.

**Alto**
- alterações de dados;
- permissões;
- estoque;
- financeiro;
- workflows críticos;
- integrações.

**Crítico**
- multi-tenancy;
- segurança;
- Root;
- autorização;
- auditoria;
- banco estrutural;
- isolamento de dados;
- mecanismos de governança.

A classificação deverá considerar o impacto real e não apenas a dimensão aparente da alteração.

### 5.2 Classificação por zona de governança

A proposta deverá identificar os elementos G0, G1, G2, G3 ou G4 afetados.

A classificação de risco não substitui a classificação de governança.

Uma alteração aparentemente pequena poderá exigir tratamento rigoroso quando atingir elemento protegido.

## 6. Autoridades e aprovações

### 6.1 Proprietário do GESTOQUE

Compete ao proprietário:

- aprovar mudanças institucionais e estruturais;
- aprovar mudanças de arquitetura e regras de negócio;
- decidir pendências institucionais;
- autorizar publicações estruturais;
- homologar formalmente as entregas;
- aprovar passagens entre fases.

### 6.2 Root

O DOC-003 estabelece a autorização do Root para alterações em elementos protegidos da plataforma.

Essa autoridade deverá ser preservada conforme a arquitetura de governança.

### 6.3 Distinção de autoridades

A aprovação institucional do proprietário não deverá ser confundida automaticamente com a autorização operacional do Root.

A relação formal entre essas aprovações deverá ser esclarecida e validada antes de se estabelecer um procedimento definitivo para mudanças protegidas.

Nenhuma delegação ou equivalência entre essas autoridades será presumida.

## 7. Alterações em elementos protegidos

Para elementos congelados ou protegidos, deverão ser observados os princípios já estabelecidos no DOC-003:

1. Necessidade de alteração identificada.
2. Solicitação de mudança.
3. Classificação de risco.
4. Análise de impacto.
5. Autorização aplicável.
6. Implementação controlada.
7. Testes.
8. Análise de regressão.
9. UAT, quando aplicável.
10. Homologação, quando aplicável.
11. Identificação de nova versão.
12. Novo congelamento, conforme critérios da zona.

O mecanismo técnico definitivo de abertura e aprovação de solicitações de alteração de zonas congeladas permanece pendente na documentação arquitetural.

Este procedimento não pretende resolver essa pendência por hipótese.

## 8. Testes, regressão e homologação

### 8.1 Testes

Toda mudança deverá possuir validação proporcional ao risco e ao impacto.

### 8.2 UAT

Conforme DOC-003, nem toda alteração exige UAT formal.

A necessidade deverá ser determinada pela avaliação de impacto e risco.

Quando houver dúvida razoável sobre a necessidade de UAT, deverá ser solicitada confirmação antes de prosseguir.

### 8.3 Regressão

A regressão deverá verificar, conforme aplicável:

- funcionalidades existentes;
- comportamentos homologados;
- módulos relacionados;
- contratos;
- dados;
- permissões;
- isolamento entre Tenants;
- relatórios;
- possíveis inconsistências.

### 8.4 Homologação

A homologação formal é responsabilidade exclusiva do proprietário, conforme DEC-F0-001.

A aprovação da proposta, os testes técnicos e a homologação são etapas distintas.

## 9. Registro e rastreabilidade

Cada mudança deverá possuir registro que permita identificar:

- identificador da mudança;
- data de abertura;
- solicitante;
- necessidade e justificativa;
- situação atual;
- documentos relacionados;
- elementos e domínios afetados;
- zona de governança;
- classificação de risco;
- análise de impacto;
- aprovações necessárias;
- plano de implementação;
- testes previstos;
- evidências produzidas;
- homologação;
- versão e commit relacionados;
- documentação atualizada.

O mecanismo definitivo de registro poderá ser definido posteriormente, sem pressupor ferramenta ou plataforma específica.

## 10. Situações da mudança

Para acompanhamento, propõe-se utilizar os seguintes estados:

- Proposta;
- Em análise;
- Aguardando aprovação;
- Aprovada;
- Em execução;
- Em testes;
- Aguardando homologação;
- Homologada;
- Rejeitada;
- Suspensa.

Os estados são uma proposta de organização do registro. Não substituem as máquinas de estado de negócio da plataforma.

## 11. Relação com GitHub e Lovable

O GitHub deverá preservar:

- documentação oficial;
- código-fonte;
- histórico de alterações;
- commits;
- versões;
- decisões institucionalizadas.

O Lovable deverá atuar somente dentro do escopo autorizado e das especificações vigentes.

Não poderá decidir autonomamente regras de negócio, alterar arquitetura institucional ou modificar elementos protegidos.

Toda alteração deverá manter correspondência entre a proposta aprovada, a implementação realizada e a documentação vigente.

## 12. Pendências que permanecem abertas

Este procedimento não define por hipótese:

1. Ferramenta definitiva para registro de mudanças.
2. Identificador técnico definitivo das solicitações.
3. Relação operacional completa entre aprovação do proprietário e autorização do Root.
4. Mecanismo técnico de descongelamento de elementos protegidos.
5. Fluxo técnico de aprovação dentro da plataforma.
6. Política definitiva de dupla autorização, quando aplicável.
7. Automatização de testes e evidências.
8. Estratégia técnica de promoção e reversão de versões.

Essas questões deverão ser resolvidas nas especificações correspondentes.

## 13. Critérios de encerramento de F0-CTL-006

O controle poderá ser considerado documentalmente concluído quando:

- o procedimento estiver aprovado;
- o fluxo de mudança estiver institucionalizado;
- as autoridades estiverem claramente identificadas;
- a classificação de risco e governança estiver incorporada;
- os requisitos de testes e homologação estiverem definidos;
- o modelo de registro estiver aprovado;
- as pendências técnicas estiverem identificadas;
- o documento estiver publicado no repositório institucional.

A aprovação documental não comprova, isoladamente, a operação técnica do processo.

## 14. Estado e aprovação

**Estado:** Aprovado pelo proprietário e publicado.

**Aprovação:** autorização expressa do proprietário em 2026-12-03.

**Encerramento do controle:** não declarado. Dependerá da institucionalização operacional, da definição dos mecanismos pendentes e das evidências correspondentes.

---

**FIM DO DOCUMENTO — F0-CTL-006**
