# MUD-2026-005 — REGISTRO DE MUDANÇA
## Preparação de identidade, vínculo e contexto Tenant no backend fictício

**Versão:** 1.0  
**Data:** 2026-12-04  
**Solicitante:** Proprietário do GESTOQUE  
**Responsável técnico:** Assistente técnico do projeto  
**Situação:** Código registrado no GitHub; revisão estática realizada; testes escritos, mas não executados; homologação formal pendente  
**Mudança anterior relacionada:** MUD-2026-004  
**Decisões relacionadas:** DEC-F1-001, DEC-F1-002 e DEC-F1-003  
**Requisitos e componentes relacionados:** F1.1, F1.4, IMPL-004, IMPL-005 e IMPL-008  
**Classificação:** Risco crítico, por envolver identidade e contexto multi-Tenant; a implementação permanece exclusivamente simulada e não comprova requisito G0.

## 1. Fontes documentais consultadas

Foram consultadas as pastas `docs/mestre/` e `docs/especificacao/` do repositório institucional, além dos registros de governança aplicáveis.

Fontes consideradas:
- Documento Mestre de Requisitos v1.0 — RN-001 (Multi-tenancy), RN-003 (Root), RN-004 (Contexto Tenant assumido pelo Root), zonas G0 e princípios de identidade e autorização.
- Roadmap Mestre v1.0 — F1.1 (Multi-tenancy), F1.4 (Usuários) e Gate F1.
- Matriz Operacional de Implementação v1.0 — IMPL-004 (Tenant), IMPL-005 (Isolamento Tenant), IMPL-008 (Usuários), além das entidades User e User-Tenant.
- Matriz de Perfis v0.1 — princípios de separação entre identidade, perfil, permissão, escopo e contexto; matriz definitiva permanece pendente.
- DOC-005 — Modelo de Dados Conceitual e Entidades v0.3.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades.
- DOC-017 — Arquitetura de Segurança, Auditoria e Rastreabilidade.
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso.
- DOC-034 — Arquitetura de Convites, Onboarding, Recuperação de Acesso e Gestão de Credenciais.
- DEC-F1-001 — backend e banco fictício, com Supabase futuro sujeito a especificação e autorização próprias.
- DEC-F1-002 — vínculos explícitos de uma identidade com múltiplos Tenants.
- DEC-F1-003 — contrato institucional de vínculo e contexto Tenant.
- BACKLOG-F1-001 v1.3, REG-F0-001 v1.5, MUD-2026-004, VER-2026-004 e AGENTS.md do repositório de desenvolvimento.

Os PDFs dos quatro documentos mestres permanecem as fontes oficiais. Os arquivos RTF correspondentes foram utilizados como apoio de leitura dos trechos pertinentes; não se atribui autoridade independente a essas cópias.

## 2. Necessidade e escopo

Preparar, no backend fictício, estruturas explícitas para identidade, vínculo User-Tenant e resolução simulada de contexto, conforme o contrato institucional aprovado.

A mudança não implementa o ciclo completo de usuários da F1.4 e não encerra F1.1. Seu escopo limita-se a preparar e exercitar, com fixtures fictícias, a sequência de identificação de uma identidade de demonstração, localização de seu vínculo e resolução de um contexto Tenant simulado.

## 3. Alterações implementadas

No repositório `gestaoescoteira-rgb/gestoquer-stock-starter`, branch `main`:

- criado `src/domain/access/access.ts`, com tipos separados para identidade, vínculo e contexto Tenant simulado;
- criado `src/domain/access/demo-access.ts`, com uma identidade fictícia e dois vínculos explícitos com os dois Tenants fictícios existentes;
- ampliado `src/server/data/development-database.ts` para armazenar, em memória, Tenants, identidades e vínculos fictícios;
- criado `src/server/services/access-context-service.ts`, que resolve o Tenant solicitado no servidor a partir da identidade de demonstração mantida no próprio servidor e de um vínculo válido;
- criado `src/server/services/access-context-service.test.ts`, com cenários de múltiplos vínculos, identidade inativa, vínculo inativo, vínculo pertencente a outra identidade, vigência futura/expirada, data inválida, ausência de vínculo e ambiguidade.

A resolução exige que o Tenant exista, que a identidade fictícia esteja ativa e que exista exatamente um vínculo ativo e vigente entre essa identidade e o Tenant solicitado. Ausência, invalidade ou ambiguidade resulta em negação.

O contexto retornado é explicitamente marcado como `kind: "simulated"`, preserva os identificadores fictícios da identidade, do vínculo e do Tenant, e registra o instante da resolução. Não é utilizado como sessão nem como autorização.

## 4. Limites e decisões preservados

Esta mudança não implementa nem define:
- autenticação real, credenciais, senha ou MFA;
- sessão, token, cookie ou mecanismo de persistência de contexto;
- fluxo técnico de convite, concessão, suspensão, revogação ou histórico de vínculos;
- catálogo definitivo de perfis, permissões ou escopos;
- autorização efetiva de operações;
- Root, contexto Root/Tenant ou Break-Glass;
- auditoria operacional, retenção ou proteção de eventos;
- modelo físico, ORM, schema ou banco real;
- conexão ao Supabase.

A identidade e os vínculos utilizados são fixtures fictícias controladas pelo backend. Nenhuma identidade é recebida do cliente como prova de autenticação. O serviço não está conectado a operações de negócio nem é exposto como mecanismo de acesso da aplicação.

A validação em memória não comprova isolamento G0, autenticação, autorização ou segurança de produção. A seleção demonstrativa existente na interface continua sendo apenas uma solicitação de Tenant e não foi convertida em contexto operacional real.

## 5. Commits

Repositório: `gestaoescoteira-rgb/gestoquer-stock-starter`  
Branch: `main`

Commits da mudança:
- `ac06d56c1412d93d603ceb04ee70599d6ddc8248` — tipos de identidade, vínculo e contexto simulado;
- `c9e6c561179dc28caf78940d89a15c842d48641c` — fixtures fictícias;
- `7d9b7d4bd6fb8e2d614931b97d34c203bc0aab91` — serviço de resolução;
- `18f4b0d067340323029881b6fd282c5346e1b04a` — testes iniciais;
- `9c6c3de24939421c2a0b06025a32354b03bca63e` — ampliação do banco fictício;
- `a98a9543f5b758a6c193f1c39b048c3732dc3c47` — ampliação dos cenários de negação;
- `9a230d6d49d000a53ee7c7063a13f7350ef47bfb` — explicitação da tipagem dos vínculos fictícios;
- `6127a0f864d5f76e44dbbe4906c8b9648da50371` — teste adicional para rejeitar vínculo pertencente a outra identidade.

HEAD consultado no GitHub após o teste adicional: `6127a0f864d5f76e44dbbe4906c8b9648da50371`.

## 6. Verificação técnica

Foi realizada revisão estática dos arquivos criados e alterados e conferência de coerência com as decisões e especificações aplicáveis.

- Testes: foram escritos; não foram executados.
- Lint: não executado.
- Build: não executado.
- Formatação automatizada: não executada.
- Lovable: nenhuma tarefa de execução ou alteração foi solicitada.
- Sincronização GitHub/Lovable: não verificada nesta mudança.

Não se atribui aprovação técnica de execução aos testes escritos nem se presume que o código compile ou esteja sincronizado.

## 7. Homologação e Produção

- Homologação formal pelo proprietário: pendente.
- Publicação em Produção: não realizada e não autorizada por esta mudança.
- Supabase ou outro banco real: não conectado.
- Dados reais: não utilizar nas estruturas fictícias.

## 8. Resultado e continuidade

Foi preparada uma primeira estrutura simulada de identidade, vínculo explícito e resolução de contexto Tenant no backend fictício, mantendo as dimensões conceituais separadas e negando contextos sem vínculo válido ou ambíguos.

A entrega não conclui F1.1 ou F1.4, não satisfaz nem comprova G0, não implementa autenticação ou autorização real, não homologa a F1 e não autoriza passagem para F2 ou publicação em Produção.
