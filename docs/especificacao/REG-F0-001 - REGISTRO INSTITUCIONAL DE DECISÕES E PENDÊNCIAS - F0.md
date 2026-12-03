# GESTOQUE
# REG-F0-001 — REGISTRO INSTITUCIONAL DE DECISÕES E PENDÊNCIAS — F0

**Versão:** 1.0  
**Status:** Aprovado pelo proprietário para publicação  
**Fase:** F0 — Governança e Preparação  
**Classificação:** Documento institucional de governança  
**Localização:** `docs/especificacao/`

---

## 1. Finalidade

Este documento registra as decisões institucionais confirmadas, as pendências que ainda exigem deliberação e os controles necessários à conclusão da Fase F0 do GESTOQUE.

Seu objetivo é impedir que decisões estruturais sejam presumidas, implementadas informalmente ou tomadas por ferramentas e colaboradores sem a autoridade correspondente.

Este registro complementa os documentos mestres existentes. Não os substitui, não altera seus requisitos e não autoriza, por si só, o início de novas fases de desenvolvimento.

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

### DEC-F0-002 — Separação dos ambientes

**Decisão:** O GESTOQUE deverá operar com três ambientes logicamente separados:

1. Desenvolvimento;
2. Homologação;
3. Produção.

A separação deverá preservar a finalidade de cada ambiente e evitar que atividades de desenvolvimento ou testes sejam confundidas com operações de produção.

**Status:** Confirmada.

**Observação:** Os detalhes técnicos de implantação, acesso, dados, sincronização e promoção entre ambientes ainda precisam ser especificados.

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

As pendências abaixo permanecem abertas. Sua inclusão neste registro não representa decisão antecipada nem autorização para implementação.

| Identificador | Pendência | Impacto principal |
|---|---|---|
| PEN-F0-001 | Definição operacional do mecanismo Break-Glass | Segurança e governança |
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
| F0-CTL-005 | Ambientes | Modelo de desenvolvimento, homologação e produção especificado |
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

A passagem para a F1 dependerá de avaliação das evidências e aprovação explícita do proprietário.

## 11. Histórico do documento

| Versão | Descrição | Status |
|---|---|---|
| 0.1 | Proposta inicial do registro institucional | Substituída |
| 1.0 | Consolidação das decisões confirmadas, classificação DOCX/PDF, pendências e controles F0 | Aprovada pelo proprietário para publicação |

---

**Autoridade de aprovação:** Proprietário do GESTOQUE.

**Regra de publicação:** Esta versão foi aprovada pelo proprietário e publicada no repositório oficial.

**Regra de vigência:** Este registro integra a documentação institucional de governança do GESTOQUE, respeitando a hierarquia documental e os documentos mestres oficiais.
