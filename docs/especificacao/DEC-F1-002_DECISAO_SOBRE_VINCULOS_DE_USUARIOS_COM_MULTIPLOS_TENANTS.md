# DEC-F1-002 — DECISÃO SOBRE VÍNCULOS DE USUÁRIOS COM MÚLTIPLOS TENANTS

**Projeto:** GESTOQUE  
**Versão:** 1.0  
**Data:** 2026-12-04  
**Status:** Aprovada pelo proprietário e publicada  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Natureza:** Decisão institucional complementar à arquitetura de identidade e acesso  
**Autoridade:** Proprietário do GESTOQUE  
**Referências:** DOC-016, DOC-017, DOC-033, DOC-034, BACKLOG-F1-001 e DEC-F1-001.

## 1. Finalidade

Resolver a pendência registrada na seção 4.3 do DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso, relativa à possibilidade de um mesmo usuário possuir vínculos com mais de um Tenant.

## 2. Decisão

Fica aprovada a possibilidade de uma mesma identidade de usuário possuir vínculos autorizados com mais de um Tenant da plataforma GESTOQUE.

Essa possibilidade não representa acesso global ou automático aos Tenants. Cada vínculo deverá ser individualmente reconhecido e autorizado, respeitando as regras institucionais e os limites de acesso aplicáveis.

## 3. Princípios obrigatórios

1. **Identidade única preservada:** possuir vínculos com vários Tenants não deverá criar identidades independentes para a mesma pessoa por esse único motivo.
2. **Vínculos explícitos:** cada relação entre usuário e Tenant deverá ser individualmente identificável.
3. **Autorização independente:** o vínculo com um Tenant não concede automaticamente permissões ou escopos em outro.
4. **Contexto explícito:** a atuação operacional deverá ocorrer dentro de um Tenant determinado.
5. **Troca controlada:** a mudança de Tenant deverá ser explícita e respeitar a autorização correspondente.
6. **Isolamento:** a existência de múltiplos vínculos não poderá permitir mistura ou acesso indevido a dados entre Tenants.
7. **Rastreabilidade:** deverá ser possível identificar a identidade real do usuário e o Tenant efetivamente utilizado nas operações.
8. **Preservação de histórico:** alterações, concessões e encerramentos de vínculos deverão preservar a rastreabilidade correspondente.

## 4. Limites da decisão

Esta decisão não define:
- provedor ou método de autenticação;
- mecanismo técnico de sessão;
- modelo físico de dados ou estrutura de banco;
- mecanismo técnico de autorização;
- catálogo definitivo de perfis e permissões;
- processo definitivo de convite, concessão ou revogação de vínculos;
- mecanismo técnico de seleção ou troca de Tenant.

Esses elementos permanecem sujeitos às especificações e aprovações próprias.

A decisão preserva a distinção institucional entre identidade, perfil, permissão, vínculo, escopo e responsabilidade.

## 5. Relação com a documentação vigente

Esta decisão resolve exclusivamente a pendência conceitual da seção 4.3 do DOC-033. O texto e os arquivos originais do DOC-033 permanecem preservados; esta decisão é o complemento institucional vigente para a matéria específica de múltiplos vínculos.

Permanecem aplicáveis:
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades;
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade;
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso;
- DOC-034 — Arquitetura de Convites, Onboarding, Recuperação de Acesso e Gestão de Credenciais;
- BACKLOG-F1-001 — Backlog Controlado da F1;
- DEC-F1-001 — Diretriz de Backend e Banco Fictício com Supabase Futuro.

A decisão não altera os documentos mestres nem antecipa decisões técnicas ainda pendentes.

## 6. Efeitos sobre a implementação

O detalhamento da F1 deverá considerar a possibilidade de múltiplos vínculos por identidade, sem implementar concessão automática de acesso.

A implementação deverá aguardar a definição dos contratos de vínculo, autorização e contexto operacional aplicáveis.

A simulação em banco fictício não poderá ser apresentada como comprovação de autenticação, autorização ou isolamento G0 efetivo.

## 7. Aprovação e vigência

A decisão foi aprovada expressamente pelo proprietário em 2026-12-04 e publicada mediante autorização explícita em 2026-12-04.

Sua publicação não representa homologação técnica, conclusão da F1 ou autorização de publicação em Produção.

## 8. Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 1.0 | 2026-12-04 | Aprovação da possibilidade de vínculos autorizados de uma identidade com múltiplos Tenants, com contexto explícito, autorização independente e rastreabilidade | Aprovada e publicada |
