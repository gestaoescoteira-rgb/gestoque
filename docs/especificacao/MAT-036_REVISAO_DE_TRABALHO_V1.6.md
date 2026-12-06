# GESTOQUE — MAT-036: Consolidação de Trabalho da Matriz de Perfis, Permissões e Escopos

**Identificador:** MAT-036  
**Versão desta revisão de trabalho:** 1.6  
**Documento mestre de referência:** MAT-036 v0.1 — Matriz de Perfis  
**Status:** CONSOLIDAÇÃO DE TRABALHO ATUALIZADA — MATRIZ DEFINITIVA NÃO APROVADA  
**Data da aprovação da versão anterior:** 2026-12-05  
**Data desta revisão:** 2026-12-06  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Consolidação preliminar para especificação e deliberação  
**Autoridade:** Proprietário do GESTOQUE

> **Aviso de autoridade documental:** este arquivo registra uma revisão de trabalho aprovada, não substitui nem altera o PDF mestre MAT-036 v0.1. As atribuições por perfil e as relações entre módulos aqui apresentadas são preliminares e orientadoras. Este documento não constitui matriz definitiva de autorização, não encerra PEN-010 ou PEN-011 (PEN-009 resolvida conceitualmente pela DEC-F1-004) e não autoriza implementação de autorização real ou simulada.

---

## 1. Objetivo e enquadramento

Esta revisão consolida, em um único artefato de trabalho, os elementos conceituais da Matriz de Perfis e das especificações relacionadas, organizando:

- os perfis candidatos e suas responsabilidades;
- a distinção entre identidade, vínculo, perfil/função, permissão e escopo;
- o catálogo funcional de módulos e ações;
- uma distribuição preliminar de responsabilidades por perfil;
- as restrições transversais que deverão orientar a futura matriz definitiva;
- as decisões e pendências que ainda exigem deliberação.

A revisão foi elaborada em coerência com os documentos mestres e com DOC-009, DOC-010, DOC-013, DOC-014, DOC-015, DOC-016, DOC-017, DOC-020, DOC-033, DOC-034 e DOC-036, além das decisões e propostas F1 já aprovadas. A versão 0.5 aprofunda especificamente a separação de responsabilidades no domínio financeiro, sem alterar o catálogo PER-001 a PER-040.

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

## 4. Catálogo candidato de perfis e responsabilidades

A consolidação distingue o catálogo ordinário de perfis, as responsabilidades decorrentes de vínculo e os regimes especiais de governança.

| Perfil candidato ordinário | Responsabilidade conceitual |
|---|---|
| Solicitante | Iniciar e acompanhar solicitações dentro do escopo autorizado |
| Chefe de Seção | Exercer responsabilidades sobre sua seção e os Associados abrangidos |
| Responsável pelo Estoque | Executar operações de estoque conforme atribuições e permissões concedidas |
| Responsável Financeiro | Exercer responsabilidades financeiras expressamente atribuídas |
| Administração do Grupo | Exercer administração e coordenação do Grupo, distinta da Chefia de Seção |
| Administrador do Tenant | Administrar usuários, vínculos, parâmetros e configurações institucionais do Tenant, conforme governança |

**Responsável por Associado — responsabilidade decorrente de vínculo:** não constitui perfil. Representa a pessoa que atua em nome de determinado Associado por vínculo válido, podendo ser seu pai ou sua mãe. O vínculo identifica a representação, mas não concede acesso irrestrito nem permissões gerais. Cada ação em nome do Associado dependerá das permissões, dos escopos, da finalidade e das regras aplicáveis.

**Responsável Comercial e Auditor/Consulta — permissões, não perfis:** não integram o catálogo de perfis próprios. As ações comerciais e as ações de consulta ou auditoria deverão ser permissões específicas atribuídas a perfis cuja autoridade seja compatível. Essas permissões não criam perfil adicional nem ampliam automaticamente o escopo.

**Root e Break-Glass — fora do catálogo ordinário:** Root permanece em regime próprio de governança privilegiada da Plataforma, com identidade e rastreabilidade preservadas. Break-Glass permanece como regime excepcional, distinto de Root e dos perfis ordinários. Seus mecanismos, limites e condições continuam sujeitos a especificação própria.

A lista de perfis ordinários permanece candidata. Esta revisão não congela sua composição definitiva, suas permissões ou seus escopos.

### 4.1 Acumulação de perfis entre domínios

Uma mesma identidade poderá acumular perfis de domínios diferentes, inclusive operacional, financeiro e administrativo, desde que cada atribuição seja expressamente concedida, válida e limitada ao escopo correspondente. A acumulação não gera autorização irrestrita nem transferência de permissões entre Tenants.

A acumulação não poderá eliminar a independência exigida em operações críticas. Quando a regra aplicável exigir segregação, a mesma identidade não poderá ocupar etapas incompatíveis da mesma operação, como executar e aprovar a própria operação. A matriz definitiva deverá identificar incompatibilidades por operação, risco e alçada; não se presume que toda combinação seja automaticamente permitida.

Devem permanecer distintos:

- **Atribuição:** concessão institucional de perfil ou responsabilidade.
- **Atuação:** exercício de responsabilidade atribuída em uma operação.
- **Permissão:** autorização específica para uma ação.
- **Escopo:** limite organizacional/relacional e de dados dentro do qual a ação poderá ocorrer.
- **Autorização:** validação conjunta dos elementos aplicáveis no contexto concreto.

A identidade permanece única. A atuação em uma operação não cria identidade paralela nem transporta permissões entre Tenants.

### 4.2 Separação entre Administração do Grupo e Administração do Tenant

A Administração do Grupo e a Chefia de Seção são perfis distintos. A Administração do Grupo representa coordenação e administração do Grupo; a Chefia de Seção exerce responsabilidades próprias da Seção. Nenhuma das duas atribuições concede automaticamente poderes de Administração do Tenant.

A Administração do Tenant trata da administração institucional do Tenant, incluindo usuários, vínculos e configurações, nos limites da governança aplicável. Não implica acesso irrestrito a dados financeiros, estoque ou Associados.

### 4.3 Separação dos domínios de permissão

As permissões deverão ser organizadas e concedidas separadamente em três domínios:

- **Operacional:** produtos, catálogo, estoque, pedidos, separação, entrega, vendas e demais operações de execução.
- **Financeiro:** obrigações, valores, pagamentos, recebimentos, conferências, confirmações, despesas, custos, receitas e resultados.
- **Administrativo:** usuários, vínculos, atribuições, configurações e administração institucional do Grupo ou do Tenant, conforme autoridade definida.

Uma atribuição em um domínio não concede automaticamente permissões nos demais. Um perfil poderá receber permissões de mais de um domínio somente por concessões expressas e compatíveis com sua autoridade. Consultar não equivale a alterar; executar não equivale a aprovar; administrar não equivale a acesso irrestrito a dados operacionais ou financeiros.

A matriz deverá discriminar ações comerciais e de consulta/auditoria como permissões específicas, vinculadas a perfis compatíveis, e não como perfis autônomos.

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

## 6.2 Matriz preliminar de permissões por operação

### 6.2.1 Natureza e legenda

Esta matriz traduz o catálogo funcional de permissões PER-001 a PER-040 da MAT-036 mestre v0.1 para os perfis ordinários candidatos ajustados nesta revisão. Ela é uma **proposta de compatibilidade por perfil**, não uma concessão de autoridade nem uma matriz definitiva.

A marcação nas colunas de perfil significa:

- **R — referência documental:** a arquitetura de origem identifica expressamente a capacidade como compatível com a responsabilidade conceitual do perfil. Não é concessão técnica nem autorização automática.
- **C — condicional:** a capacidade poderá ser atribuída somente por concessão expressa, escopo válido, estado compatível e regras/alçadas aplicáveis.
- **P — pendente:** as fontes não permitem concluir se o perfil deverá receber a permissão; requer deliberação.
- **— — não presumida:** não há concessão automática decorrente daquele perfil. Não significa proibição absoluta se uma decisão futura permitir atribuição específica.

Perfis abreviados: **SOL** Solicitante; **CS** Chefe de Seção; **EST** Responsável pelo Estoque; **FIN** Responsável Financeiro; **AG** Administração do Grupo; **AT** Administrador do Tenant.

O status de catálogo **A**, **A/P**, **C**, **C/A**, **C Root** ou **C/G0 protegido** é reproduzido da MAT-036 mestre. Esses status descrevem a maturidade conceitual da permissão no documento mestre; **não** significam que ela esteja concedida a um perfil.

### 6.2.2 Domínio operacional

| Código mestre | Permissão | Status mestre | SOL | CS | EST | FIN | AG | AT |
|---|---|---:|:---:|:---:|:---:|:---:|:---:|:---:|
| PER-001 | Consultar produtos | A | R | C | R | P | C | C |
| PER-002 | Consultar preços | A | R | C | C* | P | C | C |
| PER-003 | Criar pedido | A | R | C | P | P | C | C |
| PER-004 | Alterar pedido | A/P | C | C | P | P | C | C |
| PER-005 | Cancelar item | A/P | C | C | C | P | C | C |
| PER-006 | Consultar estoque | A | — | C | R | — | C | C |
| PER-007 | Registrar entrada de estoque | A/P | — | P | C | — | P | C |
| PER-008 | Registrar saída de estoque | A/P | — | P | C | — | P | C |
| PER-009 | Aprovar item | A | — | P | C | C | C | C |
| PER-010 | Colocar item em reposição | A | — | P | R | — | C | C |
| ~~PER-011~~ | Duplicidade de PER-005 — descontinuar, preservando o histórico; não representa permissão funcional distinta | — | — | — | — | — | — | — |
| PER-017 | Separar item | A | — | P | R | — | C | C |

**Regularização aprovada da duplicidade PER-005/PER-011:** o confronto com a matriz mestre e DOC-009/DOC-013 não identificou operações distintas; ambos os códigos descrevem o mesmo cancelamento de item. PER-005 permanece como identificador funcional. PER-011 será descontinuado como duplicidade, sem reutilização do código e com preservação do histórico documental. Esta regularização aplica-se a esta revisão de trabalho e ao controle da PEN-010; não altera a matriz mestre MAT-036 v0.1 nem constitui aprovação da matriz definitiva de permissões.
| PER-018 | Registrar entrega | A | — | P | — | — | C | C |
| PER-019 | Registrar venda | A | P | P | P | P | C | C |
| PER-023 | Realizar inventário | A | — | P | R | — | C | C |
| PER-024 | Registrar ajuste de estoque | A/P | — | P | C | — | P | C |
| PER-025 | Registrar perda/dano | A/P | — | P | C | — | P | C |
| PER-026 | Registrar devolução | A/P | — | P | C | P | C | C |

* Para o Responsável pelo Estoque, a consulta eventualmente atribuída limita-se à informação comercial necessária à operação, como preço de venda. Não inclui custo, margem ou resultado.

**Restrições operacionais que prevalecem:** consultar não permite movimentar; editar produto não permite alterar preço, custo ou estoque; aprovar item não aprova automaticamente todos os itens do pedido; cancelar item não cancela o pedido integral; separar não equivale a entregar. As permissões devem respeitar o estado de cada entidade e item.

### 6.2.3 Domínio financeiro

| Código mestre | Permissão | Status mestre | SOL | CS | EST | FIN | AG | AT |
|---|---|---:|:---:|:---:|:---:|:---:|:---:|:---:|
| PER-012 | Consultar obrigação financeira | A | C | — | — | R | P | C |
| PER-013 | Informar pagamento | A | C | P | — | C | P | — |
| PER-014 | Analisar pagamento | A/P | — | P | — | C | P | — |
| PER-015 | Confirmar pagamento | A/P | — | — | — | C | P | — |
| PER-016 | Autorizar pagamento posterior | A/P | — | P | — | C | P | — |
| PER-020 | Consultar custo | A/P | — | — | — | C | P | — |
| PER-021 | Consultar margem | A/P | — | — | — | C | P | — |
| PER-022 | Consultar resultado | A/P | — | — | — | C | P | — |
| PER-027 | Registrar estorno | A/P | — | — | — | C | P | — |

**Nota sobre as alterações de compatibilidade:** a versão 0.5 deixa de presumir que informar pagamento seja capacidade de referência (R) do Responsável Financeiro e passa a tratá-la como condicional (C). Também deixa de presumir que o Administrador do Tenant receba, por sua função administrativa, permissões de execução financeira; por isso as células AT destas operações ficam como não presumidas (—). Isso não impede futura concessão expressa se houver fundamento institucional e escopo compatível.

**Condições financeiras essenciais:**

1. O vínculo de representação do Associado (inclusive pai ou mãe) não equivale, por si só, à responsabilidade financeira.
2. A pessoa que solicita não se torna automaticamente responsável por pagar, conferir ou confirmar. A informação de pagamento poderá ser apresentada por pessoa legitimada para aquela obrigação, mas sua legitimidade e seu alcance precisam ser definidos na regra aplicável.
3. Acesso a uma obrigação deve respeitar o Associado, o Tenant e o escopo financeiro correspondente; não autoriza quitação cruzada.
4. Informar, analisar/conferir e confirmar pagamento são ações distintas. A matriz definitiva deverá dizer se a mesma identidade pode acumular etapas e em quais condições. Quando houver segregação obrigatória, informante, conferente e confirmador deverão ser identidades distintas na mesma operação.
5. A permissão PER-015 de confirmar pagamento não deve ser atribuída automaticamente a quem informou ou analisou o mesmo pagamento. A regra universal ou por faixa de valor ainda não está definida.
6. Autorizar pagamento posterior (PER-016) não equivale a confirmar pagamento, quitar obrigação, gerar receita ou efetuar baixa financeira. A autorização deve ser vinculada aos itens/valores abrangidos e respeitar limites e validade quando definidos.
7. PER-027 — Registrar estorno — representa, nesta minuta, o registro rastreável do evento de estorno após a autorização exigida. Não concede, por si só, poder de autorizar, executar ou aprovar estorno. A decomposição dessas ações e os respectivos responsáveis permanecem pendentes.
8. Alçadas, valores-limite, dupla autorização, estornos e reversões permanecem pendentes de definição.

### 6.2.3.1 Papéis de atuação financeira por operação

Os termos abaixo descrevem responsabilidades exercidas em uma operação concreta; não criam perfis adicionais:

| Papel de atuação | Responsabilidade delimitada | Não significa |
|---|---|---|
| Informante | Apresentar informação de pagamento e, se aplicável, evidência associada | Que o pagamento foi conferido, confirmado ou quitado |
| Conferente | Examinar informação/evidência e registrar resultado da análise | Que pode confirmar o próprio exame ou autorizar estorno |
| Confirmador | Confirmar o pagamento quando a regra e a autorização permitirem | Que pode alterar a obrigação, conceder crédito ou reconhecer receita |
| Solicitante de liberação posterior | Solicitar avanço operacional com obrigação ainda pendente | Que pode aprovar a própria solicitação |
| Autorizador de liberação posterior | Conceder autorização limitada, quando formalmente habilitado | Que realizou pagamento ou quitou saldo |
| Registrador de estorno | Registrar o evento e sua referência à operação original, após autorização aplicável | Que possui autoridade para aprovar ou executar o estorno |

A correspondência entre esses papéis e os perfis SOL, CS, FIN, AG e AT não está definitivamente estabelecida. A coluna FIN como C indica compatibilidade condicionada, não exclusividade nem concessão. As marcações P permanecem sem decisão. A mesma identidade poderá acumular responsabilidades em operações diferentes; a compatibilidade na mesma operação depende das regras de segregação ainda pendentes.

### 6.2.3.2 Segregação e trilha de auditoria

No mínimo, a especificação financeira definitiva deverá permitir reconstruir, quando aplicável: quem informou, quem conferiu, quem confirmou, quem solicitou liberação posterior, quem autorizou, quem registrou o estorno, qual obrigação/Associado/Item/Pedido foi afetado, os valores envolvidos, o estado anterior e posterior, a justificativa e a referência à autorização.

A minuta não fixa quantidade universal de pessoas nem exige três agentes em toda transação. A exigência de identidades distintas deverá ser definida por operação, risco, alçada e decisão formal. Na ausência de regra de acumulação validada para uma operação crítica, não se deverá inferir que a mesma identidade possa executar etapas incompatíveis.



### 6.2.3.3 Deliberações aprovadas para o domínio M8 — Pagamentos — 2026-12-05

O proprietário aprovou as seguintes regras funcionais para o domínio M8, registradas integralmente na DEC-F1-007. Estas deliberações complementam a decomposição e os limites já constantes das seções 6.2.3 e 6.2.3.1.

1. **Decomposição funcional:** permanecem distintas a consulta de obrigação, informação/apresentação de comprovante, análise/conferência, confirmação, recusa, cancelamento de pagamento informado, autorização de pagamento posterior, tratamento de estorno e consulta de histórico. Conciliação, créditos e transferências, criação/alteração de obrigações e consulta de custos, margens e resultados também possuem tratamentos próprios. Não se criam códigos PER por inferência.
2. **Responsabilidades:** consultar obrigação cabe a Responsável Financeiro expressamente autorizado, no escopo do Associado e financeiro correspondente; informar pagamento cabe ao titular da obrigação ou pessoa legitimada; analisar cabe a identidade expressamente autorizada; confirmar exige autorização específica e segregação aplicável; recusar cabe ao responsável pela análise; pagamento posterior exige autorizador distinto do solicitante; cancelamento depende do estado e da regra aplicável; autorização, execução e registro de estorno são responsabilidades distintas. Root segue governança própria e rastreabilidade. Nenhum perfil recebe todas as capacidades automaticamente.
3. **Informação e comprovação:** informar não confirma nem quita. O registro identifica obrigação, Associado, valor, data informada e meio de pagamento; comprovante, quando apresentado, permanece vinculado. O pagamento informado segue para análise sem reduzir automaticamente o saldo. Pagamentos parciais são individualizados. Correções e cancelamentos preservam o registro original e justificativa.
4. **Análise e conferência:** todo pagamento informado passa por análise antes da confirmação. Verificam-se obrigação, Associado, valor, data e evidências. O resultado pode ser conferência favorável, solicitação de complementação ou recusa justificada. Análise não quita. O informante não analisa o próprio registro. Divergências mantêm o pagamento pendente, sem baixa automática.
5. **Confirmação:** somente após análise favorável e por identidade expressamente autorizada, distinta de quem informou e de quem analisou. Registra responsável, data, valor e obrigação. Pagamento parcial reduz saldo somente pelo valor confirmado. Não quita obrigação de outro Associado. Confirmação não é reconhecimento automático de receita ou conciliação bancária. Correções preservam o registro original.
6. **Recusa e cancelamento:** recusa é resultado da análise; cancelamento interrompe registro informado conforme estado e regra aplicável. Pagamento confirmado não pode ser cancelado por esse fluxo, devendo seguir procedimento de estorno ou correção. Nenhum dos dois apaga o registro nem produz quitação; a obrigação permanece pelo saldo devido. Preservam-se autoria, data, justificativa e estados anterior/posterior.
7. **Pagamento posterior:** constitui exceção formal ao prazo ou condição ordinária, vinculada a obrigação e Associado específicos. Exige solicitação justificada e aprovação por identidade distinta. Registra prazo, condições, decisor e justificativa. Não representa pagamento, quitação, baixa, desconto ou perdão. Prorrogações ou alterações exigem nova autorização.
8. **Estornos:** exigem justificativa e autorização específica conforme alçadas a definir. Autorização, execução e registro são etapas distintas. A execução identifica pagamento original e valor estornado; estornos parciais preservam saldo remanescente. O registro identifica data, responsável, justificativa e autorização. O pagamento original não é apagado ou sobrescrito. Efeitos sobre obrigação, receita, caixa e conciliação seguem os procedimentos próprios. Estorno não se confunde com cancelamento de pagamento não confirmado.
9. **Atualização da obrigação:** somente pagamentos confirmados reduzem saldo; pagamentos parciais reduzem pelo valor confirmado. Quitação ocorre quando o saldo devido chega a zero, consideradas correções formalmente autorizadas. Excedentes não são automaticamente receita, desconto ou crédito. Créditos possuem registro separado, origem e titular. Não há quitação cruzada entre Associados sem regra expressa e autorização própria. Mantém-se rastreabilidade entre obrigação, pagamentos, confirmações, estornos e correções.
10. **Histórico e rastreabilidade:** toda operação financeira gera histórico que permita identificar obrigação, Associado, pagamento, valor, estado, responsável, data e justificativa conforme aplicável. Alterações, recusas, cancelamentos, confirmações e estornos preservam estados anterior e posterior. Registros não podem ser apagados ou alterados para ocultar operações. Consulta respeita Tenant, Associado, finalidade e escopo. Consultar histórico não autoriza executar operações.
11. **Conciliação:** compara registros internos com informações financeiras externas disponíveis. É distinta de informar, analisar e confirmar pagamento. Divergências ficam identificadas e pendentes, sem ajuste automático. Conciliação isolada não confirma pagamento, quita obrigação ou reconhece receita. Ajustes exigem justificativa, autorização aplicável e histórico, com referência aos registros internos e externos.
12. **Créditos e transferências:** crédito possui registro próprio com origem, titular, valor, data e justificativa; não é pagamento nem reduz automaticamente obrigação. Uso exige autorização e vinculação expressa. Não há transferência automática entre Associados; transferência exige autorização específica dos responsáveis legitimados, justificativa e rastreabilidade. Uso parcial preserva saldo; estorno/correção preserva histórico.
13. **Criação e alteração de obrigações:** obrigação vincula Associado, Tenant e origem operacional/financeira, identificando valor, descrição, criação, vencimento e origem. Criação decorre de evento/procedimento autorizado. Alterações de valor, vencimento ou condições exigem autorização e justificativa. Obrigações com pagamentos confirmados não são sobrescritas; ajustes preservam valor original e histórico. Cancelamento exige autorização específica e preserva efeitos financeiros já ocorridos e registros relacionados.
14. **Custos, margens e resultados:** PER-020, PER-021 e PER-022 são operações distintas, cada qual com autorização expressa. Acesso a custos não concede acesso automático a margens ou resultados; acesso a margens não concede acesso automático a resultados. Consulta respeita Tenant, finalidade e escopo comercial/financeiro. Nenhum dos seis perfis ordinários recebe essas capacidades automaticamente por sua denominação. Consulta não autoriza alterar preços, obrigações ou registros financeiros.
15. **Encerramento funcional:** as operações financeiras permanecem distintas; PER-012 a PER-016, PER-020 a PER-022 e PER-027 mantêm identificadores e significados documentados. Não são criados novos códigos PER. Atribuições finais por perfil, escopos, alçadas, valores-limite e dupla autorização permanecem dependentes das pendências aplicáveis. As deliberações não constituem autorização para implementar mecanismos financeiros ou de autorização.

**Limites:** estas deliberações encerram a rodada funcional M8, mas não aprovam a matriz definitiva, não encerram PEN-010, PEN-011 ou PEN-002, não definem mecanismos técnicos nem autorizam implementação. A MAT-036 mestre v0.1 permanece preservada. As responsabilidades e regras aprovadas não devem ser convertidas em concessões técnicas automáticas.

### 6.2.4 Domínio administrativo e governança

| Código mestre | Permissão | Status mestre | SOL | CS | EST | FIN | AG | AT |
|---|---|---:|:---:|:---:|:---:|:---:|:---:|:---:|
| PER-028 | Consultar relatórios | A | C | C | C | C | C | C |
| PER-029 | Exportar dados | A/P | P | P | C | C | C | C |
| PER-030 | Administrar usuários | A/P | — | — | — | — | P | C |
| PER-031 | Administrar vínculos | A/P | — | — | — | — | P | C |
| PER-032 | Administrar configurações | A/P | — | — | — | — | P | C |
| PER-033 | Administrar Tenant | C/A | — | — | — | — | — | C |


**Condições administrativas e de governança:**

- Administração do Grupo não se confunde com Administração do Tenant. A matriz não presume que AG possa administrar usuários, vínculos ou configurações institucionais do Tenant.
- Administrar usuários não permite elevar a própria autoridade, conceder Root, alterar G0 ou contornar a segregação.
- Administrar Tenant não concede automaticamente permissões operacionais ou financeiras. As células C exigem atribuição específica para cada operação.
- Relatórios e exportações deverão respeitar o domínio, os campos, os registros e o escopo subjacentes. A permissão genérica PER-028 não cria consulta universal; PER-029 não decorre de consulta.
- As capacidades de consulta/auditoria são permissões atribuíveis a perfis compatíveis; não constituem perfil Auditor/Consulta.


### 6.2.4.1 Deliberações aprovadas para o domínio M1 — 2026-12-05

O proprietário aprovou expressamente, em 2026-12-05, as seguintes delimitações funcionais para a reconciliação da PEN-010:

1. **Gestão de perfis e responsabilidades:** conceder, alterar e revogar perfis ou responsabilidades constitui autorização funcional distinta de PER-030 — Administrar usuários. PER-030 não inclui essas operações automaticamente.
2. **Gestão de escopos:** conceder, alterar e revogar escopos constitui autorização funcional distinta de PER-031 — Administrar vínculos. PER-031 não inclui essas operações automaticamente.
3. **Convites e credenciais:** criação, consulta, reenvio, renovação, cancelamento e aceitação de convites, assim como início/conclusão de recuperação de acesso e alteração de credenciais, são tratados como fluxos específicos, com controles próprios, distintos das permissões administrativas genéricas.

**Limites:** estas deliberações definem separações funcionais. Não atribuem operações aos seis perfis ordinários, não definem alçadas ou dupla autorização, não escolhem mecanismos técnicos, não criam códigos PER e não autorizam implementação de autorização real ou simulada. A atribuição por perfil e as condições aplicáveis permanecem sujeitas à conclusão da PEN-010; os escopos definitivos permanecem sujeitos à PEN-011; exigências de dupla autorização permanecem sujeitas à PEN-002.

A reconciliação operacional e a atribuição de atores às 30 operações M1 estão registradas em `RECONCILIACAO_PEN-010_M1_V0.2.md`. A definição dos atores não significa que a matriz definitiva de permissões esteja completa ou aprovada.

### 6.2.4.2 Deliberações de atribuição dos atores M1 — 2026-12-05

O proprietário aprovou dez deliberações que definem os atores e salvaguardas das 30 operações do domínio M1. O detalhamento integral consta da [RECONCILIAÇÃO PEN-010 — M1 v0.2](RECONCILIACAO_PEN-010_M1_V0.2.md).

1. **M1-001 a M1-006 — Identidades:** Administrador do Tenant administra identidades somente no próprio Tenant; vedadas autoelevação e criação/elevação de privilégios sem autorização correspondente. Criação/alteração da identidade do Administrador principal exige dupla autorização. Histórico e auditoria preservados; identidade não concede automaticamente perfil, permissão ou escopo.
2. **M1-007 a M1-011 — Vínculos:** Administrador do Tenant administra vínculos somente no próprio Tenant. Vínculo não concede perfil, permissão ou escopo automaticamente. Inclusão/alteração do Administrador principal exige dupla autorização. Root segue governança própria.
3. **M1-012 a M1-015 — Perfis/responsabilidades:** Administrador do Tenant consulta, concede, altera e revoga perfis ordinários no próprio Tenant. São vedadas autoelevação e alteração da própria autoridade; concessões expressas e registradas, sujeitas a escopos e segregação. Concessão/alteração do perfil de Administrador do Tenant exige dupla autorização. Responsável por Associado decorre de vínculo válido; perfil não concede permissão operacional.
4. **M1-016 a M1-019 — Escopos:** Administrador do Tenant administra escopos no próprio Tenant, sem ampliar a própria autoridade; atos expressos e registrados, respeitando segregação. Escopo não concede perfil ou permissão. Conteúdo dos escopos e relação entre E0–E4 e S0–S4 não são definidos; PEN-011 permanece aberta.
5. **M1-020 a M1-025 — Convites:** Administrador do Tenant administra convites do próprio Tenant; o convidado aceita ou recusa o convite destinado a si após as verificações e revalidações aplicáveis. Convite não concede automaticamente perfil, permissão ou escopo. Histórico e auditoria preservados.
6. **M1-026 a M1-028 — Credenciais:** titular inicia/conclui a recuperação do próprio acesso e altera suas credenciais. Administrador do Tenant pode consultar o estado operacional, sem visualizar/definir credenciais ou concluir recuperação pelo titular. Root segue governança própria, sem acesso irrestrito a credenciais.
7. **M1-029 e M1-030 — Histórico/auditoria:** Administrador do Tenant consulta eventos somente do próprio Tenant, conforme finalidade, necessidade e escopo; não altera/exclui registros nem contorna restrições. Root consulta conforme governança própria e com rastreabilidade. Outros perfis dependem de autorização expressa.

**Limites:** as deliberações definem atores e salvaguardas para M1, mas não constituem matriz definitiva de permissões, não criam códigos PER, não definem os mecanismos técnicos e não autorizam implementação de autorização real ou simulada. A dupla autorização fica restrita aos casos expressamente aprovados e às regras adicionais que vierem a ser deliberadas na PEN-002. PEN-010 permanece aberta para consolidação das permissões de todos os domínios, condições, alçadas e segregações remanescentes; PEN-011 permanece aberta quanto ao conteúdo dos escopos.

### 6.2.4.4 Deliberações aprovadas para o domínio M3 — Catálogo (DEC-F1-009)

O proprietário aprovou a decomposição funcional, os atores e as regras cadastrais do domínio M3, formalizadas na [DEC-F1-009](DEC-F1-009_DELIBERACOES_DO_DOMINIO_M3_CATALOGO.md).

**Operações funcionais:** consultar produtos e catálogo (PER-001); criar e editar produtos; ativar e inativar produtos e categorias; administrar imagens e atributos de produtos e categorias. Consulta não autoriza alteração, e edição não concede automaticamente autorização para ativar ou inativar. Não foram criados novos códigos PER.

**Atores e responsabilidades:** consulta por identidade com autorização expressa, Tenant e escopo aplicável; criação e edição por Administrador do Tenant ou outra identidade expressamente autorizada; ativação/inativação por identidade com autorização específica; administração de imagens e atributos por identidade expressamente autorizada. Nenhum perfil recebe essas operações automaticamente. Root atua conforme governança própria e com rastreabilidade.

**Cadastro e classificação:** cada produto possui identificação própria dentro do Tenant; alterações de descrição não criam automaticamente novo produto. Possíveis duplicidades devem ser analisadas antes do cadastro, sem fusão automática. Categorias apoiam organização, pesquisa, navegação e filtros, sob as regras do Tenant. Grupo/Ramo é parametrizável pelo Tenant; exemplos documentais não são lista definitiva. Campos e critérios de unicidade dos atributos permanecem pendentes.

**Limites:** a decisão não cria códigos PER, não concede permissões técnicas, não aprova a matriz definitiva, não encerra PEN-010/PEN-011, não define escopos finais, alçadas, estados/transições definitivos ou política de versionamento de imagens e não autoriza implementação do M3. A inativação não equivale à exclusão; referências e histórico devem ser preservados conforme DOC-020.

#### 6.2.4.5 Deliberações complementares aprovadas para M3 — Catálogo

As deliberações 4 a 9 foram aprovadas pelo proprietário e estão formalizadas na DEC-F1-009 v2.0. Esta seção registra sua incorporação à consolidação de trabalho, sem alterar a autoridade do documento mestre.

**Estados cadastrais:** produto pode estar em elaboração, ativo, inativo, descontinuado ou arquivado. Indisponibilidade temporária é condição operacional, não estado cadastral. Reativação exige validação e não restaura automaticamente condições ou autorizações anteriores. Mudanças preservam histórico e referências operacionais. A definição completa das transições e critérios de elegibilidade permanece pendente. As decisões 678–683 do MAP-FLUXO-ESTOQUE-001 v1.44 são preservadas.

**Imagens:** produto pode possuir múltiplas imagens. Substituições preservam o registro anterior e identificam imagem anterior/substituta, responsável e data. Imagens necessárias à auditoria não podem ser fisicamente excluídas. Limites, formatos, dimensões, armazenamento e retenção permanecem pendentes.

**Atributos:** são específicos por tipo/natureza do produto; tipo, formato e domínio devem ser compatíveis com a finalidade. Atributos identificadores de variações são estruturados; obrigatoriedade depende do produto e de seu uso. Não há lista universal presumida. Alterações não reinterpretam retroativamente pedidos, vendas e movimentações. Harmonização com decisões 675, 676 e 685 do mapa v1.44.

**Grupo/Ramo:** classificação organizacional distinta de categoria comercial, configurada pelo Tenant sob regras centrais. Não representa variação, unidade de estoque, permissão ou escopo. Alterações preservam histórico sem efeito retroativo. Cardinalidade e aplicabilidade por produto permanecem pendentes.

**Informações na consulta:** dados cadastrais podem ser apresentados conforme autorização; preço de venda e disponibilidade de estoque dependem de autorização para essas informações; custo de aquisição, custo médio, margem e resultado exigem autorização específica. O servidor deve aplicar as restrições no fornecimento dos dados. Pesquisa, filtros e navegação não ampliam acesso. Matriz de campos por perfil/operação depende da PEN-010 e dos escopos da PEN-011.

**Categorias e reclassificação:** categoria é classificação cadastral distinta de Grupo/Ramo, variação e unidade de estoque. Estrutura respeita hierarquia do Tenant e regras centrais. Criar/alterar categorias exige autorização expressa. Reclassificação verifica compatibilidade com destino, preserva referências históricas/operacionais e não altera retroativamente pedidos, vendas, preços praticados ou movimentações. Hierarquia, níveis, limites e critérios definitivos permanecem pendentes.

As deliberações complementares não criam códigos PER, não concedem permissões técnicas, não encerram PEN-010/PEN-011, não definem modelo físico ou mecanismos técnicos e não autorizam implementação do M3.

## 6.2.5 Regimes especiais fora do catálogo ordinário

| Código mestre | Permissão | Status mestre | Root | Administração do Grupo / Administrador do Tenant | Tratamento preliminar |
|---|---|---:|:---:|:---:|---|
| PER-034 | Administrar licença | C Root | R | — | Exclusiva do regime de governança Root, conforme autorização própria |
| PER-035 | Administrar governança | C Root | R | — | Exclusiva do regime de governança Root, sem poder irrestrito sobre G0 |
| PER-036 | Alterar G0 | C/G0 protegido | — | — | Não atribuível por perfil ordinário nem presumida para Root; permanece sujeita ao processo formal de mudança e aos controles G0 |
| PER-037 | Consultar auditoria | A | R | C | Root consulta no âmbito da governança; perfis administrativos somente poderão receber consulta delimitada ao seu âmbito e finalidade |
| PER-038 | Administrar congelamentos | C/A | C | P | Poder de governança condicionado a autorização própria; participação do Administrador do Tenant e da Administração do Grupo permanece pendente |
| PER-039 | Assumir contexto Tenant | C Root | R | — | Regime Root contextual, preservando identidade real, Tenant acessado e rastreabilidade |
| PER-040 | Utilizar Break-Glass | C/A | — | — | Regime emergencial separado; não é perfil ordinário nem extensão automática de Root |

Root e Break-Glass não são colunas de perfil ordinário. A tabela acima não cria poderes novos: registra os limites já estabelecidos nas fontes. A custódia, ativação, duração, dupla autorização e revisão de Break-Glass continuam pendentes.

### 6.2.6 Responsabilidade de representação do Associado como dimensão transversal

Responsável por Associado não aparece como perfil na matriz. O vínculo válido de representação — que poderá ser exercido pelo pai ou pela mãe — poderá fundamentar o escopo relacional aplicável ao Associado representado, mas não cria uma permissão funcional autônoma. Para cada operação, continuam necessários perfil ou autoridade compatível, permissão específica, contexto Tenant, escopo, finalidade e estado válido.

O vínculo de representação não concede automaticamente:
- consulta a todos os Associados;
- responsabilidade financeira;
- aprovação de pedidos;
- confirmação de pagamentos;
- acesso a custos, margens ou resultados;
- administração de usuários, vínculos ou configurações.

### 6.2.7 Leitura correta da matriz

As marcações R e C identificam compatibilidade conceitual para orientar a futura concessão. Não são autorizações efetivas. P indica decisão ainda não tomada; não deve ser convertida em permissão por conveniência. A marcação — impede inferir concessão automática, sem antecipar proibição definitiva.

Toda autorização concreta continuará dependendo de identidade autenticada, vínculo válido, contexto efetivo do Tenant validado no servidor, atribuição vigente, permissão específica, escopos E e S, estado da entidade, regras de negócio, restrições informacionais e segregação aplicável. Falha, ausência ou ambiguidade deverão resultar em negação.

### 6.3 Lacunas do catálogo de permissões por operação

A comparação entre PER-001 a PER-040 e os módulos M1 a M17 revela operações que ainda não estão discriminadas com granularidade suficiente. Não serão criados códigos ou permissões definitivas nesta minuta. As lacunas a resolver incluem:

| Módulo | Lacunas a detalhar antes da matriz definitiva |
|---|---|
| M1 — Identidade e Acesso | As 30 operações M1-001 a M1-030 estão detalhadas no CDF1-M1-002; a atribuição de ator/perfil e a matriz de autorização permanecem pendentes |
| M2 — Associados | Consultar, criar, editar, inativar, consultar histórico e administrar vínculos de representação; separar representação de responsabilidade financeira |
| M3 — Catálogo | Criar, editar, ativar/inativar produtos e categorias; administrar imagens e atributos |
| M4 — Preços | Alterar, aprovar, programar e consultar histórico de preços; PER-002 cobre consulta, não o ciclo de alteração |
| M6 — Loja | Administrar apresentação, disponibilidade e publicação de itens; operações específicas não estão suficientemente discriminadas |
| M7 — Pedidos | Cancelar pedido integral, reabrir, reavaliar, alterar dados e administrar transições; distinguir sempre do cancelamento de item |
| M8 — Pagamentos | Registrar pagamento parcial, recusar, conciliar, confirmar, estornar e reverter; detalhar responsabilidades e alçadas |
| M11 — Vendas | Criar, corrigir, cancelar e consultar vendas, com ligação ao pedido, pagamento e estoque |
| M12 — Receitas | Registrar, corrigir, classificar e consultar receitas, com origem e vínculo ao fato financeiro |
| M13 — Custos | Registrar, corrigir, classificar e consultar custos, com restrições de sensibilidade |
| M14 — Resultado | Consultar e, se aplicável, fechar/reprocessar resultados; definir campos, agregações e restrições |
| M15 — Relatórios | Autorizar cada relatório por domínio, registros, campos, filtros, agregações, histórico e exportação |
| M16 — Configurações | Discriminar configurações do Grupo e do Tenant, parâmetros, catálogo, regras operacionais e controles internos |
| M17 — Auditoria | Consultar, filtrar e eventualmente exportar eventos; definir finalidade, sensibilidade e limites por perfil |

A existência dessas lacunas não autoriza completar a matriz por inferência. Elas deverão ser resolvidas com rastreabilidade aos documentos de origem e deliberação do proprietário quando alterarem autoridade, escopo ou segregação.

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

**Deliberações aprovadas para M4 — Preços (DEC-F1-005):**

- O ciclo funcional distingue alterar preço, aprovar preço, programar preço e consultar histórico. Não foram criados códigos PER.
- Toda alteração gera proposta e não modifica imediatamente o preço vigente. A aprovação exige identidade distinta da identidade que criou a proposta. Após aprovada, a condição pode entrar em vigor imediatamente ou em data futura programada; rejeição ou cancelamento não altera o preço vigente.
- Alterar preço foi atribuído expressamente à Administração do Grupo e ao Administrador do Tenant, cada qual limitado ao respectivo âmbito institucional. Aprovação, programação e consulta histórica dependem de autorização específica; consulta histórica não implica acesso a custos, margens ou resultados.
- Cada condição possui início de vigência e, quando aplicável, fim. Condições simultâneas só são permitidas quando os contextos forem distinguíveis; conflitos que tornem indeterminado o preço aplicável devem impedir a ativação. O preço efetivamente aplicado em cada pedido permanece preservado.
- Antes da vigência, condição aprovada pode ser cancelada ou substituída por nova proposta, novamente sujeita à aprovação independente. Após o início da vigência, a condição não pode ser sobrescrita ou apagada; correções geram novo registro com justificativa, autoria, aprovação e data própria, sem efeitos retroativos sobre pedidos ou vendas.
- Alçadas, valores-limite, hipóteses adicionais de dupla autorização, política de descontos, promoções, múltiplas tabelas e origens de preço permanecem pendentes. Estas deliberações não aprovam a matriz definitiva nem autorizam implementação do M4.

### 6.2.4.2 Deliberações aprovadas para o domínio M7 — Pedidos (DEC-F1-006)

O proprietário aprovou expressamente as seguintes delimitações funcionais para o domínio M7:

1. **Atores e responsabilidades:** cancelar pedido integralmente exige autorização específica; o Solicitante pode solicitar o cancelamento, sem autorização automática para executá-lo. Reabertura exige autorização específica e justificativa, sem atribuição automática a perfil ordinário. Reavaliação de item cabe a responsável operacional expressamente autorizado. Administração de transições não é permissão genérica; a responsabilidade depende da operação e da transição.
2. **Cancelamento integral:** é distinto de PER-005 — Cancelar item; exige justificativa e autorização específicas, verifica estados dos itens e consequências financeiras e de estoque, preserva efeitos já produzidos e histórico do pedido, e respeita os procedimentos dos demais domínios.
3. **Reabertura:** é distinta de PER-004 — Alterar pedido; exige autorização, justificativa e identificação do responsável; somente ocorre quando estado anterior e efeitos permitirem retorno seguro. Não altera retroativamente pagamentos, estoque, entregas ou histórico. Reabrir item não reabre pedido inteiro e vice-versa.
4. **Reavaliação:** é distinta de PER-009 — Aprovar item; depende de nova informação ou alteração relevante, autorização expressa e registro de responsável, justificativa, informações consideradas, resultado e data. O resultado pode ser aprovação, espera ou cancelamento, respeitadas as condições financeiras, de estoque e demais regras impeditivas.
5. **Transições e exceções:** cada transição respeita a máquina de estados. Não existe permissão genérica para alteração manual. Exceções e correções exigem autorização específica, justificativa e rastreabilidade do estado anterior e posterior, data, autor e autorização adicional, sem apagar efeitos de outros domínios.
6. **Reconciliação:** PER-003 permanece criar pedido; PER-004 alterar pedido; PER-005 cancelar item; PER-009 aprovar item; PER-010 colocar item em reposição. Cancelamento integral, reabertura, reavaliação e administração de transições extraordinárias permanecem ações/autorização distintas, sem códigos PER novos nesta deliberação.

**Limites:** não há concessão automática por perfil nem criação de códigos PER. A deliberação não define matriz definitiva, escopos, alçadas, dupla autorização ou segregações remanescentes; não encerra PEN-010 ou PEN-011 e não autoriza implementação do M7. Permanecem aplicáveis as regras e dependências dos domínios financeiro e de estoque.

### 6.2.4.3 Deliberações aprovadas para o domínio M2 — Associados (DEC-F1-008)

O proprietário aprovou a decomposição funcional, os atores e as salvaguardas do domínio M2, formalizadas na [DEC-F1-008](DEC-F1-008_DELIBERACOES_DO_DOMINIO_M2_ASSOCIADOS.md).

**Operações funcionais:** consultar associados; cadastrar associado; alterar associado; inativar associado; consultar histórico; administrar vínculos de representação. A consulta cadastral e a consulta de histórico são operações distintas. Administrar representação abrange registrar, alterar e encerrar vínculos formalmente autorizados.

**Atores e responsabilidades:** cada operação depende de autorização expressa e escopo válido. A Administração do Tenant não recebe automaticamente todas as operações. Responsável por Associado é condição decorrente de vínculo válido, não perfil ordinário. O vínculo de representação não concede autoridade financeira, administrativa ou operacional genérica. Concessões, alterações e revogações devem ser rastreáveis.

**Representação:** exige vínculo formal entre identidade e Associado, com tipo, fundamento, situação, finalidade e alcance definidos. Pode haver múltiplos representantes simultâneos, cada qual com vínculo validado individualmente e poderes não necessariamente idênticos. Substituição, vencimento, renúncia, revogação e perda do fundamento devem encerrar ou revisar o vínculo sem apagar o histórico. Conflito que impeça identificar a legitimidade bloqueia a operação protegida até esclarecimento.

**Comprovação e validação:** o vínculo deve possuir fundamento e evidência compatíveis com sua natureza. A evidência é analisada por identidade autorizada; até validação registrada, o vínculo não fundamenta operações protegidas. Não foi aprovada lista universal de documentos comprobatórios.

**Ciclo cadastral e integridade:** alterações preservam valores anteriores, autoria, data e justificativa. Inativação não exclui Associado nem cancela automaticamente pedidos, pagamentos, obrigações ou vínculos históricos. Reativação exige autorização e não restaura vínculos encerrados nem concede permissões. Possíveis duplicidades devem ser analisadas antes de novo cadastro; eventual consolidação preserva a origem e o histórico de todos os registros e relações.

**Limites:** a deliberação não cria códigos PER, não atribui permissões técnicas ou definitivas aos perfis, não define alçadas, valores-limite, dupla autorização, escopos finais, lista universal de evidências ou modelo físico/técnico. Não encerra PEN-010 ou PEN-011 e não autoriza implementação do M2. A verificação de vínculo, contexto e autorização nas operações protegidas deve ocorrer no servidor, conforme o contrato institucional aplicável.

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
| Identidade única e acumulação de atribuições entre domínios, com segregação por operação | PROP-F1-001 v0.3 e deliberação do proprietário | Diretriz de trabalho consolidada; conflitos específicos ainda dependem da matriz |
| Múltiplos vínculos explícitos com Tenants | DEC-F1-002 e DEC-F1-003 | Decisão institucional aprovada |
| Separação entre E e S | PROP-F1-002 v1.0 | Orientação aprovada; sem atribuição final por perfil |
| Perfis candidatos ordinários | MAT-036 mestre, PROP-F1-001 v0.3 e deliberações do proprietário | Catálogo candidato ajustado; composição definitiva permanece pendente |
| Responsável por Associado | Deliberação do proprietário e DOC-033 | Responsabilidade de representação decorrente de vínculo, inclusive pai ou mãe; não é perfil |
| Capacidades comerciais e consulta/auditoria | Deliberação do proprietário e DOC-009/DOC-017 | Permissões específicas vinculadas a perfis compatíveis; não são perfis próprios |
| Domínios de permissão | Deliberação do proprietário e DOC-009/DOC-016/DOC-017 | Separação operacional, financeira e administrativa como princípio; detalhamento por operação pendente |
| Chefe de Seção e Administração do Grupo | Deliberação do proprietário | Perfis distintos |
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

A atualização desta revisão de trabalho não encerra essas pendências. O fechamento de F1.5 depende da deliberação e aprovação formal da matriz definitiva e dos elementos que a condicionam.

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

## 10.1 Adendo — atributos e identidade das variações de produtos (v1.4)

A ESP-M3-ATR-001 v1.0 foi aprovada e publicada como especificação técnica dos atributos mínimos por família, domínios identificados e composição das variações comercializáveis. Para a MAT-036, isso resolve a definição cadastral desses atributos no escopo da especificação e permite referenciar as identidades de Produto/Variação nas operações que exigirem autorização.

Esta atualização **não** define quem pode criar, alterar, ativar, inativar, consultar ou movimentar produtos/variações; não cria códigos PER; não distribui permissões por perfil; não define alçadas ou segregações; não resolve cardinalidade/aplicabilidade de Grupo/Ramo; não define os escopos E/S; e não encerra PEN-009, PEN-010 ou PEN-011. A matriz continua não definitiva. A versão v1.3 permanece preservada.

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
- DEC-F1-005 — Deliberações do Domínio M4 — Preços.
- DEC-F1-006 — Deliberações do Domínio M7 — Pedidos.
- DEC-F1-007 — Deliberações do Domínio M8 — Pagamentos.
- PROP-F1-001 v0.3 — Proposta de Matriz Operacional de Perfis, Permissões e Escopos.
- CDF1-M1-001 v0.1 e CDF1-M1-002 v0.1 — inventário e detalhamento das operações de Identidade e Acesso.
- PROP-F1-002 v1.0 — Proposta de Harmonização dos Escopos Organizacionais e de Dados.
- REG-F0-001 — Registro Institucional de Decisões e Pendências — F0.
- BACKLOG-F1-001 — Backlog Controlado da F1.

## 12. Registro de aprovação e limites

As versões v0.2 e v0.3 foram aprovadas anteriormente como consolidações de trabalho. A versão 0.4 permanece preservada como revisão anterior. A versão 0.5 foi preservada como minuta de aprofundamento financeiro. A versão 0.6 incorporou as dez deliberações do proprietário sobre as 30 operações M1. A versão 0.7 incorpora as cinco deliberações aprovadas para o domínio M4 — Preços. A versão 0.8 incorpora as deliberações aprovadas para o domínio M7 — Pedidos. A versão 0.9 incorpora as deliberações aprovadas para o domínio M8 — Pagamentos, sem aprovar a matriz definitiva.

Essa aprovação:
- autoriza a publicação deste artefato na pasta de especificações;
- preserva a MAT-036 mestre v0.1, sem alteração;
- registra uma proposta de compatibilidade entre perfis e permissões para análise;
- não aprova a matriz definitiva nem transforma R/C/P em concessões efetivas;
- não encerra PEN-010 ou PEN-011;
- não autoriza implementação de autorização real ou simulada;
- não altera as decisões e especificações de origem.

**Conclusão:** MAT-036 revisão de trabalho v1.0 incorpora deliberações específicas dos domínios M1, M2, M3, M4, M7 e M8 como consolidação de trabalho, não aprovada como matriz definitiva. Preserva a MAT-036 mestre v0.1, não cria códigos PER nem concede permissões técnicas, e permanece subordinada aos documentos mestres e às pendências institucionais.


## 13. Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 0.2 | 2026-12-04 | Consolidação preliminar de perfis, permissões e escopos | Aprovada como consolidação de trabalho |
| 0.3 | 2026-12-04 | Ajuste do catálogo; Responsável por Associado como representação decorrente de vínculo; capacidades comerciais e de consulta/auditoria como permissões; distinção entre Chefia de Seção e Administração do Grupo; separação de domínios operacional, financeiro e administrativo; acumulação de perfis com segregação de funções | Consolidada mediante autorização do proprietário |
| 0.4 | 2026-12-04 | Minuta preliminar de compatibilidade das permissões PER-001 a PER-040 com os perfis ordinários candidatos, separada por domínio; identificação de lacunas do catálogo e correção da representação por vínculo fora do catálogo de perfis | Minuta para análise; não aprovada como matriz definitiva |
| 0.5 | 2026-12-04 | Aprofundamento do domínio financeiro: revisão da compatibilidade de PER-013 a PER-027, distinção entre informar, conferir, confirmar, autorizar liberação posterior e registrar estorno; inclusão de critérios preliminares de segregação e auditoria, sem criar novos códigos | Minuta para análise; não aprovada como matriz definitiva |
| 0.6 | 2026-12-05 | Incorporação das dez deliberações do proprietário sobre atores e salvaguardas das 30 operações M1 | Consolidação de trabalho; não aprovada como matriz definitiva |
| 0.7 | 2026-12-05 | Incorporação das cinco deliberações aprovadas para M4 — Preços, com proposta, aprovação independente, programação, vigência sem conflitos, preservação do preço aplicado e correções não retroativas | Consolidação de trabalho; não aprovada como matriz definitiva |
| 0.8 | 2026-12-05 | Incorporação das deliberações aprovadas para M7 — Pedidos: atores, cancelamento integral, reabertura, reavaliação, transições e reconciliação das permissões existentes | Consolidação de trabalho; não aprovada como matriz definitiva |
| 0.9 | 2026-12-05 | Incorporação das deliberações funcionais aprovadas para M8 — Pagamentos: responsabilidades, informação, análise, confirmação, recusa, cancelamento, pagamento posterior, estornos, obrigações, créditos, conciliação, histórico e consultas financeiras | Consolidação de trabalho; não aprovada como matriz definitiva |
| 1.0 | 2026-12-05 | Incorporação das deliberações aprovadas para M2 — Associados: operações, atores, representação, validação, ciclo cadastral, histórico e prevenção de duplicidades | Consolidação de trabalho; não aprovada como matriz definitiva |
| 1.1 | 2026-12-05 | Incorporação das deliberações aprovadas para M3 — Catálogo: operações, atores, cadastro, identidade, categorias, Grupo/Ramo e prevenção de duplicidades | Consolidação de trabalho; não aprovada como matriz definitiva |


## 10. Adendo de consolidação — M3 Catálogo (versão 1.2)

A versão 1.2 incorpora as nove deliberações aprovadas para M3 — Catálogo, formalizadas na DEC-F1-009 v2.0: decomposição funcional e atores; identidade, duplicidade e classificação; estados cadastrais; imagens; atributos; Grupo/Ramo; informações autorizadas na consulta; categorias e reclassificação. As regras detalhadas e seus limites constam da decisão referenciada. Esta revisão permanece documento de trabalho subordinado à MAT-036 mestre v0.1. Não constitui matriz definitiva, não encerra PEN-010 ou PEN-011, não concede permissões técnicas e não autoriza implementação.


## 11. Adendo de consolidação — M3 Catálogo (versão 1.3)

A versão 1.3 incorpora as deliberações 10 a 16 aprovadas pelo proprietário e registradas na DEC-F1-009 v3.0: identidade e controle das variações; elegibilidade para aquisição e comercialização; alterações de preço e custo; histórico, rastreabilidade e revisão cadastral; identidade e unicidade dos produtos; unidade de medida e controle; associação de produtos a Grupo/Ramo.

Esta revisão permanece documento de trabalho subordinado à MAT-036 mestre v0.1. Não constitui matriz definitiva, não encerra PEN-010 ou PEN-011, não concede permissões técnicas e não autoriza implementação.

### Histórico complementar de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 1.2 | 2026-12-05 | Incorporação das nove deliberações aprovadas para M3 — Catálogo | Consolidação de trabalho; não aprovada como matriz definitiva |
| 1.3 | 2026-12-05 | Incorporação das deliberações 10 a 16 aprovadas para M3 — Catálogo | Consolidação de trabalho; não aprovada como matriz definitiva |
| 1.4 | 2026-12-05 | Referência à ESP-M3-ATR-001 v1.0 para atributos por família e identidade das variações; preserva pendências de permissões, alçadas, escopos e Grupo/Ramo | Consolidação de trabalho; não aprovada como matriz definitiva |


## Adendo v1.5 — Aquisição, recebimento e alçadas

Consolidação parcial de trabalho autorizada pelo proprietário. A lista abaixo reproduz a relação apresentada na conversa de continuidade; a redação original e a correspondência individual de permissões ainda requerem verificação documental. Não constitui nova concessão.

1. Consultar aquisição
2. Registrar aquisição
3. Complementar aquisição antes da confirmação dos dados afetados
4. Autorizar cancelamento de aquisição
5. Efetivar cancelamento de aquisição
6. Consultar recebimento
7. Registrar chegada física
8. Realizar conferência
9. Registrar divergência
10. Analisar divergência
11. Autorizar resolução de divergência
12. Realizar reconferência
13. Validar recebimento
14. Efetivar entrada no estoque
15. Autorizar cancelamento de recebimento
16. Efetivar cancelamento de recebimento
17. Registrar doação
18. Autorizar entrada por doação
19. Consultar documentos e evidências
20. Consultar histórico operacional

### Proteções

Não conceder permissões automaticamente; validar identidade, vínculo, Tenant, permissão e escopo; separar aquisição de pagamento, recebimento de validação, validação de resolução de exceções e entrada de acesso a custos; não presumir autoridade operacional do administrador; impedir contorno de segregação por acumulação de perfis; bloquear na ausência de alçada obrigatória; rastrear autorizações.

### Responsabilidades e permissões

Preservar os seis perfis ordinários e a distribuição da seção 6. Não atribuir novas permissões por inferência. PER-006, 007, 020, 023, 024, 025, 026 e 037 mantêm seus significados originais; a associação individual às operações permanece pendente.

### Alçadas e segregação


- 2.3: admitir combinação das modalidades simples, dupla, condicionada e excepcional, conforme operação.
- 2.5: impedir execução protegida quando faltar definição obrigatória de alçada.
- 2.6: manter operação pendente quando não for possível cumprir segregação obrigatória. Não há liberação automática por Administrador ou Root; exceções exigem fundamento institucional próprio.

## Regras preservadas
1. Alçada por operação, contexto, escopo, estado e limites aplicáveis.
2. Acumulação de perfis sem contornar segregação pela identidade real.
3. Modalidades conforme decisão 2.3.
4. Preservar proibição de aprovação do próprio pedido, aprovação independente de preço, identidades distintas na informação, análise e confirmação de pagamento, distinção entre solicitante e autorizador de pagamento posterior, dupla autorização para pagamento posterior e alteração de administrador do Tenant. Estorno distingue autorização, execução e registro; segregações adicionais permanecem pendentes.
5. Operações críticas respeitam alçadas específicas, sem presunção de autorização.
6. Insuficiência de pessoal não elimina segregação.
7. Validação no backend e rastreabilidade de identidade, contexto, autorização, estados e justificativas.


### Limites e histórico

v1.5 (2026-12-06): consolidação parcial, preserva v1.4 e PDF mestre. Auditoria integral dos mestres e especificações, recuperação da redação original, mapeamento individual PER, atualização do backlog e índice permanecem pendentes. PEN-010 permanece aberta; implementação não autorizada.


# Adendo v1.6 — Consolidação de trabalho (2026-12-06)
Versão vigente desta revisão de trabalho: 1.6. O texto anterior é preservado integralmente como histórico v1.5; cabeçalhos anteriores referem-se à versão histórica. Não constitui matriz definitiva homologada.

## Registro incorporado: AUD-01_RASTREABILIDADE_PERMISSOES_V1.0.md

# GESTOQUE — AUD-01 — Rastreabilidade de permissões
Versão 1.0 — 2026-12-06. Deliberações DEL-01 a DEL-05 aprovadas pelo proprietário. Diagnóstico de trabalho, não matriz definitiva.

## Deliberações
1. PER-006 permanece consulta de estoque; não presume acesso a aquisição, recebimento ou custos.
2. PER-007 permanece registro de entrada; não presume autoridade para aquisição, conferência, validação ou resolução de divergências.
3. Autorização e efetivação são distintas, respeitada a segregação aplicável.
4. PER-037 permanece consulta de auditoria, distinta do histórico operacional.
5. Lacunas serão avaliadas individualmente; não ampliar permissões nem criar códigos automaticamente.

## Rastreabilidade preliminar
D = correspondência direta; C = relação candidata, não concessão; L = ausência de correspondência específica identificada.

| Nº | Operação | PER candidato | Classe | Mapa v1.47 decisão |
|---|---|---|---|---|
| 1 | Consultar aquisição | PER-006 | C | 82–84 |
| 2 | Registrar aquisição | — | L | 83–84 |
| 3 | Complementar aquisição | — | L | 84 |
| 4 | Autorizar cancelamento de aquisição | — | L | 91 |
| 5 | Efetivar cancelamento de aquisição | — | L | 91 |
| 6 | Consultar recebimento | PER-006 | C | 85–86 |
| 7 | Registrar chegada física | PER-007 | C | 85–87 |
| 8 | Realizar conferência | PER-007 | C | 87 |
| 9 | Registrar divergência | — | L | 88–89 |
| 10 | Analisar divergência | — | L | 88–89 |
| 11 | Autorizar resolução de divergência | — | L | 88–89 |
| 12 | Realizar reconferência | PER-007 | C | 87–89 |
| 13 | Validar recebimento | PER-007 | C | 87 |
| 14 | Efetivar entrada no estoque | PER-007 | D | 87 |
| 15 | Autorizar cancelamento de recebimento | — | L | 91 (indireta) |
| 16 | Efetivar cancelamento de recebimento | — | L | 91 (indireta) |
| 17 | Registrar doação | PER-007 | C | 99 |
| 18 | Autorizar entrada por doação | — | L | 99–101 |
| 19 | Consultar documentos e evidências | PER-006 / PER-037 | C | 90 |
| 20 | Consultar histórico operacional | PER-006 / PER-037 | C | 90 |

Total: 1 D, 9 C, 10 L. As relações C não ampliam o significado dos códigos. PER-020, 023, 024, 025 e 026 não substituem as operações ordinárias.

## Confronto documental
DOC-015: origens e movimentos de estoque; DOC-021: aquisição distinta do saldo e preservação de custo; DOC-022: aquisição, chegada, conferência e entrada distintas; DOC-023: preservação do custo histórico; DOC-024 §§20–21: divergência e recebimento parcial, preservação da aquisição; DOC-025: divergência e ajuste de inventário não intercambiáveis; DOC-026: integração financeira independente. Mapa v1.47 decisões 82–91 e 99–101. MAT-036 v1.5 e registro de alçadas v1.0. Mestres consultados em RTF na auditoria anterior; nesta rodada presença confirmada. TXT usados apenas como apoio de leitura, não fontes oficiais; PDFs não verificados integralmente. DOC-022 revisão de trabalho v0.5 consultada. A classificação permanece preliminar até validação integral e individual das fontes oficiais.

## Limites
AUD-01 diagnóstico e deliberações registrados; resolução das lacunas permanece aberta. AUD-02 a AUD-05 e PEN-010 permanecem abertos. Sem criação de PER, alteração de mestres, código ou autorização de implementação.


## Registro incorporado: AUD-02_RESPONSABILIDADES_POR_OPERACAO_V1.0.md

# GESTOQUE — AUD-02 — Responsabilidades por operação
Versão 1.0 — 2026-12-06. Deliberações DEL-06 a DEL-10 aprovadas pelo proprietário. Compatibilidade conceitual, não concessão técnica.

## Deliberações
- DEL-06: EST candidato principal para registro, conferência, validação e efetivação.
- DEL-07: AG candidato para autorizações de cancelamento, resolução de divergências e entrada por doação.
- DEL-08: FIN atua nos efeitos econômicos e financeiros, sem autoridade operacional presumida.
- DEL-09: SOL, CS e AT não recebem autoridade automática sobre aquisição e recebimento.
- DEL-10: compatibilidade de perfil não autoriza identidade única em etapas incompatíveis.

## Matriz conceitual
| Nº | Operação | Principal candidato | Complementar |
|---|---|---|---|
| 1 | Consultar aquisição | EST | FIN, AG |
| 2 | Registrar aquisição | EST | AG |
| 3 | Complementar aquisição | EST | FIN, AG conforme dados |
| 4 | Autorizar cancelamento de aquisição | AG | FIN se efeitos financeiros |
| 5 | Efetivar cancelamento de aquisição | EST | FIN quanto aos efeitos financeiros |
| 6 | Consultar recebimento | EST | AG, FIN |
| 7 | Registrar chegada física | EST | — |
| 8 | Realizar conferência | EST | — |
| 9 | Registrar divergência | EST | — |
| 10 | Analisar divergência | EST | FIN, AG |
| 11 | Autorizar resolução de divergência | AG | FIN, EST conforme natureza |
| 12 | Realizar reconferência | EST | — |
| 13 | Validar recebimento | EST | — |
| 14 | Efetivar entrada no estoque | EST | — |
| 15 | Autorizar cancelamento de recebimento | AG | FIN quando aplicável |
| 16 | Efetivar cancelamento de recebimento | EST | FIN quanto aos efeitos financeiros |
| 17 | Registrar doação | EST | AG |
| 18 | Autorizar entrada por doação | AG | EST, FIN quando aplicável |
| 19 | Consultar documentos e evidências | EST | FIN, AG |
| 20 | Consultar histórico operacional | EST | FIN, AG |

EST: Responsável pelo Estoque; AG: Administração do Grupo; FIN: Responsável Financeiro; SOL: Solicitante; CS: Chefe de Seção; AT: Administrador do Tenant. Participação complementar não implica autorização conjunta obrigatória nem acesso integral. 16 operações EST, 4 AG.

Referências: AUD-01 v1.0, MAT-036 v1.5, DOC-022 v0.5, RNF-010, IMPL-043/044 e quatro mestres (RTF de apoio consultados na rodada anterior). PDFs oficiais não auditados integralmente. AUD-03 definirá alçadas e segregações específicas; lacunas PER continuam abertas. Não altera mestres, não concede permissões, não encerra PEN-010, não autoriza implementação.


## Registro incorporado: AUD-03_ALCADAS_SEGREGACAO_V1.0.md

# GESTOQUE — AUD-03 — Alçadas e segregação
Versão 1.0 — 2026-12-06. DEL-11 a DEL-17 aprovadas pelo proprietário.

- DEL-11: modalidades conforme matriz abaixo.
- DEL-12: identidades distintas na autorização e efetivação de cancelamentos.
- DEL-13: autorizador distinto de analista e executor da resolução de divergências.
- DEL-14: autorizador distinto de registrador e efetivador da doação.
- DEL-15: conferência e validação distintas; identidades distintas conforme risco e alçada.
- DEL-16: critérios objetivos de dupla autorização pendentes, sem limites arbitrários.
- DEL-17: bloquear operação protegida sem alçada definida ou segregação obrigatória cumprida.

S simples; C condicionada; D dupla; E excepcional. C/D indica possibilidade condicionada a critérios ainda pendentes. Segregação não equivale a dupla autorização. E não contorna controles ordinários.

| Nº | Operação | Modalidade | Condição |
|---|---|---|---|
| 1 | Consultar aquisição | S | Escopo e proteção de dados |
| 2 | Registrar aquisição | C | Origem e dados válidos |
| 3 | Complementar aquisição | C | Estado permite alteração |
| 4 | Autorizar cancelamento de aquisição | C | Análise dos efeitos |
| 5 | Efetivar cancelamento de aquisição | C | Autorização prévia |
| 6 | Consultar recebimento | S | Escopo autorizado |
| 7 | Registrar chegada física | S | Origem identificada |
| 8 | Realizar conferência | C | Evidência física |
| 9 | Registrar divergência | S | Evidência rastreável |
| 10 | Analisar divergência | C | Natureza e impactos |
| 11 | Autorizar resolução de divergência | C/D | Risco e efeitos |
| 12 | Realizar reconferência | C | Divergência identificada |
| 13 | Validar recebimento | C | Conferência concluída |
| 14 | Efetivar entrada no estoque | C | Validação prévia |
| 15 | Autorizar cancelamento de recebimento | C/D | Impacto patrimonial |
| 16 | Efetivar cancelamento de recebimento | C | Autorização prévia |
| 17 | Registrar doação | C | Origem e documentação |
| 18 | Autorizar entrada por doação | C/D | Alçada aplicável |
| 19 | Consultar documentos e evidências | S | Restrições informacionais |
| 20 | Consultar histórico operacional | S | Escopo e finalidade |

Referências: AUD-01 e AUD-02 v1.0, MAT-036 v1.5, registro de alçadas PEN-010 v1.0, DOC-022 v0.5, RNF-010, IMPL-043/044, matriz mestre de perfis. Não concede permissões, não define valores, não autoriza implementação. PEN-010 aberta.


## Registro incorporado: AUD-04

# GESTOQUE — AUD-04 — Rastreabilidade documental
Versão 1.0 — 2026-12-06. DEL-18 a DEL-22 aprovadas pelo proprietário.

- DEL-18: vincular operações, permissões, responsabilidades e autorizações às fontes institucionais.
- DEL-19: distinguir referências expressas, indiretas e insuficientes; não converter inferências em requisitos.
- DEL-20: controlar RAST-001 a RAST-008 individualmente.
- DEL-21: preservar PDFs mestres oficiais; registros de trabalho subordinados à governança.
- DEL-22: consolidar MAT-036 v1.6 preservando versões e pendências.

| Nº | Operação | DOC relacionado | Mapa v1.47 | Referência |
|---|---|---|---|---|
| 1 | Consultar aquisição | 021/022 | 82–84 | Fundamento funcional preliminar |
| 2 | Registrar aquisição | 021/022 | 83–84 | Fundamento funcional preliminar |
| 3 | Complementar aquisição | 021/022 | 84 | Indireta/insuficiente |
| 4 | Autorizar cancelamento de aquisição | 022/024 | 91 | Indireta/insuficiente |
| 5 | Efetivar cancelamento de aquisição | 022/024 | 91 | Fundamento funcional preliminar |
| 6 | Consultar recebimento | 022 | 85–86 | Fundamento funcional preliminar |
| 7 | Registrar chegada física | 022 | 85–87 | Fundamento funcional preliminar |
| 8 | Realizar conferência | 022 | 87 | Fundamento funcional preliminar |
| 9 | Registrar divergência | 022/024 | 88–89 | Fundamento funcional preliminar |
| 10 | Analisar divergência | 022/024 | 88–89 | Fundamento funcional preliminar |
| 11 | Autorizar resolução de divergência | 022/024 | 88–89 | Indireta/insuficiente |
| 12 | Realizar reconferência | 022/024 | 87–89 | Indireta/insuficiente |
| 13 | Validar recebimento | 022 | 87 | Fundamento funcional preliminar |
| 14 | Efetivar entrada no estoque | 015/022 | 87 | Fundamento funcional preliminar |
| 15 | Autorizar cancelamento de recebimento | 022/024 | 91 (indireta) | Indireta/insuficiente |
| 16 | Efetivar cancelamento de recebimento | 022/024 | 91 (indireta) | Indireta/insuficiente |
| 17 | Registrar doação | 015/022 | 99 | Fundamento funcional preliminar |
| 18 | Autorizar entrada por doação | 022 | 99–101 | Fundamento funcional preliminar |
| 19 | Consultar documentos e evidências | 021/022 | 90 | Indireta/insuficiente |
| 20 | Consultar histórico operacional | 015/022 | 90 | Indireta/insuficiente |

## Lacunas documentais abertas
- RAST-001: Complementar aquisição — alta.
- RAST-002: Autorizar cancelamento de aquisição — alta.
- RAST-003: Autorizar resolução de divergência — alta.
- RAST-004: Realizar reconferência — média.
- RAST-005: Autorizar cancelamento de recebimento — alta.
- RAST-006: Efetivar cancelamento de recebimento — alta.
- RAST-007: Consultar documentos e evidências — alta.
- RAST-008: Consultar histórico operacional — alta.

Referências: AUD-01 a AUD-03 v1.0, MAT-036 v1.5, Mapa v1.47, DOC-022 v0.5 e quatro mestres consultados em RTF na rodada anterior. Referências individuais ainda requerem validação integral nos PDFs oficiais. Lacunas documentais não se somam automaticamente às lacunas PER. Não autoriza implementação; PEN-010 aberta.


## Controle de pendências
PEN-010 aberta; PEN-002 e PEN-011 permanecem dependências abertas. PEN-009 resolvida conceitualmente conforme DEC-F1-004; implementação sujeita às demais condições. IMPL-044 depende de IMPL-043. Critérios objetivos de dupla autorização, alçadas, escopos, dez lacunas PER preliminares, nove relações condicionais e oito lacunas RAST permanecem sujeitos a validação. AUD-05: regularização documental aprovada; consultar registro AUD-05 v1.0 para evidências. Nenhuma implementação autorizada.


Nota editorial AUD-05: cabeçalho e situação PEN-009 corrigidos; v1.5 permanece preservada em arquivo próprio.
