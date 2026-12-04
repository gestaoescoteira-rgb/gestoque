# F0-CTL-007 — PROCEDIMENTO DE CONTROLE DE VERSÕES

**Projeto:** GESTOQUE  
**Fase:** F0 — Governança e Preparação  
**Controle:** F0-CTL-007 — Controle de Versões  
**Versão documental:** 1.2  
**Status:** Aprovado pelo proprietário e publicado — versão 1.2  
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

## 8. Identificação de versões nas etapas de disponibilização

O controle de versões deverá permitir identificar a versão do GESTOQUE em cada etapa do fluxo institucional, respeitando a DEC-F0-002 e o F0-CTL-005.

O modelo contempla dois ambientes operacionais:

- Desenvolvimento;
- Produção.

A Homologação é uma etapa formal de governança realizada dentro do ambiente de Desenvolvimento do Lovable, e não um terceiro ambiente operacional.

### 8.1 Desenvolvimento

A versão em Desenvolvimento deverá ser identificável por referência técnica verificável, como commit do GitHub ou outra identificação documental aprovada.

A sincronização do código com o Lovable não representa homologação nem publicação em Produção.

### 8.2 Homologação

O registro de Homologação deverá identificar, sempre que tecnicamente possível:

- commit ou referência exata da versão avaliada;
- alterações submetidas à avaliação;
- evidências dos testes;
- pendências identificadas;
- decisão expressa do proprietário;
- data da homologação.

Quando não for possível comprovar a correspondência entre a versão avaliada e uma referência técnica, essa limitação deverá ser registrada. Não será admitida equivalência presumida.

### 8.3 Produção

A versão em Produção corresponde à versão efetivamente publicada no Lovable por comando manual do proprietário.

O registro deverá identificar:

- endereço ou referência da aplicação publicada;
- data e horário da publicação;
- responsável pela publicação;
- commit ou referência técnica correspondente, quando comprovado;
- referência técnica conferida imediatamente antes da publicação, quando o deployment não expuser seu próprio identificador;
- evidência disponível da publicação;
- homologação relacionada, quando aplicável.

O último commit sincronizado com o Lovable não constitui, por si só, prova de que esse mesmo commit está publicado em Produção.

### 8.3.1 Rotina de identificação imediatamente antes da publicação

Antes de o proprietário executar manualmente **Publish/Update** no Lovable, deverá ser realizada e registrada a seguinte conferência:

1. Identificar o repositório e a branch de referência (atualmente, `gestaoescoteira-rgb/gestoquer-stock-starter`, branch `main`).
2. Consultar o HEAD da branch no GitHub e registrar o SHA completo, a mensagem e a data/hora do commit.
3. Consultar o estado de sincronização informado pelo Lovable e comparar o `latest_commit_sha` com o HEAD do GitHub.
4. Se os identificadores divergirem, interromper a rotina de publicação até que a divergência seja compreendida e resolvida. Não escolher um dos identificadores por presunção.
5. Registrar a referência técnica candidata à publicação, a data/hora da conferência e as evidências disponíveis.
6. Confirmar que a versão submetida à publicação é a versão que o proprietário pretende disponibilizar e que a homologação aplicável, quando exigida, se refere à mesma referência técnica.

A conferência deve ocorrer imediatamente antes do comando manual de publicação. Se houver novo commit ou alteração relevante entre a conferência e a publicação, a referência deverá ser conferida novamente.

### 8.3.2 Confirmação posterior e classificação da evidência

Após a publicação manual, o registro deverá acrescentar:

- confirmação de que o proprietário executou Publish/Update;
- data e horário observados da ação;
- URL pública e confirmação de que a aplicação publicada está acessível;
- evidência visual ou documental do estado publicado;
- nova consulta ao HEAD do GitHub e ao estado de sincronização do Lovable, quando disponíveis;
- divergências, limitações ou ausência de identificador de deployment.

Quando o Lovable ou outro mecanismo verificável não expuser o SHA do deployment, o SHA conferido imediatamente antes da publicação deverá ser classificado somente como **“referência técnica pré-publicação associada operacionalmente à publicação”**. Essa associação documenta a sequência de controle, mas não comprova tecnicamente que o artefato implantado corresponde exatamente ao commit.

A classificação **“SHA do deployment comprovado”** somente poderá ser utilizada quando houver evidência técnica que vincule diretamente o deployment publicado ao SHA informado, por exemplo, identificador de deployment acompanhado de metadado verificável do commit ou evidência equivalente.

Não converter uma referência pré-publicação em SHA publicado comprovado por inferência, proximidade temporal, igualdade com o último commit sincronizado ou simples confirmação visual de que a aplicação está publicada.

### 8.4 Relação entre Homologação e Produção

Deverá ser possível verificar se a versão publicada corresponde à versão homologada.

Caso não exista evidência suficiente para estabelecer essa correspondência, o registro deverá indicar **“correspondência não comprovada”**, sem inferir identidade entre versões.

A publicação manual em Produção não substitui a homologação formal nem a autorização institucional aplicável.

A estratégia técnica de implantação, promoção, reversão e identificação automatizada de versões permanece sujeita a especificações próprias.

### 8.5 Preservação das evidências

As referências de versão, commits, registros de homologação e evidências de publicação deverão ser preservados de forma rastreável, respeitando os procedimentos de controle de mudanças e de documentação.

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

Como primeira evidência de aplicação deste procedimento, foi publicado o [VER-2026-001 — Registro Inicial de Versão e Publicação](VER-2026-001_REGISTRO_INICIAL_DE_VERSAO_E_PUBLICACAO.md). O registro identifica o commit sincronizado no Lovable e documenta que a correspondência com o commit efetivamente publicado em Produção ainda não pôde ser comprovada. A existência deste primeiro registro não declara o encerramento operacional do controle.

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


## 15. Histórico de revisão

| Versão | Data | Descrição | Status |
|---|---|---|---|
| 1.0 | 2026-12-03 | Procedimento inicial de controle de versões | Substituída |
| 1.1 | 2026-12-03 | Alinhamento ao modelo de dois ambientes operacionais e Homologação formal em Desenvolvimento; critérios de identificação e rastreabilidade de versões | Substituída |
| 1.2 | 2026-12-03 | Rotina pré-publicação, conferência GitHub/Lovable, confirmação posterior e classificação explícita da evidência quando o SHA do deployment não estiver disponível | Aprovada e publicada |
