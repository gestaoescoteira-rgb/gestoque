# DEC-F1-001 — DIRETRIZ DE DESENVOLVIMENTO COM BACKEND E BANCO DE DADOS FICTÍCIOS

**Versão:** 1.0  
**Data:** 2026-12-04  
**Status:** Aprovada pelo proprietário e publicada  
**Autoridade:** Proprietário do GESTOQUE  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Decisão de estratégia de implementação, subordinada aos documentos mestres  
**Referências:** Documento Mestre de Requisitos v1.0; Roadmap Mestre de Desenvolvimento v1.0; Matriz Operacional de Implementação v1.0; DOC-005; DOC-017; Fechamento da Revisão Arquitetural DOC-001 a DOC-042; DEC-F0-003; M-GOV-001 e Adendo 1.1; BACKLOG-F1-001.

## 1. Finalidade

Registrar a decisão do proprietário de desenvolver a plataforma GESTOQUE desde sua fundação com frontend e backend funcionais, utilizando inicialmente uma camada de dados fictícia/simulada, sem conexão a banco de dados real.

A decisão também registra a intenção aprovada de utilizar o Supabase como tecnologia de banco de dados real em etapa futura, mediante planejamento, especificação e controle de mudança próprios.

## 2. Decisão aprovada

O proprietário aprovou expressamente a seguinte abordagem:

1. O desenvolvimento da F1 e das etapas subsequentes autorizadas poderá construir e exercitar as funcionalidades sobre dados fictícios.
2. A aplicação deverá evoluir além de protótipos exclusivamente visuais: as operações deverão ser preparadas para utilizar serviços de backend, regras de negócio, validações e uma camada de armazenamento simulada.
3. O armazenamento fictício deverá permitir operações controladas de leitura e alteração de registros, respeitando os contratos e as regras de domínio implementadas.
4. A camada de dados deverá permanecer separada das regras de negócio e da interface, de modo que a implementação fictícia possa ser substituída futuramente por um adaptador de persistência real.
5. O banco de dados real previsto para a etapa futura será o **Supabase**.
6. Até que a integração real seja objeto de especificação e autorização próprias, não deverá haver conexão com projeto, instância ou credenciais Supabase, nem com qualquer outro banco de dados real.
7. A implementação deverá utilizar exclusivamente dados fictícios nos ambientes iniciais de Desenvolvimento e Homologação.

## 3. Diretriz arquitetural para a simulação

A arquitetura de desenvolvimento deverá buscar a seguinte separação lógica:

**Frontend → serviços/backend da aplicação → adaptador de dados fictícios.**

O backend deverá concentrar as operações e regras que não podem depender exclusivamente da interface visual. A camada fictícia deverá simular o comportamento necessário para desenvolver e testar os fluxos, sem ser apresentada como infraestrutura de produção.

A implementação poderá adotar armazenamento em memória e dados iniciais controlados (seed/fixtures), conforme detalhamento técnico posterior. A decisão sobre eventual persistência dos dados simulados entre reinicializações, mecanismo de reset, formato de fixtures e ciclo de vida dos dados deverá ser explicitada no desenho técnico da entrega correspondente, sem pressupor persistência durável.

## 4. Preparação para integração futura com Supabase

A futura integração com Supabase deverá substituir a implementação de armazenamento fictício por uma implementação real, preservando, sempre que tecnicamente possível:

- contratos de acesso a dados;
- serviços e regras de negócio;
- validações de domínio;
- comportamento funcional do frontend;
- identificadores e relacionamentos conceituais aprovados;
- rastreabilidade de operações e contexto de Tenant.

A substituição não é garantia de migração automática ou de ausência de ajustes. Antes da integração deverão ser detalhados e aprovados, entre outros aspectos aplicáveis, o modelo físico, políticas de acesso, autenticação, autorização, isolamento multi-tenant, auditoria, migração, backup, recuperação, configuração de ambientes e gestão de segredos.

A escolha do Supabase como destino futuro não aprova antecipadamente um schema físico, políticas específicas, estratégia de autenticação, estrutura de API, ORM, configuração de segurança ou qualquer implementação técnica ainda não especificada.

## 5. Limites e salvaguardas

1. Dados fictícios não deverão ser confundidos com dados reais de associados, usuários, grupos ou operações.
2. A simulação de Tenant, permissões, auditoria ou controles de acesso não constitui, por si só, comprovação de segurança, isolamento ou integridade de produção.
3. Os requisitos G0 permanecem protegidos e deverão ser implementados e verificados efetivamente na arquitetura de execução e de dados apropriada antes de qualquer declaração de conformidade.
4. A segurança não poderá depender exclusivamente da interface visual, conforme DOC-017 e os critérios do IMPL-005 e IMPL-076.
5. Nenhuma pendência documental ou arquitetural é considerada resolvida por esta decisão.
6. A decisão não altera o escopo normativo das entregas F1.1 a F1.7, não declara a F1 concluída e não autoriza passagem para F2.
7. A homologação formal permanece sob responsabilidade exclusiva do proprietário no ambiente de Desenvolvimento do Lovable.
8. A publicação em Produção permanece sujeita a comando manual explícito do proprietário no Lovable.

## 6. Compatibilidade com a documentação vigente

Esta decisão detalha a estratégia de implementação já prevista na DEC-F0-003 e no Adendo 1.1 da M-GOV-001, que estabelecem o uso inicial de dados simulados/fictícios sem conexão a banco real.

O DOC-005 permanece válido como modelo conceitual: não define banco de dados específico, tecnologia, estrutura física, API, ORM ou mecanismo de persistência. Esta decisão não altera esse documento nem antecipa tais definições.

O DOC-017 permanece aplicável integralmente, especialmente quanto à segurança transversal, autorização, escopo, contexto de Tenant, auditoria e proteção dos dados.

Em caso de conflito, prevalecem os documentos mestres e a hierarquia de autoridade documental institucional. Esta decisão não os modifica.

## 7. Aprovação

**Decisão do proprietário:** Aprovada expressamente em 2026-12-04, por manifestação nesta interação, incluindo a adoção inicial de banco fictício e a utilização futura do Supabase como banco real.

**Efeito:** Diretriz institucional vigente para orientar o detalhamento técnico e a implementação controlada da F1, respeitados os limites e aprovações previstos neste documento.

A aprovação desta diretriz não representa homologação de código, aprovação de arquitetura física do banco, conexão ao Supabase ou autorização de publicação em Produção.

## 8. Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 1.0 | 2026-12-04 | Registro da diretriz aprovada para frontend, backend e armazenamento fictício na etapa inicial, com Supabase como destino futuro sujeito a especificação própria | Aprovada e publicada |
