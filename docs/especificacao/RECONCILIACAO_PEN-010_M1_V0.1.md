# GESTOQUE — RECONCILIAÇÃO DA PEN-010: DOMÍNIO M1

**Identificador:** RECONCILIACAO-PEN-010-M1  
**Versão:** 0.1  
**Data:** 2026-12-05  
**Status:** Consolidação de trabalho — reconciliação funcional realizada; matriz definitiva não aprovada  
**Escopo:** 30 operações do CDF1-M1-001, conferidas com o detalhamento CDF1-M1-002, MAT-036 Revisão de Trabalho v0.5, DOC-009, DEC-F1-003 e DEC-F1-004.

## 1. Resultado

As 30 operações do inventário M1 foram enquadradas em sete grupos funcionais. Não há operação do inventário sem enquadramento funcional. Isso **não** significa que as 30 operações estejam autorizadas, atribuídas aos perfis ou prontas para implementação.

As três deliberações aprovadas pelo proprietário em 2026-12-05 foram incorporadas:
- gestão de perfis/responsabilidades é distinta de PER-030;
- gestão de escopos é distinta de PER-031;
- convites e credenciais são fluxos específicos, com controles próprios.

Não foram criados códigos PER nem atribuídas permissões aos perfis por inferência.

## 2. Reconciliação das 30 operações

| Operações | Cobertura funcional | Relação com PER-001 a PER-040 | Situação da cobertura |
|---|---|---|---|
| M1-001 a M1-006 | Consultar, criar, alterar, ativar, suspender/inativar e reativar identidade | PER-030 — Administrar usuários | Parcial: PER-030 é o enquadramento administrativo existente; seus limites operacionais e atribuição por perfil ainda precisam ser explicitados |
| M1-007 a M1-011 | Consultar, conceder, alterar, suspender e revogar vínculo com Tenant | PER-031 — Administrar vínculos | Parcial: PER-031 enquadra a administração dos vínculos; não concede perfis, escopos ou acesso entre Tenants |
| M1-012 a M1-015 | Consultar, conceder, alterar e revogar perfis/responsabilidades | Autorização funcional distinta, aprovada nesta reconciliação; sem código PER específico identificado na matriz atual | Enquadramento decidido; código/estrutura de catálogo e atribuição por perfil ainda não definidos |
| M1-016 a M1-019 | Consultar, conceder, alterar e revogar escopos | Autorização funcional distinta, aprovada nesta reconciliação; sem código PER específico identificado na matriz atual | Enquadramento decidido; código/estrutura de catálogo e atribuição por perfil ainda não definidos; conteúdo dos escopos depende da PEN-011 |
| M1-020 a M1-025 | Criar, consultar, reenviar, renovar, cancelar e aceitar convite | Fluxo específico de convite, com controles próprios; não abrangido automaticamente por PER-030 ou PER-031 | Enquadramento decidido; atores autorizados, condições operacionais e políticas ainda não definidos |
| M1-026 a M1-028 | Iniciar/concluir recuperação de acesso e alterar credenciais | Fluxo específico de credenciais, com controles próprios; não abrangido automaticamente por permissões administrativas genéricas | Enquadramento decidido; mecanismos e políticas técnicas permanecem fora desta matriz e sujeitos às especificações próprias |
| M1-029 a M1-030 | Consultar histórico de acesso/atribuições e eventos de auditoria de acesso | PER-037 — Consultar auditoria | Parcial: enquadramento existente; delimitação de finalidade, escopo, visibilidade e atribuição por perfil ainda necessária |

## 3. Deliberações registradas

### 3.1 Perfis e responsabilidades
Conceder, alterar e revogar perfis/responsabilidades constitui autorização funcional distinta de PER-030 — Administrar usuários. Administrar cadastro de identidade não concede automaticamente autoridade para alterar atribuições.

### 3.2 Escopos
Conceder, alterar e revogar escopos constitui autorização funcional distinta de PER-031 — Administrar vínculos. Administrar vínculo com Tenant não concede automaticamente autoridade para definir ou ampliar o alcance de dados.

### 3.3 Convites e credenciais
Convites e recuperação/alteração de credenciais constituem fluxos específicos com controles próprios. Aceitar convite não equivale a autorização efetiva; recuperar ou alterar credencial não concede vínculo, perfil, permissão ou escopo.

## 4. Pendências remanescentes — não encerrar PEN-010

A reconciliação funcional não resolve os seguintes pontos:

1. **Atribuição por perfil:** definir expressamente quais dos seis perfis ordinários poderão executar cada operação humana, incluindo limites e condições. Nenhuma atribuição foi presumida.
2. **Autoridade para administrar atribuições:** definir os perfis/autoridades que poderão conceder, alterar, consultar e revogar perfis e responsabilidades, respeitando catálogo aprovado e segregações.
3. **Autoridade para administrar escopos:** definir quem poderá consultar, conceder, alterar e revogar escopos, sem antecipar a definição substantiva da PEN-011.
4. **Convites:** definir atores e condições de criação, consulta, reenvio, renovação, cancelamento e aceite, preservando os controles do DOC-034. O aceite e etapas automáticas não devem ser confundidos com permissão administrativa.
5. **Credenciais:** manter os atos do titular e as verificações automáticas separados das ações administrativas; políticas e mecanismos técnicos não são definidos por esta reconciliação.
6. **Auditoria:** delimitar quem poderá consultar histórico e eventos, com finalidade, Tenant e escopo aplicáveis.
7. **Condições e segregações:** identificar as operações que exigem justificativa, aprovação independente, alçada ou dupla autorização, sem estender automaticamente PEN-002 a todas as operações. A exigência já documentada para criação/alteração do administrador principal do Tenant deve ser preservada.

## 5. Separação das pendências relacionadas

- **PEN-010:** permanece aberta até que a matriz de permissões e as atribuições/condições por operação estejam expressamente definidas e aprovadas.
- **PEN-011:** permanece responsável pela definição substantiva dos escopos E0–E4 e suas atribuições; não é encerrada por esta reconciliação.
- **PEN-002:** permanece responsável pelas decisões de dupla autorização para ações críticas; esta reconciliação não cria nem amplia tais exigências.
- **PEN-012 / DOC-033 / DOC-034:** mecanismos técnicos de identidade, vínculo, convite, recuperação, sessão e credenciais permanecem sujeitos às especificações próprias.

## 6. Conclusão e gate

**Cobertura do inventário:** 30/30 operações enquadradas funcionalmente.  
**Atribuição definitiva aos perfis:** não concluída.  
**Matriz definitiva PEN-010:** não aprovada; permanece aberta.  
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
| 0.1 | 2026-12-05 | Primeira reconciliação funcional das 30 operações M1 e registro das três deliberações aprovadas pelo proprietário; PEN-010 permanece aberta. |
