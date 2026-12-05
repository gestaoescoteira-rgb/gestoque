# GESTOQUE — MAT-036: Consolidação de Trabalho da Matriz de Perfis, Permissões e Escopos

**Identificador:** MAT-036  
**Versão desta revisão de trabalho:** 0.2  
**Documento mestre de referência:** MAT-036 v0.1 — Matriz de Perfis  
**Status:** APROVADA PELO PROPRIETÁRIO COMO CONSOLIDAÇÃO DE TRABALHO  
**Data da aprovação:** 2026-12-04  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Consolidação preliminar para especificação e deliberação  
**Autoridade:** Proprietário do GESTOQUE

> **Aviso de autoridade documental:** este arquivo registra uma revisão de trabalho aprovada, não substitui nem altera o PDF mestre MAT-036 v0.1. As atribuições por perfil e as relações entre módulos aqui apresentadas são preliminares e orientadoras. Este documento não constitui matriz definitiva de autorização, não encerra PEN-009, PEN-010 ou PEN-011 e não autoriza implementação de autorização real ou simulada.

---

## 1. Objetivo e enquadramento

Esta revisão consolida, em um único artefato de trabalho, os elementos conceituais da Matriz de Perfis e das especificações relacionadas, organizando:

- os perfis candidatos e suas responsabilidades;
- a distinção entre identidade, vínculo, perfil/função, permissão e escopo;
- o catálogo funcional de módulos e ações;
- uma distribuição preliminar de responsabilidades por perfil;
- as restrições transversais que deverão orientar a futura matriz definitiva;
- as decisões e pendências que ainda exigem deliberação.

A revisão foi elaborada em coerência com os documentos mestres e com DOC-009, DOC-016, DOC-017, DOC-010, DOC-013, DOC-014, DOC-015, DOC-033 e DOC-034, além das decisões e propostas F1 já aprovadas.

A aprovação do proprietário autoriza o uso desta consolidação como referência de trabalho para detalhamento e deliberação. Não converte hipóteses preliminares em permissões definitivas.

## 2. Modelo conceitual de autorização

A autorização não deverá ser tratada como simples visibilidade de menus, telas ou botões. A decisão de permitir uma operação deverá considerar, conforme sua natureza:

1. identidade autenticada;
2. Tenant e contexto operacional efetivamente validados;
3. vínculo válido e aplicável;
4. perfil ou responsabilidade institucionalmente atribuída;
5. permissão específica para a ação;
6. escopo organizacional/relacional aplicável (E);
7. escopo de dados aplicável (S);
8. estado atual da entidade e transição permitida;
9. regras de negócio, alçadas e segregação de funções;
10. restrições informacionais e autorizações adicionais;
11. registro de auditoria e rastreabilidade.

A seleção de um perfil na interface não concede atribuições. O perfil não substitui a permissão; o escopo não cria permissão; a autenticação não concede autorização. A validação deverá ocorrer no servidor, e a falha ou ambiguidade deverá resultar em negação.

A revisão preserva o contrato institucional da DEC-F1-003: identidade, vínculo, Tenant solicitado, contexto efetivo e autorização são conceitos distintos e devem ser validados na sequência aplicável.

## 3. Dimensões de escopo — E0–E4 e S0–S4

Em conformidade com a PROP-F1-002, as duas classificações são dimensões independentes e devem ser avaliadas em conjunto quando aplicáveis.

### 3.1 Escopo organizacional/relacional — E

| Código | Alcance conceitual |
|---|---|
| E0 | Próprio registro e relações diretamente vinculadas à identidade |
| E1 | Associados para os quais existe vínculo ou responsabilidade autorizada |
| E2 | Grupo/Seção e pessoas abrangidas pela unidade organizacional autorizada |
| E3 | Âmbito organizacional do Tenant, sujeito às permissões e restrições |
| E4 | Âmbito de governança da Plataforma, sujeito a autorização e auditoria próprias |

### 3.2 Escopo de dados — S

| Código | Alcance conceitual |
|---|---|
| S0 | Dados diretamente relacionados ao próprio usuário |
| S1 | Pedidos próprios, conforme regra aplicável |
| S2 | Dados necessários ao escopo da função operacional |
| S3 | Dados autorizados de todo o Tenant, sem afastar permissões e restrições |
| S4 | Dados de alcance global da Plataforma, sujeitos à governança própria |

**Não existe equivalência automática entre códigos de mesmo número.** E1 não equivale a S1; E2 não equivale a S2; E3 não concede S3; E4 não concede S4. Um alcance organizacional não amplia automaticamente o conjunto de dados acessíveis, e um escopo de dados não cria vínculo organizacional.

## 4. Perfis candidatos preservados

A revisão preserva os nove perfis candidatos identificados na MAT-036 mestre e nas propostas aprovadas:

| Perfil candidato | Responsabilidade conceitual |
|---|---|
| Solicitante | Iniciar e acompanhar solicitações dentro do escopo autorizado |
| Responsável por Associado | Atuar sobre Associados para os quais possui vínculo autorizado |
| Chefe de Seção | Exercer responsabilidades sobre sua seção e os Associados abrangidos |
| Responsável pelo Estoque | Executar operações de estoque conforme atribuições e permissões concedidas |
| Responsável Financeiro | Exercer responsabilidades financeiras expressamente atribuídas |
| Administração do Grupo | Exercer atividades administrativas e operacionais autorizadas no Grupo |
| Administrador do Tenant | Administrar usuários, vínculos, parâmetros e configurações institucionais do Tenant, conforme governança |
| Root | Exercer governança global da Plataforma, preservando identidade e rastreabilidade |
| Break-Glass | Regime excepcional de acesso emergencial, distinto do Root ordinário |

A lista é um catálogo candidato para consolidação. Não congela a composição final dos perfis, nem define por si só permissões, escopos ou mecanismos técnicos.

### 4.1 Acumulação de perfis e responsabilidades

Uma mesma identidade poderá acumular mais de um perfil ou responsabilidade no mesmo Tenant quando cada atribuição tiver sido expressamente concedida e estiver válida. A acumulação não significa autorização irrestrita.

É necessário distinguir:

- **Atribuição:** concessão institucional de uma responsabilidade.
- **Atuação:** exercício de uma responsabilidade já atribuída.
- **Autorização:** validação de que a identidade pode executar a operação concreta naquele contexto.

A identidade permanece única. A atuação em uma operação não deverá criar identidade paralela nem transportar permissões entre Tenants.

### 4.2 Administração operacional e Administração do Tenant

A Administração do Grupo representa coordenação e administração operacional, conforme atribuições expressas. A Administração do Tenant trata da administração institucional do Tenant, incluindo usuários, vínculos e configurações, nos limites da governança aplicável.

São naturezas distintas. A composição técnica final poderá ser deliberada posteriormente, mas não se deve presumir que a Administração do Grupo detenha poderes de administração do Tenant ou que o Administrador do Tenant possua acesso irrestrito a dados financeiros, estoque ou Associados.

## 5. Catálogo funcional de módulos e ações

A consolidação utiliza a organização funcional do DOC-009. A presença de um módulo nesta lista não concede acesso automático a qualquer perfil.

| Domínio | Módulo | Área funcional |
|---|---|---|
| Governança | G0 | Governança da Plataforma |
| Identidade e acesso | M1 | Identidade e Acesso |
| Pessoas | M2 | Associados |
| Produtos | M3 | Catálogo |
| Comercial | M4 | Preços |
| Operação | M5 | Estoque |
| Comercial | M6 | Loja |
| Comercial | M7 | Pedidos |
| Financeiro | M8 | Pagamentos |
| Operação | M9 | Separação |
| Operação | M10 | Entrega |
| Comercial | M11 | Vendas |
| Financeiro | M12 | Receitas |
| Financeiro | M13 | Custos |
| Financeiro | M14 | Resultado |
| Gestão | M15 | Relatórios |
| Administração | M16 | Configurações |
| Governança | M17 | Auditoria |

As ações gerais a distinguir incluem: visualizar, listar, consultar, criar, editar, aprovar, rejeitar, cancelar, confirmar, concluir, administrar, exportar e auditar.

As ações específicas devem ser discriminadas por entidade e operação. Exemplos relevantes:

- Pedido e Item do Pedido possuem ciclos de vida próprios. Aprovar, colocar em espera, reavaliar, cancelar item e cancelar pedido não são ações intercambiáveis.
- Pagamento informado, conferido e confirmado são etapas distintas. Pagamento não se confunde com aprovação de pedido nem com autorização excepcional para pagamento posterior.
- Consulta de estoque não concede permissão para movimentar, ajustar ou corrigir estoque.
- Edição de produto não concede automaticamente permissão para alterar preço, custo ou estoque.
- Exportação exige autorização específica; não decorre automaticamente da permissão de consulta ou listagem.
- Relatórios devem respeitar os escopos e restrições dos dados subjacentes, inclusive contra acesso indireto por filtros, pesquisa ou exportação.

## 6. Distribuição preliminar de responsabilidades por perfil

As indicações abaixo são uma proposta de organização funcional para orientar o detalhamento. Não constituem concessão de permissões. A autorização efetiva dependerá da matriz definitiva, dos escopos, das regras de negócio, do contexto Tenant e das restrições aplicáveis.

| Perfil | Domínios/módulos candidatos | Limites e observações |
|---|---|---|
| Solicitante | M3, M4, M6 e M7; acompanhamento de informações de M8 quando autorizado | Atua sobre pedidos próprios ou de Associados para os quais exista autorização específica. Não aprova automaticamente o próprio pedido nem confirma o próprio pagamento. |
| Responsável por Associado | M2, M6 e M7; informações financeiras estritamente vinculadas quando houver responsabilidade e autorização específicas | Limitado aos Associados com vínculo válido. A responsabilidade por Associado não concede acesso irrestrito a todos os seus dados nem poderes gerais de aprovação. |
| Chefe de Seção | M2, M6 e M7, conforme atribuições da Seção | Limitado à unidade organizacional e às pessoas abrangidas. Não recebe acesso financeiro global por força do cargo. |
| Responsável pelo Estoque | M3, M5, M9 e M10, conforme a operação atribuída | Consulta, movimentação, ajuste, separação e entrega são permissões distintas. Não recebe acesso automático a custos, margens, resultados ou pagamentos. |
| Responsável Financeiro | M8, M12, M13, M14 e relatórios financeiros autorizados | Limitado às obrigações, Associados e operações de seu escopo. Informar, conferir e confirmar pagamentos são responsabilidades distintas; alçadas e segregação permanecem a definir. |
| Administração do Grupo | Administração operacional e módulos expressamente atribuídos, com relatórios autorizados | Não equivale à Administração do Tenant. Não implica acesso irrestrito a dados financeiros, estoque ou dados pessoais. |
| Administrador do Tenant | M1 e M16 e funções administrativas expressamente atribuídas | Limitado ao próprio Tenant. Não recebe governança G0 nem acesso a outros Tenants. Acesso a dados operacionais e financeiros depende de permissão específica. |
| Root | G0 e funções globais de governança e auditoria expressamente autorizadas | Identidade própria, contexto de Tenant quando aplicável e rastreabilidade. Root não é usuário comum de Tenant nem autorização irrestrita para operações operacionais. |
| Break-Glass | Acesso emergencial estritamente delimitado, se e quando formalmente definido | Não é perfil operacional ordinário. Custódia, ativação, duração, justificativa, dupla autorização, encerramento e revisão posterior permanecem pendentes. |

### 6.1 Responsabilidades operacionais e financeiras

Solicitante, executor, aprovador, conferente e confirmador descrevem responsabilidades exercidas em operações concretas; não precisam corresponder sempre a perfis exclusivos. Uma identidade pode exercer responsabilidades diferentes em operações distintas, desde que a regra aplicável permita.

No domínio financeiro, devem permanecer distintas as responsabilidades de:

- **Informante:** apresenta informação ou evidência de pagamento.
- **Conferente:** verifica a informação e a evidência.
- **Confirmador:** confirma o pagamento quando autorizado.

A proposta não determina que todas as operações exijam três pessoas diferentes. A independência deverá ser definida por operação, risco, valor, alçada e regra aplicável. Quando houver segregação obrigatória, a mesma identidade não poderá exercer etapas incompatíveis da mesma operação.

## 7. Restrições transversais e regras por domínio

### 7.1 Pedidos e itens

- Pedido e item possuem estados e decisões próprios.
- Cancelamento de item não cancela automaticamente o pedido.
- Aprovação de pedido não equivale a confirmação financeira.
- A liberação para pagamento posterior é autorização excepcional separada de pagamento, quitação, desconto ou baixa.
- A autorização deverá ser limitada ao menor escopo necessário, com responsável, justificativa, validade, situação e histórico.
- A matriz deverá identificar quem solicita, analisa, aprova, executa, separa e entrega, conforme a operação.

### 7.2 Financeiro

- Obrigações são individualizadas por Associado, conforme as regras aplicáveis.
- Acesso a uma obrigação financeira não concede acesso automático ao pedido integral.
- Acesso operacional ao pedido não concede acesso automático a comprovantes, saldos, custos, margens, receitas, resultados ou obrigações de outros Associados.
- Pagamento parcial, divergência, duplicidade, recusa, estorno e reversão exigem operações e registros próprios.
- A responsabilidade financeira por um Associado não transforma a pessoa em administradora, aprovadora geral ou solicitante irrestrita.

### 7.3 Estoque

- Consultar estoque não autoriza entrada, saída, ajuste, correção, bloqueio, desbloqueio, separação, devolução ou baixa.
- Movimentações relevantes devem preservar histórico, origem, responsável, data e resultado.
- O saldo atual não substitui o histórico das movimentações.
- A matriz deverá distinguir consulta, execução e correção de movimentação.

### 7.4 Produtos, preços e catálogo

- Consultar ou editar produto não implica permissão para alterar preço, custo ou estoque.
- Alteração de preço deve ser tratada como operação própria e sujeita às alçadas que vierem a ser definidas.
- Informações de custo e margem devem permanecer restritas às responsabilidades autorizadas.

### 7.5 Relatórios e exportações

- Relatórios devem aplicar as mesmas restrições de identidade, Tenant, vínculo, permissão e escopo dos dados de origem.
- Exportar é uma permissão específica, não herdada de visualizar, listar ou consultar.
- Pesquisa, filtros, identificadores e consultas relacionadas não podem permitir acesso indireto a dados fora do escopo.
- Relatórios financeiros, operacionais e de Associados deverão respeitar suas restrições próprias.

### 7.6 Administração e governança

- Administração operacional do Grupo não equivale à administração institucional do Tenant.
- Administrador do Tenant não recebe poderes globais G0 nem acesso a outros Tenants.
- Root mantém identidade real, contexto acessado e rastreabilidade; não deve ser convertido em identidade comum do Tenant.
- Break-Glass permanece separado do Root ordinário e não pode ser implementado por inferência.
- Operações críticas podem exigir dupla autorização, mas a lista de operações e suas alçadas ainda precisa de deliberação.

## 8. Atribuições que dependem de deliberação

A revisão distingue o que possui fundamento documental do que ainda é proposta de distribuição.

| Tema | Base documental existente | Situação nesta revisão |
|---|---|---|
| Identidade única e acumulação de atribuições | PROP-F1-001 v0.2 | Princípio orientador aprovado |
| Múltiplos vínculos explícitos com Tenants | DEC-F1-002 e DEC-F1-003 | Decisão institucional aprovada |
| Separação entre E e S | PROP-F1-002 v1.0 | Orientação aprovada; sem atribuição final por perfil |
| Perfis candidatos | MAT-036 mestre e PROP-F1-001 | Preservados como candidatos |
| Módulos e ações | DOC-009 | Catálogo funcional de referência |
| Responsabilidades e escopos | DOC-016 e DOC-033 | Princípios preservados; atribuição definitiva pendente |
| Segurança, autorização no servidor e auditoria | DOC-017 | Requisito transversal preservado |
| Estados de pedido, financeiro e estoque | DOC-010, DOC-013, DOC-014 e DOC-015 | Restrições por estado preservadas |
| Distribuição de módulos por perfil | Consolidação desta revisão | Preliminar; requer validação específica |
| Alçadas e dupla autorização por operação | DOC-009, DOC-016 e DOC-017 | Deliberação pendente |
| Mecanismo de Root e Break-Glass | DOC-016 e DOC-017 | Definição específica pendente |
| Atribuição final de E e S por perfil/operação | PROP-F1-002 e especificações | Pendente |

## 9. Estrutura mínima exigida para a matriz definitiva

A futura matriz deverá discriminar cada combinação relevante de perfil, operação e contexto, incluindo no mínimo:

1. identificador da operação;
2. módulo e entidade;
3. ação específica;
4. perfil ou responsabilidade que pode exercê-la;
5. condição de atribuição e vigência;
6. escopo organizacional/relacional E;
7. escopo de dados S;
8. estados de origem e destino permitidos;
9. pré-condições e regras de negócio;
10. restrições informacionais;
11. alçada ou limite, quando aplicável;
12. necessidade de aprovação simples, dupla ou excepcional;
13. regras de segregação entre solicitante, executor, aprovador, conferente e confirmador;
14. comportamento de negação e tratamento de ambiguidade;
15. eventos e evidências de auditoria esperados.

As permissões devem ser definidas por operação, e não apenas por módulo. A matriz deverá cobrir também acesso direto, consultas relacionadas, filtros, relatórios, exportações e operações executadas por endpoints ou funções de servidor.

## 10. Pendências preservadas e critérios de conclusão

Permanecem abertas:

- **PEN-009 — Catálogo definitivo de perfis.**
- **PEN-010 — Matriz definitiva de permissões.**
- **PEN-011 — Atribuição definitiva de escopos E0–E4.**

Também permanecem dependentes de deliberação ou especificação:
- atribuição de escopos S0–S4 por operação;
- alçadas e limites para operações críticas;
- operações que exigem dupla autorização;
- regras finais de segregação;
- composição final de Administração do Grupo e Administrador do Tenant;
- matriz financeira por operação;
- tratamento autorizado de estornos e reversões;
- regras de concessão, alteração, suspensão e revogação de atribuições;
- mecanismo de Root e regime Break-Glass;
- aspectos técnicos de autenticação, sessão, autorização e auditoria.

A aprovação desta revisão de trabalho não encerra essas pendências. O fechamento de F1.5 depende da deliberação e aprovação formal da matriz definitiva e dos elementos que a condicionam.

### Critérios para futura aprovação definitiva

A MAT-036 somente deverá ser promovida a matriz definitiva quando:
1. o catálogo de perfis estiver deliberado;
2. as permissões estiverem discriminadas por módulo, entidade e operação;
3. os escopos E e S estiverem definidos sem equivalência automática;
4. alçadas, segregações e autorizações adicionais estiverem deliberadas;
5. Root e Break-Glass estiverem tratados conforme governança própria;
6. houver rastreabilidade com as especificações e decisões aplicáveis;
7. o proprietário aprovar expressamente a versão definitiva.

---

## 11. Fontes documentais consideradas

### Documentos mestres
- MAT-036 v0.1 — Matriz de Perfis, PDF mestre em `docs/mestre/`.
- Documento Mestre de Requisitos.
- Roadmap Mestre de Desenvolvimento.
- Matriz Operacional de Implementação.

Os PDFs mestres permanecem como fontes oficiais. Cópias RTF/DOCX são instrumentos de apoio à leitura e ao trabalho, sem autoridade independente.

### Especificações e decisões
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DOC-010 — Arquitetura dos Processos e Máquina de Estados.
- DOC-013 — Máquina de Estados de Pedido e Item do Pedido.
- DOC-014 — Máquina de Estados Financeiros.
- DOC-015 — Máquina de Estados de Estoque.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso.
- DOC-034 — Arquitetura de Convites, Onboarding, Recuperação de Acesso e Gestão de Credenciais.
- DEC-F1-001 — Diretriz de Backend e Banco Fictício com Supabase Futuro.
- DEC-F1-002 — Decisão sobre Vínculos de Usuários com Múltiplos Tenants.
- DEC-F1-003 — Contrato Institucional de Vínculo e Contexto Tenant.
- PROP-F1-001 v0.2 — Proposta de Matriz Operacional de Perfis, Permissões e Escopos.
- PROP-F1-002 v1.0 — Proposta de Harmonização dos Escopos Organizacionais e de Dados.
- REG-F0-001 — Registro Institucional de Decisões e Pendências — F0.
- BACKLOG-F1-001 — Backlog Controlado da F1.

## 12. Registro de aprovação e limites

A presente revisão de trabalho v0.2 foi revisada e aprovada pelo proprietário para publicação como consolidação preliminar e orientadora.

Essa aprovação:
- autoriza a publicação deste artefato na pasta de especificações;
- preserva a MAT-036 mestre v0.1, sem alteração;
- valida seu uso como base de trabalho para detalhamento e deliberação;
- não aprova a matriz definitiva;
- não encerra PEN-009, PEN-010 ou PEN-011;
- não autoriza implementação de autorização real ou simulada;
- não altera as decisões e especificações de origem.

**Conclusão:** MAT-036 revisão de trabalho v0.2 aprovada para publicação, permanecendo subordinada aos documentos mestres e sujeita à conclusão das deliberações necessárias à matriz definitiva.
