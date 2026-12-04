# DEC-F1-003 — CONTRATO INSTITUCIONAL DE VÍNCULO E CONTEXTO TENANT

**Projeto:** GESTOQUE  
**Versão:** 1.0  
**Data:** 2026-12-04  
**Status:** Aprovada pelo proprietário e publicada  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Decisão institucional complementar às arquiteturas de identidade, autorização, escopo e segurança  
**Autoridade:** Proprietário do GESTOQUE  
**Referências:** DOC-005 v0.3, DOC-016, DOC-017, DOC-033, DOC-034, DEC-F1-001, DEC-F1-002 e BACKLOG-F1-001.

## 1. Finalidade

Estabelecer o contrato institucional que deverá ser observado antes e durante qualquer operação em nome de um Tenant. A decisão complementa a possibilidade de múltiplos vínculos aprovada pela DEC-F1-002 e explicita a separação entre identidade, vínculo, contexto operacional e autorização.

## 2. Decisão

Toda operação operacional que envolva dados ou recursos de um Tenant deverá ocorrer somente após a determinação e validação, no processamento do servidor, do contexto Tenant aplicável e da autorização correspondente.

A seleção de um Tenant na interface constitui apenas uma solicitação de contexto. Não comprova identidade, vínculo, autorização ou permissão e não poderá, isoladamente, liberar qualquer operação.

## 3. Elementos conceituais distintos

O contrato preserva as seguintes distinções:

1. **Identidade:** representa quem foi autenticado. A identidade, por si só, não concede acesso a Tenant.
2. **Vínculo:** representa a relação explícita entre uma identidade e um Tenant, incluindo sua situação e validade, além dos atributos conceituais previstos no DOC-033.
3. **Tenant selecionado:** representa a escolha solicitada pelo usuário para determinar o contexto pretendido. A escolha não equivale a autorização.
4. **Contexto operacional:** identifica o Tenant efetivamente utilizado após validação no servidor, fundamentado em vínculo válido e associado à identidade que atua.
5. **Autorização:** determina se a identidade pode executar a operação pretendida, naquele Tenant e no escopo aplicável, conforme permissões, responsabilidades, estado e regras pertinentes.
6. **Auditoria:** preserva elementos suficientes para identificar a identidade real, o Tenant efetivo, a ação e o resultado, de acordo com os requisitos aplicáveis.

Esses elementos não deverão ser fundidos em uma única informação ou inferidos uns dos outros.

## 4. Fluxo institucional obrigatório

Antes de uma operação operacional, o sistema deverá observar esta sequência lógica:

1. identificar a identidade autenticada;
2. localizar os vínculos pertinentes à identidade;
3. verificar a situação e a validade do vínculo com o Tenant solicitado;
4. validar no servidor que o Tenant solicitado corresponde a vínculo válido daquela identidade;
5. estabelecer o contexto operacional efetivo;
6. avaliar a autorização da operação e o escopo aplicável;
7. executar somente se todas as verificações necessárias forem satisfeitas;
8. preservar a rastreabilidade da operação e do contexto efetivamente utilizado.

A validação deverá ocorrer no processamento efetivo da operação, não apenas na navegação ou na interface. A cada operação protegida, o servidor deverá assegurar que o contexto e a autorização utilizados são aplicáveis àquela operação.

## 5. Regras de negação e falha fechada

A operação deverá ser negada quando ocorrer qualquer uma das situações abaixo, conforme aplicável:

- identidade não autenticada ou não identificada;
- ausência de contexto Tenant quando a operação exigir esse contexto;
- Tenant ausente, inválido ou ambíguo;
- vínculo inexistente, inválido, inativo ou fora de sua vigência;
- Tenant solicitado sem vínculo válido correspondente à identidade;
- autorização insuficiente para a operação;
- escopo incompatível com o recurso ou dado solicitado;
- impossibilidade de confirmar as condições necessárias à autorização.

A ausência de informação ou falha de validação não poderá ser interpretada como autorização implícita. A seleção ou o envio de um identificador de Tenant pelo cliente não poderá contornar essas regras.

## 6. Múltiplos vínculos e troca de Tenant

Em conformidade com a DEC-F1-002:

- uma identidade poderá possuir vínculos com mais de um Tenant;
- cada vínculo será individual e deverá ser validado separadamente;
- a troca de Tenant deverá ser explícita e submetida novamente às validações aplicáveis;
- a troca não altera a identidade autenticada;
- a troca não transporta permissões ou escopos de um Tenant para outro;
- dados e operações de Tenants distintos não poderão ser misturados;
- deverá ser possível identificar o Tenant efetivamente utilizado em cada operação relevante.

A existência de múltiplos vínculos não constitui acesso global ou autorização automática.

## 7. Distinção do acesso Root

Este contrato não transforma Root em usuário operacional comum com vínculos ordinários em todos os Tenants.

O acesso Root a um contexto Tenant permanece submetido às regras próprias de governança e deverá preservar a identidade real do Root, identificar o Tenant acessado e manter a rastreabilidade da atuação. Os mecanismos excepcionais, inclusive Break-Glass, permanecem sujeitos às respectivas especificações e decisões próprias.

## 8. Relação com o vínculo conceitual do DOC-033

O vínculo deverá continuar representando, conceitualmente, os elementos previstos no DOC-033, incluindo usuário, Tenant, situação, início e término de vigência quando aplicáveis, função ou contexto, escopo, permissões, responsável pela concessão e histórico de alterações.

Esta decisão não define o modelo físico ou a forma técnica de armazenar ou validar esses elementos.

## 9. Limites e decisões não abrangidas

Esta decisão não define nem aprova:

- provedor ou método de autenticação;
- política de credenciais, senha ou MFA;
- mecanismo, formato, duração ou armazenamento de sessão;
- modelo físico de identidade, vínculo ou contexto;
- banco de dados, ORM, schema, API ou tecnologia de persistência;
- mecanismo técnico definitivo de autorização;
- catálogo definitivo de perfis, permissões ou escopos;
- processo definitivo de convite, concessão, suspensão ou revogação de vínculos;
- mecanismo técnico de seleção ou troca de Tenant;
- mecanismo técnico de auditoria, retenção ou proteção de eventos;
- acesso Root excepcional ou procedimento Break-Glass.

Esses pontos permanecem sujeitos às especificações, pendências e aprovações próprias. A decisão não autoriza conexão ao Supabase, que permanece destino futuro conforme DEC-F1-001.

## 10. Efeitos sobre a implementação

O contrato deverá orientar o detalhamento e a implementação da F1. A implementação inicial com banco fictício poderá preparar estruturas e fluxos simulados, desde que identifique expressamente seus limites.

A seleção demonstrativa atualmente existente não constitui contexto operacional validado, não representa identidade autenticada, vínculo real ou autorização e não comprova isolamento G0. Nenhuma simulação poderá ser apresentada como evidência de segurança ou autorização efetiva em produção.

A aplicação deverá manter a validação de contexto e autorização no servidor. A filtragem visual ou a seleção de Tenant na interface não substitui controles do processamento efetivo.

## 11. Relação com documentos vigentes

Esta decisão complementa, sem substituir ou alterar os documentos originais:

- DOC-005 v0.3 — Modelo de Dados Conceitual e Entidades;
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades;
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade;
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso;
- DOC-034 — Arquitetura de Convites, Onboarding, Recuperação de Acesso e Gestão de Credenciais;
- DEC-F1-001 — Diretriz de Backend e Banco Fictício com Supabase Futuro;
- DEC-F1-002 — Decisão sobre Vínculos de Usuários com Múltiplos Tenants;
- BACKLOG-F1-001 — Backlog Controlado da F1.

Em caso de matéria especificamente tratada por esta decisão, ela constitui complemento institucional vigente, preservada a autoridade dos documentos mestres e o escopo das demais especificações.

## 12. Aprovação e vigência

A decisão foi aprovada expressamente pelo proprietário em 2026-12-04 e publicada mediante autorização explícita na mesma data.

Sua publicação formaliza o contrato institucional, mas não representa implementação técnica, homologação, conclusão da F1, aprovação de mecanismos ainda pendentes ou autorização de publicação em Produção.

## 13. Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 1.0 | 2026-12-04 | Formalização do contrato institucional de identidade, vínculo, contexto Tenant, autorização, negação e rastreabilidade | Aprovada e publicada |
