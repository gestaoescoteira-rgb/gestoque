# GESTOQUE — RECONCILIAÇÃO DA PEN-010: DOMÍNIO M1

**Identificador:** RECONCILIACAO-PEN-010-M1  
**Versão:** 0.2  
**Data:** 2026-12-05  
**Status:** Consolidação de trabalho — atribuição dos atores M1 deliberada; matriz definitiva não aprovada  
**Escopo:** 30 operações do CDF1-M1-001, conferidas com o detalhamento CDF1-M1-002, MAT-036 Revisão de Trabalho v0.6, DOC-009, DEC-F1-003 e DEC-F1-004.

## 1. Resultado

As 30 operações do inventário M1 foram enquadradas em sete grupos funcionais. Não há operação do inventário sem enquadramento funcional. Isso **não** significa que as 30 operações estejam autorizadas, atribuídas aos perfis ou prontas para implementação.

As dez deliberações aprovadas pelo proprietário em 2026-12-05 foram incorporadas. Além das três separações funcionais anteriores, foram definidos os atores e limites de atuação para as 30 operações M1, nos termos da seção 3.

Não foram criados códigos PER nem atribuídas permissões aos perfis por inferência.

## 2. Reconciliação das 30 operações

| Operações | Cobertura funcional | Relação com PER-001 a PER-040 | Situação da cobertura |
|---|---|---|---|
| M1-001 a M1-006 | Consultar, criar, alterar, ativar, suspender/inativar e reativar identidade | PER-030 — Administrar usuários | Ator deliberado: Administrador do Tenant, restrito ao próprio Tenant; salvaguardas e dupla autorização para criação/alteração do administrador principal na seção 3 |
| M1-007 a M1-011 | Consultar, conceder, alterar, suspender e revogar vínculo com Tenant | PER-031 — Administrar vínculos | Ator deliberado: Administrador do Tenant, somente no próprio Tenant; inclusão/alteração do administrador principal exige dupla autorização |
| M1-012 a M1-015 | Consultar, conceder, alterar e revogar perfis/responsabilidades | Autorização funcional distinta de PER-030; sem código PER específico identificado | Ator deliberado: Administrador do Tenant no próprio Tenant, com vedação à autoelevação; dupla autorização para conceder/alterar perfil de Administrador do Tenant |
| M1-016 a M1-019 | Consultar, conceder, alterar e revogar escopos | Autorização funcional distinta de PER-031; sem código PER específico identificado | Ator deliberado: Administrador do Tenant no próprio Tenant; conteúdo dos escopos continua dependente da PEN-011 |
| M1-020 a M1-025 | Criar, consultar, reenviar, renovar, cancelar e aceitar convite | Fluxo específico de convite; não abrangido automaticamente por PER-030 ou PER-031 | Administrador do Tenant administra convites no próprio Tenant; convidado aceita/recusa o convite destinado a si, após revalidações aplicáveis |
| M1-026 a M1-028 | Iniciar/concluir recuperação de acesso e alterar credenciais | Fluxo específico de credenciais; não abrangido automaticamente por permissões administrativas genéricas | Titular inicia/conclui a recuperação e altera as próprias credenciais; Administrador do Tenant pode consultar estado operacional, sem visualizar/definir credenciais ou concluir recuperação pelo titular |
| M1-029 a M1-030 | Consultar histórico de acesso/atribuições e eventos de auditoria de acesso | PER-037 — Consultar auditoria | Administrador do Tenant consulta somente eventos do próprio Tenant, com finalidade/necessidade/escopo; não altera/exclui registros nem contorna restrições |

## 3. Deliberações registradas

As dez deliberações abaixo foram aprovadas expressamente pelo proprietário em 2026-12-05. Elas definem atores e salvaguardas para as operações M1, sem transformar perfil em permissão automática.

### 3.1 Identidades — M1-001 a M1-006
O Administrador do Tenant consulta, cria, altera, ativa, suspende/inativa e reativa identidades exclusivamente no próprio Tenant. Não pode alterar a própria autoridade para obter privilégios adicionais nem criar/elevar privilégios sem autorização correspondente. A criação ou alteração da identidade do Administrador principal exige dupla autorização. Histórico e auditoria devem ser preservados; a gestão de identidade não concede automaticamente perfis, permissões ou escopos.

### 3.2 Vínculos Tenant — M1-007 a M1-011
O Administrador do Tenant consulta, concede, altera, suspende e revoga vínculos exclusivamente no próprio Tenant. Não administra vínculos de outro Tenant. A concessão ou alteração de vínculo não concede perfil, permissão ou escopo automaticamente. Inclusão ou alteração do Administrador principal exige dupla autorização. Histórico e auditoria devem ser preservados. Root atua conforme sua governança própria.

### 3.3 Perfis e responsabilidades — M1-012 a M1-015
A gestão de perfis/responsabilidades é distinta de PER-030. O Administrador do Tenant consulta, concede, altera e revoga perfis ordinários somente no próprio Tenant. São vedadas autoelevação e alteração da própria autoridade. Concessões devem ser expressas e registradas, respeitando escopos e segregação de funções. Conceder ou alterar o perfil de Administrador do Tenant exige dupla autorização. A responsabilidade por Associado depende de vínculo válido e de suas regras próprias; não é perfil. A atribuição de perfil não concede, isoladamente, permissões para executar operações. Root atua conforme governança própria.

### 3.4 Escopos — M1-016 a M1-019
A gestão de escopos é distinta de PER-031. O Administrador do Tenant consulta, concede, altera e revoga escopos somente no próprio Tenant. Não pode ampliar a própria autoridade por essas operações. Toda concessão, alteração ou revogação deve ser expressa e registrada, respeitando a segregação de funções. Escopo não concede perfil ou permissão operacional automaticamente. Root atua conforme governança própria. Esta deliberação não define o conteúdo dos escopos nem equipara E0–E4 a S0–S4; PEN-011 permanece aberta.

### 3.5 Convites — M1-020 a M1-025
O Administrador do Tenant cria, consulta, reenvia, renova e cancela convites destinados a vínculos no próprio Tenant. O convidado aceita ou recusa o convite destinado a si, após as verificações aplicáveis, incluindo revalidação de Tenant, perfil, permissões, escopo, situação da conta e validade. Convite não concede automaticamente perfil, permissão ou escopo além do expressamente autorizado. Histórico e auditoria devem ser preservados. Root atua conforme governança própria.

### 3.6 Recuperação de acesso e credenciais — M1-026 a M1-028
O titular inicia e conclui a recuperação do próprio acesso e altera suas próprias credenciais, após as verificações aplicáveis. O Administrador do Tenant pode consultar o estado operacional da solicitação quando necessário, mas não visualizar credenciais, definir novas credenciais nem concluir a recuperação em nome do titular. Root atua conforme governança própria, sem acesso irrestrito a credenciais. Eventos relevantes devem ser registrados. Os mecanismos técnicos permanecem sujeitos às especificações próprias.

### 3.7 Histórico e auditoria — M1-029 e M1-030
O Administrador do Tenant consulta histórico e eventos de auditoria somente do próprio Tenant, respeitando finalidade, necessidade e escopo autorizado. Não pode alterar ou excluir registros de auditoria, consultar eventos de outros Tenants ou usar a consulta para contornar restrições de acesso. Root consulta conforme governança própria, com rastreabilidade. Os demais perfis não recebem acesso automático à auditoria; eventual acesso depende de autorização expressa.

### 3.8 Salvaguardas transversais
As deliberações não criam códigos PER, não concedem permissões por inferência e não definem mecanismos técnicos. A dupla autorização fica limitada aos casos expressamente indicados e às demais regras que venham a ser aprovadas no âmbito da PEN-002; não se presume sua aplicação geral.

## 4. Pendências remanescentes — PEN-010 permanece aberta

As dez deliberações definem os atores e limites das 30 operações M1. Permanecem pendentes, sem prejuízo dessas decisões:

1. **Matriz definitiva de permissões:** consolidar a compatibilidade entre os seis perfis ordinários e as operações de todos os domínios da MAT-036, sem inferir permissões a partir das atribuições administrativas M1.
2. **Condições por operação:** completar justificativas, pré-condições, restrições, estados, alçadas e aprovações independentes ainda não deliberados.
3. **Segregação de funções:** identificar incompatibilidades por operação e risco, preservando as exigências expressamente aprovadas e sem ampliar automaticamente a dupla autorização.
4. **Catálogo de autorização:** avaliar a estrutura/codificação necessária para as autorizações funcionais distintas de PER-030 e PER-031, sem criar códigos nesta reconciliação.
5. **Políticas e mecanismos técnicos:** convites, credenciais, recuperação, autenticação, sessão, trilha de auditoria e controles técnicos continuam sujeitos às especificações próprias.

A atribuição dos atores M1 não equivale à concessão técnica de permissões nem autoriza implementação de autorização real ou simulada.

## 5. Separação das pendências relacionadas

- **PEN-010:** permanece aberta até que a matriz de permissões e as atribuições/condições por operação estejam expressamente definidas e aprovadas.
- **PEN-011:** permanece responsável pela definição substantiva dos escopos E0–E4 e suas atribuições; não é encerrada por esta reconciliação.
- **PEN-002:** permanece responsável pelas decisões de dupla autorização para ações críticas; esta reconciliação não cria nem amplia tais exigências.
- **PEN-012 / DOC-033 / DOC-034:** mecanismos técnicos de identidade, vínculo, convite, recuperação, sessão e credenciais permanecem sujeitos às especificações próprias.

## 6. Conclusão e gate

**Cobertura do inventário:** 30/30 operações enquadradas funcionalmente.  
**Atribuição de atores às 30 operações M1:** deliberada e registrada; não equivale à matriz definitiva de permissões.  
**Matriz definitiva PEN-010:** não aprovada; permanece aberta para consolidação das permissões, condições, alçadas e segregações remanescentes.  
**Avanço para M2:** não autorizado por este documento. O trabalho deverá permanecer no M1 até a resolução das pendências da seção 4 e a aprovação da matriz aplicável.

Esta consolidação não altera a MAT-036 mestre v0.1, não cria códigos PER, não concede permissões e não autoriza implementação de autorização real ou simulada.

## 7. Fontes consultadas

- CDF1-M1-001 — Inventário de Operações de Identidade e Acesso.
- CDF1-M1-002 — Detalhamento Operacional das Operações de Identidade e Acesso.
- MAT-036 — Revisão de Trabalho v0.5.
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DEC-F1-003 — Contrato Institucional de Vínculo e Contexto Tenant.
- DEC-F1-004 — Aprovação do Catálogo Ordinário de Perfis.
- Backlog Controlado F1 — PEN-002, PEN-010, PEN-011 e PEN-012.

## 8. Histórico

| Versão | Data | Descrição |
|---|---|---|
| 0.1 | 2026-12-05 | Primeira reconciliação funcional das 30 operações M1 e registro das três deliberações iniciais; PEN-010 permanece aberta. |
| 0.2 | 2026-12-05 | Registro das dez deliberações aprovadas pelo proprietário: atribuição de atores e salvaguardas para as 30 operações M1; PEN-010 permanece aberta para consolidação da matriz definitiva e condições remanescentes. |
