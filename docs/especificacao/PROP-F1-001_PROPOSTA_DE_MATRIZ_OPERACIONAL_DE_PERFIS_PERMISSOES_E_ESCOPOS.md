# GESTOQUE — PROPOSTA DE MATRIZ OPERACIONAL DE PERFIS, PERMISSÕES E ESCOPOS

**Identificador:** PROP-F1-001  
**Versão:** 0.3  
**Status:** APROVADA PELO PROPRIETÁRIO COMO PROPOSTA DE TRABALHO  
**Data da aprovação:** 2026-12-04  
**Data desta consolidação:** 2026-12-04  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Proposta orientadora para consolidação da MAT-036; não constitui matriz definitiva de autorização.

---

## 1. Objetivo

Esta proposta organiza princípios e critérios para a futura definição dos perfis, permissões, escopos e responsabilidades operacionais do GESTOQUE.

Não substitui os documentos mestres, a MAT-036 ou as especificações DOC-009, DOC-016, DOC-017, DOC-033 e DOC-034.

A aprovação desta proposta valida os princípios e direcionamentos aqui registrados. Não equivale à aprovação da matriz definitiva de perfis, permissões e escopos, nem autoriza por si só a implementação de autorização real ou simulada.

## 2. Princípios estruturais

### 2.1 Identidade única

Uma pessoa possui uma identidade única na plataforma.

A acumulação de responsabilidades não deverá exigir a criação de várias identidades para a mesma pessoa.

A identidade permanece a mesma quando a pessoa solicita, aprova, administra ou executa uma operação, conforme suas atribuições autorizadas.

### 2.2 Acumulação de perfis

Uma identidade poderá possuir mais de um perfil no mesmo Tenant, desde que cada atribuição seja expressamente concedida e permaneça válida.

Exemplo:

Uma pessoa poderá possuir atribuição para:
- solicitar pedidos;
- aprovar pedidos de terceiros;
- consultar informações financeiras autorizadas;
- exercer determinada função administrativa.

A acumulação não significa autorização irrestrita.

Cada operação deverá verificar a atribuição aplicável, a permissão específica, o escopo, o contexto Tenant, o estado da operação e as regras de negócio.

### 2.3 Perfil não é escolha livre do usuário

A pessoa não poderá simplesmente selecionar um perfil para obter poderes adicionais.

É necessário distinguir:

- **Atribuição:** concessão institucional de uma responsabilidade.
- **Atuação:** exercício de uma responsabilidade já atribuída.
- **Autorização:** validação de que a identidade pode realizar determinada operação naquele contexto.

A interface poderá apresentar as funções disponíveis, mas a escolha de uma função não poderá conceder autorização que não tenha sido previamente atribuída.

### 2.4 Separação entre identidade, perfil, permissão e escopo

A autorização deverá combinar:

Identidade + Tenant + Perfil/Função + Permissão + Escopo + Estado da operação + Regras aplicáveis.

A existência de um perfil não concede automaticamente todas as operações relacionadas ao módulo.

## 3. Estrutura conceitual dos perfis

A proposta preserva os perfis candidatos identificados na MAT-036:

| Perfil candidato ordinário | Responsabilidade conceitual |
|---|---|
| Solicitante | Criar e acompanhar solicitações dentro do escopo autorizado |
| Chefe de Seção | Exercer responsabilidades sobre sua seção e os Associados abrangidos |
| Responsável pelo Estoque | Exercer responsabilidades operacionais de estoque conforme permissões concedidas |
| Responsável Financeiro | Exercer responsabilidades financeiras expressamente atribuídas |
| Administração do Grupo | Exercer administração e coordenação do Grupo, distinta da Chefia de Seção |
| Administrador do Tenant | Administrar usuários, vínculos, parâmetros e configurações institucionais do Tenant, conforme governança |

**Fora do catálogo ordinário:** Root permanece em regime próprio de governança privilegiada da Plataforma; Break-Glass permanece como regime excepcional de acesso emergencial, distinto de perfil ordinário e de Root. Seus mecanismos e limites continuam sujeitos às especificações próprias.

**Responsabilidade decorrente de vínculo — representação do Associado:** Responsável por Associado não será perfil. É a pessoa que representa determinado Associado em razão de vínculo válido, podendo essa pessoa ser seu pai ou sua mãe. O vínculo identifica a representação; não concede, isoladamente, acesso irrestrito nem todas as permissões. As ações em nome do Associado dependem das permissões, escopos, finalidade e regras aplicáveis.

**Capacidades comerciais e de consulta/auditoria:** Responsável Comercial e Auditor/Consulta não serão perfis próprios. Ações comerciais e ações de consulta/auditoria serão permissões específicas atribuídas a perfis com autoridade compatível, sem criação automática de perfil ou ampliação de escopo.

Chefe de Seção e Administração do Grupo são perfis distintos, com responsabilidades próprias. A Chefia de Seção não se confunde com a administração e coordenação do Grupo.

A relação apresenta candidatos ordinários e não congela a composição final, as permissões ou os escopos. Root e Break-Glass permanecem fora do catálogo ordinário. Responsável por Associado é responsabilidade decorrente de vínculo, e capacidades comerciais ou de consulta/auditoria são permissões específicas, não perfis.

### 3.2 Separação dos domínios de permissão

As permissões deverão ser organizadas e concedidas separadamente em três domínios, sem herança automática entre eles:

- **Operacional:** produtos, catálogo, estoque, pedidos, separação, entrega, vendas e demais operações de execução.
- **Financeiro:** obrigações, valores, pagamentos, recebimentos, conferências, confirmações, despesas, custos, receitas e resultados.
- **Administrativo:** usuários, vínculos, atribuições, configurações e administração institucional do Tenant ou do Grupo, conforme autoridade definida.

Um perfil poderá receber permissões em mais de um domínio somente por concessões expressas e compatíveis com sua autoridade. A atribuição em um domínio não concede automaticamente permissões nos demais. Consultar não equivale a alterar; executar não equivale a aprovar; administrar não equivale a acesso irrestrito aos dados operacionais ou financeiros.

### 3.3 Acumulação de perfis e segregação

Uma mesma identidade poderá acumular perfis de domínios diferentes, inclusive operacional, financeiro e administrativo, desde que cada atribuição seja concedida separadamente, válida e limitada ao escopo correspondente. A acumulação não poderá eliminar a independência exigida em operações críticas. Quando uma regra exigir segregação, a mesma identidade não poderá ocupar etapas incompatíveis da mesma operação, como executar e aprovar a própria operação.

A permissão de acumular perfis não significa que toda combinação será necessariamente compatível. A matriz definitiva deverá identificar conflitos por operação, alçada e risco.

### 3.1 Administração operacional e Administração do Tenant

A proposta distingue duas naturezas de responsabilidade:

**Administração operacional**
- acompanhamento das atividades do grupo;
- organização de operações;
- consulta a relatórios autorizados;
- acompanhamento de pedidos e atividades;
- coordenação operacional, conforme atribuições.

**Administração do Tenant**
- gestão de usuários e vínculos;
- concessão e revogação de atribuições, conforme governança;
- configurações institucionais;
- parâmetros do Tenant;
- controles administrativos e governança local.

Essa distinção é funcional e não determina, por si só, se haverá dois perfis técnicos independentes.

A decisão sobre a composição definitiva deverá respeitar a MAT-036 e a autoridade institucional do Administrador do Tenant.

Nenhuma das duas responsabilidades deverá produzir acesso irrestrito a informações financeiras, estoque ou dados de Associados.

## 4. Segregação de funções

### 4.1 Regra geral

Uma identidade não poderá aprovar uma operação que ela própria tenha solicitado ou executado quando a regra aplicável exigir independência entre as responsabilidades.

Essa restrição deverá prevalecer mesmo quando a identidade possuir perfil de aprovador.

A acumulação de perfis não elimina a segregação de funções.

### 4.2 Distinção entre solicitante, executor e aprovador

A proposta distingue:

- **Solicitante:** inicia formalmente uma operação.
- **Executor:** realiza uma etapa operacional.
- **Aprovador:** autoriza uma operação ou transição de estado.
- **Conferente:** verifica informações, documentos ou evidências.
- **Confirmador:** registra a confirmação final de uma etapa quando autorizado.

Essas funções são responsabilidades exercidas em operações específicas. Não precisam necessariamente corresponder a identidades ou perfis exclusivos.

Uma mesma pessoa poderá exercer funções diferentes em operações distintas, desde que não exista conflito ou regra de segregação aplicável.

### 4.3 Exemplos de conflitos

| Situação | Tratamento aprovado como princípio orientador |
|---|---|
| Pessoa solicita e tenta aprovar o mesmo pedido | Impedir quando a operação exigir aprovação independente |
| Pessoa executa uma alteração crítica e tenta aprová-la | Impedir quando houver segregação obrigatória |
| Pessoa solicita um pedido e aprova pedido de outra identidade | Permitir se possuir atribuição, escopo e autorização |
| Pessoa possui perfil de aprovador, mas não tem atribuição válida para aquela operação | Negar |
| Pessoa acumula perfis de solicitante e aprovador | Permitir a acumulação, preservando a restrição por operação |

A aplicação concreta dessas regras dependerá da definição das operações críticas e das respectivas alçadas.

## 5. Responsabilidades financeiras

A proposta preserva a distinção entre responsabilidade financeira, responsabilidade operacional e responsabilidade sobre o Associado.

Propõe três responsabilidades funcionais diferentes:

### 5.1 Informante

Responsável por informar um pagamento ou apresentar evidência de pagamento.

Poderá:
- informar a realização do pagamento;
- indicar valor e data;
- apresentar comprovante;
- acompanhar a situação da informação enviada.

Informar pagamento não significa confirmar sua quitação.

### 5.2 Conferente

Responsável por verificar a informação recebida.

Poderá, conforme autorização:
- verificar o comprovante;
- conferir valor e identificação;
- verificar correspondência com a obrigação;
- apontar divergências;
- solicitar correção;
- registrar resultado da conferência.

Conferir não significa necessariamente confirmar a quitação.

### 5.3 Confirmador

Responsável por efetuar a confirmação financeira quando autorizado.

Poderá:
- confirmar pagamento;
- registrar pagamento parcial;
- registrar recusa ou divergência;
- encaminhar situações excepcionais;
- participar de procedimentos autorizados de estorno ou reversão.

### 5.4 Independência financeira

Informante, conferente e confirmador são responsabilidades diferentes.

A proposta não determina que todas as operações exijam três pessoas distintas.

A regra de independência deverá ser definida conforme:
- natureza da operação;
- valor;
- criticidade;
- risco;
- alçada;
- evidência disponível;
- regras financeiras aplicáveis.

Quando a política exigir independência, a mesma identidade não poderá ocupar etapas incompatíveis da mesma operação.

### 5.5 Divergências e exceções

A matriz futura deverá contemplar:
- comprovante inválido;
- valor divergente;
- pagamento parcial;
- pagamento não identificado;
- duplicidade;
- pagamento recusado;
- estorno;
- reversão;
- necessidade de revisão.

Nenhuma dessas situações deverá ser resolvida por alteração direta de saldo sem preservar o histórico e a rastreabilidade.

## 6. Responsabilidade financeira e Associado

A pessoa responsável financeiramente por um Associado não se torna automaticamente:
- usuária com acesso irrestrito ao sistema;
- solicitante de qualquer pedido;
- aprovadora de operações;
- administradora do Tenant;
- responsável por todos os Associados.

A responsabilidade financeira deverá permanecer separada do vínculo de usuário, do perfil e do escopo de acesso.

A autorização deverá considerar o vínculo financeiro efetivamente aplicável e as regras específicas da operação.

## 7. Escopos de atuação

A proposta preserva os níveis conceituais existentes:

| Código | Escopo | Conceito |
|---|---|---|
| E0 | Próprio registro | Dados e operações diretamente vinculados ao usuário |
| E1 | Associados vinculados | Associados com vínculo autorizado |
| E2 | Grupo/Seção | Associados e operações abrangidos pela unidade organizacional |
| E3 | Tenant | Dados e operações do Tenant, conforme permissões |
| E4 | Plataforma | Governança global, especialmente Root |

A atribuição definitiva de escopos aos perfis permanece pendente.

Um escopo maior não concede automaticamente permissões adicionais.

Ter acesso a todos os Associados de uma seção, por exemplo, não significa poder confirmar pagamentos, alterar estoque ou administrar usuários.

## 8. Root e Break-Glass

Root permanece como identidade e regime próprio de governança global.

Não deverá ser tratado como perfil operacional comum de Tenant.

Quando atuar em contexto de Tenant:
- sua identidade real deverá permanecer preservada;
- o Tenant acessado deverá ser identificado;
- a operação deverá ser autorizada conforme governança;
- a atuação deverá ser rastreável.

Break-Glass permanece distinto do Root ordinário.

Seu mecanismo, custódia, responsáveis, duração, critérios de ativação, encerramento e revisão posterior continuam sujeitos a definição própria.

Esta proposta não cria autorização emergencial nem concede poderes adicionais ao Root.

## 9. Critérios para a futura matriz de permissões

A matriz definitiva deverá especificar cada operação considerando, no mínimo:

1. Perfil ou responsabilidade aplicável.
2. Ação permitida.
3. Módulo e entidade envolvidos.
4. Escopo de dados.
5. Estado operacional exigido.
6. Restrições de informação.
7. Alçada ou limite, quando aplicável.
8. Necessidade de aprovação.
9. Necessidade de segregação.
10. Registro de auditoria esperado.

As ações deverão ser diferenciadas: consultar, listar, criar, editar, aprovar, rejeitar, cancelar, confirmar, concluir, administrar, exportar e auditar não são permissões equivalentes.

## 10. Pendências que permanecem abertas

Esta proposta não encerra:

- **PEN-009:** catálogo definitivo de perfis.
- **PEN-010:** matriz definitiva de permissões.
- **PEN-011:** atribuição definitiva de escopos E0–E4.

Também permanecem sujeitos a especificação:
- alçadas e valores para operações críticas;
- operações que exigem dupla autorização;
- regras definitivas de segregação;
- composição final da Administração do Grupo e do Administrador do Tenant;
- matriz financeira por operação;
- tratamento de estornos e reversões;
- regras de concessão, alteração e revogação de atribuições;
- regime técnico de Root e Break-Glass.

## 11. Relação com as decisões já aprovadas

Esta proposta respeita:

- DEC-F1-002 — identidade com múltiplos vínculos explícitos a Tenants;
- DEC-F1-003 — separação entre identidade, vínculo, Tenant solicitado, contexto efetivo e autorização;
- DEC-F1-001 — desenvolvimento inicial com backend e banco fictícios, sem Supabase nesta etapa.

Nenhuma dessas decisões concede autorização automática para implementar a matriz definitiva.

## 12. Encaminhamento

1. Utilizar os princípios aprovados como orientação para a consolidação da MAT-036.
2. Detalhar as permissões por módulo e operação.
3. Definir a atribuição de escopos.
4. Deliberar sobre alçadas, segregação e exceções.
5. Submeter a matriz definitiva à aprovação formal antes de implementar autorização.

---

**Conclusão:** PROP-F1-001 v0.3 consolida as diretrizes adicionais aprovadas pelo proprietário e permanece aprovada como proposta orientadora. Não encerra PEN-009, PEN-010 ou PEN-011, não substitui a MAT-036 e não autoriza implementação de autorização baseada em uma matriz ainda não aprovada.


## Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 0.2 | 2026-12-04 | Proposta orientadora inicial | Aprovada como proposta de trabalho |
| 0.3 | 2026-12-04 | Inclusão da representação do Associado por vínculo; retirada de Responsável Comercial e Auditor/Consulta do catálogo de perfis; separação dos domínios de permissões; acumulação de perfis entre domínios com preservação da segregação de funções | Consolidada mediante autorização do proprietário |
