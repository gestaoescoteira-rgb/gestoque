# F0-CTL-007 — PROCEDIMENTO DE CONTROLE DE VERSÕES

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-007 — Controle de Versões  
**Versão documental:** 1.0  
**Status:** Aprovado pelo proprietário e publicado  
**Natureza:** Procedimento institucional de controle e rastreabilidade

---

## 1. Finalidade

Estabelecer o modelo institucional de identificação, registro e rastreabilidade das versões do GESTOQUE, abrangendo documentação, código-fonte, alterações, testes e releases.

Este documento operacionaliza o controle de versões previsto no REG-F0-001, no Roadmap Mestre, na Matriz Operacional e nos requisitos de versionamento.

Não estabelece uma política técnica de releases sem decisão específica.

## 2. Fundamentos documentais

Este procedimento observa:

- Documento Mestre de Requisitos v1.0;
- Roadmap Mestre de Desenvolvimento v1.0;
- Matriz Operacional de Implementação v1.0;
- Matriz de Perfis v1.0;
- REG-F0-001;
- DOC-017 — Segurança, Auditoria e Rastreabilidade;
- DOC-042 — Backup, Recuperação, Continuidade e Resiliência;
- F0-CTL-005 — Modelo de Ambientes;
- F0-CTL-006 — Controle de Mudanças.

### 2.1 Requisitos confirmados

**RNF-014 — Versionamento**

Mudanças relevantes deverão possuir controle de versão.

**RNF-015 — Compatibilidade**

Integrações deverão utilizar contratos versionados.

O REG-F0-001 determina que F0-CTL-007 estabeleça identificação de versão, commits e rastreabilidade.

## 3. Princípios obrigatórios

1. Toda versão deverá ser identificável.
2. Alterações relevantes deverão possuir histórico rastreável.
3. Cada implementação deverá manter relação com sua mudança autorizada.
4. Requisitos, implementação, testes e evidências deverão manter correspondência.
5. Versões aprovadas deverão ser distinguíveis de versões em desenvolvimento.
6. A documentação oficial deverá permanecer vinculada à sua versão e histórico.
7. A compatibilidade entre aplicação, dados, integrações e configurações deverá ser considerada.
8. Nenhuma versão deverá ser liberada sem as verificações pertinentes ao seu risco.
9. A aprovação de uma versão não poderá ser presumida apenas pela existência de um commit.
10. Alterações em elementos protegidos deverão respeitar o F0-CTL-006 e as regras arquiteturais.

## 4. Identificação das versões

Deverá existir identificação inequívoca para:

- versões dos documentos institucionais;
- versões das especificações;
- versões do código-fonte;
- versões destinadas à homologação;
- versões aprovadas para produção;
- versões de contratos de integração, quando aplicável.

A identificação deverá permitir distinguir o artefato, sua versão e seu estado de aprovação.

A política definitiva de nomenclatura e numeração de versões ainda deverá ser aprovada.

## 5. Registro de commits

O histórico de commits do GitHub deverá servir como evidência técnica das alterações realizadas no repositório.

Cada alteração relevante deverá permitir identificar:

- commit correspondente;
- data do registro;
- repositório e branch;
- arquivos afetados;
- mudança autorizada relacionada;
- justificativa;
- responsável pela execução;
- testes e evidências pertinentes.

O identificador do commit deverá ser preservado para permitir a localização exata do estado do código correspondente.

Um commit, isoladamente, não representa aprovação institucional nem homologação.

## 6. Relação entre mudança e versão

Toda mudança relevante deverá manter a seguinte cadeia de rastreabilidade:

**Solicitação de mudança → Aprovação → Implementação → Commit → Testes → Evidências → Homologação → Versão aprovada → Release**

A cadeia deverá permitir identificar:

- qual necessidade originou a alteração;
- qual decisão autorizou sua execução;
- qual implementação foi realizada;
- qual commit contém a alteração;
- quais testes foram executados;
- quais evidências foram produzidas;
- qual versão foi homologada;
- em qual release a alteração foi disponibilizada.

A cadeia deverá respeitar o procedimento F0-CTL-006.

## 7. Baseline e congelamento

Uma baseline representa um estado documental ou técnico identificado, utilizado como referência para controle de alterações.

Deverá ser possível identificar:

- baseline documental;
- baseline de requisitos;
- baseline de especificações;
- baseline do código;
- baseline de versão homologada, quando aplicável.

A alteração de uma baseline deverá ser rastreável e obedecer ao processo de mudança.

O congelamento de elementos G0–G4 deverá respeitar as regras de governança existentes. O controle de versões não concede autorização para modificar elementos protegidos.

## 8. Versões por ambiente

O controle de versões deverá permitir identificar qual versão está presente em cada ambiente:

- Desenvolvimento;
- Homologação;
- Produção.

Deverá ser possível verificar se a versão em homologação corresponde àquela posteriormente aprovada para produção.

A promoção entre ambientes deverá preservar a identificação da versão e as evidências correspondentes.

A estratégia técnica de implantação permanece vinculada à especificação de ambientes e aos procedimentos técnicos futuros.

## 9. Compatibilidade e integridade

A evolução de versões deverá considerar a compatibilidade entre:

- versão da aplicação;
- versão dos dados;
- estrutura de dados;
- regras de negócio;
- contratos de integração;
- configurações.

Conforme DOC-042, não deverá ser presumido que um backup antigo possa ser restaurado diretamente em qualquer versão futura sem validação.

A estratégia definitiva de compatibilidade e migração de versões permanece pendente.

## 10. Release e homologação

Uma release deverá possuir identificação que permita reconhecer o conjunto de alterações disponibilizadas.

Antes de uma versão ser liberada, deverão ser consideradas, conforme risco e impacto:

- integridade dos dados existentes;
- compatibilidade;
- testes;
- evidências;
- homologação aplicável;
- possibilidade de rollback ou procedimento equivalente;
- requisitos de recuperação.

A homologação formal deverá respeitar a autoridade do proprietário estabelecida no REG-F0-001 e na DEC-F0-001.

A estratégia definitiva de releases permanece pendente no DOC-042 e não é definida por este procedimento.

## 11. Registro de versões

Propõe-se que cada versão relevante possua registro contendo, no mínimo:

- identificador da versão;
- tipo de artefato;
- data;
- repositório;
- commit ou referência técnica;
- baseline de origem;
- mudanças incluídas;
- requisitos relacionados;
- ambiente;
- resultados de testes;
- evidências;
- homologação;
- estado da versão;
- release correspondente, quando aplicável.

O mecanismo definitivo de armazenamento e apresentação desse registro deverá ser definido sem pressupor ferramenta específica.

## 12. Pendências técnicas

Este procedimento não define por hipótese:

1. Política de numeração de versões.
2. Adoção obrigatória de Semantic Versioning.
3. Convenção definitiva de branches.
4. Uso obrigatório de tags ou releases do GitHub.
5. Estratégia de integração e entrega contínuas.
6. Processo automatizado de promoção entre ambientes.
7. Estratégia definitiva de releases.
8. Compatibilidade e migração de versões de dados.
9. Política técnica de rollback.
10. Ferramenta definitiva para o registro consolidado de versões.

Esses pontos deverão ser objeto de especificações e decisões próprias.

## 13. Critérios de encerramento de F0-CTL-007

O controle poderá ser considerado documentalmente concluído quando:

- o procedimento estiver aprovado;
- os critérios de identificação de versões estiverem estabelecidos;
- a relação entre mudanças, commits e versões estiver definida;
- a rastreabilidade entre requisitos, implementação, testes e evidências estiver prevista;
- a identificação de versões por ambiente estiver estabelecida;
- as regras de homologação e release estiverem integradas;
- as pendências técnicas estiverem identificadas;
- o documento estiver publicado no repositório institucional.

A aprovação documental não comprova, isoladamente, que o controle esteja automatizado ou operacionalmente implantado.

## 14. Estado e aprovação

**Estado:** Aprovado pelo proprietário e publicado.

**Aprovação:** manifestação expressa do proprietário registrada em 2026-12-03.

**Encerramento do controle:** não declarado.
