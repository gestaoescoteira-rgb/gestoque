# GESTOQUE — Caderno de Detalhamento F1.5

## M1 — Inventário de Operações de Identidade e Acesso

**Identificador:** CDF1-M1-001  
**Versão:** 0.1  
**Status:** APROVADO PARA PUBLICAÇÃO COMO INVENTÁRIO PRELIMINAR DE TRABALHO  
**Fase:** F1 — Fundação da Plataforma  
**Domínio:** M1 — Identidade e Acesso  
**Aprovação:** Proprietário do GESTOQUE — 2026-12-04

> **Limite da aprovação:** a aprovação autoriza a publicação deste inventário preliminar como referência de trabalho. Não aprova a matriz definitiva de perfis, permissões ou escopos; não encerra PEN-009, PEN-010, PEN-011, PEN-012 ou PEN-002; e não autoriza implementação de autorização real ou simulada.

### 1. Objetivo

Organizar as operações de identidade e acesso que deverão ser consideradas na futura matriz definitiva de permissões.

Este caderno não define quem poderá executar cada operação. Seu objetivo inicial é identificar o que precisa ser autorizado, quais controles são exigidos e quais decisões ainda estão pendentes.

### 2. Inventário preliminar de operações

| Código | Operação                                    | Objeto principal |
| ------ | ------------------------------------------- | ---------------- |
| M1-001 | Consultar identidade                        | Identidade       |
| M1-002 | Criar identidade                            | Identidade       |
| M1-003 | Alterar dados cadastrais da identidade      | Identidade       |
| M1-004 | Ativar identidade                           | Identidade       |
| M1-005 | Inativar ou suspender identidade            | Identidade       |
| M1-006 | Reativar identidade                         | Identidade       |
| M1-007 | Consultar vínculos com Tenants              | Vínculo          |
| M1-008 | Conceder vínculo a um Tenant                | Vínculo          |
| M1-009 | Alterar vínculo                             | Vínculo          |
| M1-010 | Suspender vínculo                           | Vínculo          |
| M1-011 | Revogar vínculo                             | Vínculo          |
| M1-012 | Consultar perfis e atribuições vigentes     | Atribuição       |
| M1-013 | Conceder perfil ou responsabilidade         | Atribuição       |
| M1-014 | Alterar perfil ou responsabilidade          | Atribuição       |
| M1-015 | Revogar perfil ou responsabilidade          | Atribuição       |
| M1-016 | Consultar escopos atribuídos                | Escopo           |
| M1-017 | Conceder escopo                             | Escopo           |
| M1-018 | Alterar escopo                              | Escopo           |
| M1-019 | Revogar escopo                              | Escopo           |
| M1-020 | Criar convite                               | Convite          |
| M1-021 | Consultar convite                           | Convite          |
| M1-022 | Reenviar convite                            | Convite          |
| M1-023 | Renovar convite                             | Convite          |
| M1-024 | Cancelar convite                            | Convite          |
| M1-025 | Aceitar convite                             | Convite          |
| M1-026 | Iniciar recuperação de acesso               | Credencial       |
| M1-027 | Concluir recuperação de acesso              | Credencial       |
| M1-028 | Alterar credenciais                         | Credencial       |
| M1-029 | Consultar histórico de acesso e atribuições | Histórico        |
| M1-030 | Consultar eventos de auditoria de acesso    | Auditoria        |

A relação é um inventário de trabalho. Não significa que todas as operações serão permissões independentes ou que todas serão executadas manualmente por usuários.

### 3. Regras e controles transversais

**3.1 Identidade**

- Identidade não equivale a Associado.
- Uma identidade pode possuir vínculos autorizados com vários Tenants.
- A identidade deve permanecer única, mesmo quando acumular responsabilidades.
- Inativação não deve apagar a autoria de operações anteriores.
- Operações pendentes de uma identidade inativada precisam de tratamento específico ainda não definido.

**3.2 Vínculos com Tenants**

- Cada vínculo deve ser explícito e individualmente autorizado.
- O vínculo deve possuir situação e vigência verificáveis.
- A seleção de um Tenant pelo usuário não constitui autorização.
- O servidor deve validar o vínculo antes de estabelecer o contexto operacional efetivo.
- A revogação de um vínculo deve impedir novas operações que dependam dele, preservando o histórico anterior.
- Não deve existir transferência automática de permissões entre Tenants.

**3.3 Perfis e responsabilidades**

- Perfil não equivale a permissão irrestrita.
- Atribuição de perfil não pode ser feita pela simples escolha do usuário na interface.
- Acumulação de perfis é permitida como princípio, desde que cada atribuição seja expressamente concedida e válida.
- Alterações devem preservar o histórico da função anterior.
- A composição definitiva dos perfis permanece condicionada à PEN-009.

**3.4 Escopos**

- A concessão e a alteração de escopo são eventos de autorização.
- A ampliação de escopo exige autorização aplicável e rastreabilidade.
- E0–E4 e S0–S4 permanecem dimensões distintas.
- A atribuição definitiva dos escopos depende das PEN-010 e PEN-011 e das deliberações complementares.

**3.5 Convites e credenciais**

- Convite não equivale a autorização efetiva.
- O aceite deve revalidar Tenant, perfil, permissões, escopo, situação da conta e validade.
- Recuperação de acesso não concede novas permissões.
- Alterações feitas durante a validade de um convite devem preservar o histórico.
- Não estão definidos ainda o prazo de validade, limites de reenvio e regras completas de renovação e cancelamento.

### 4. Operações de criticidade elevada

As seguintes operações exigem tratamento reforçado na futura matriz:

1. Conceder ou alterar atribuições administrativas.
2. Conceder acesso financeiro ou econômico.
3. Ampliar escopo organizacional ou de dados.
4. Alterar o administrador principal de um Tenant.
5. Conceder autorização para operações críticas.
6. Suspender ou revogar acesso administrativo.
7. Alterar permissões de acesso global.

A alteração ou criação do administrador principal de Tenant já possui exigência documental de dupla autorização. O mecanismo específico continua pendente.

Para as demais operações, não se deve presumir dupla autorização automática. A exigência precisa ser deliberada conforme criticidade e regra aplicável.

### 5. Controles que não são permissões comuns

Além das operações executadas por usuários, M1 depende de verificações obrigatórias do servidor:

- validar identidade autenticada;
- consultar vínculos válidos;
- verificar situação e vigência do vínculo;
- validar Tenant solicitado;
- estabelecer contexto operacional efetivo;
- verificar perfil e atribuições;
- validar permissões e escopos;
- negar operações quando houver ausência, conflito ou ambiguidade.

Esses controles não podem depender apenas da interface.

### 6. Itens que permanecem sem definição técnica

Este caderno não escolhe:

- provedor ou método de autenticação;
- modelo de sessão e persistência;
- mecanismo técnico de convite;
- política de credenciais e MFA;
- modelo físico de dados;
- tecnologia de autorização;
- catálogo definitivo de perfis;
- matriz definitiva de permissões;
- atribuição definitiva de escopos;
- mecanismo de dupla autorização além dos requisitos já documentados;
- mecanismo Root e Break-Glass.

### 7. Pendências relacionadas

| Pendência | Relação com M1                                                  |
| --------- | --------------------------------------------------------------- |
| PEN-009   | Catálogo definitivo de perfis                                   |
| PEN-010   | Matriz definitiva de permissões                                 |
| PEN-011   | Atribuição definitiva de escopos E0–E4                          |
| PEN-012   | Implementação técnica de identidade, vínculos e contexto Tenant |
| PEN-002   | Definição das operações que exigem dupla autorização            |

Nenhuma dessas pendências é encerrada por este inventário.

### 8. Critério para aprovação do detalhamento M1

Antes de transformar o inventário em matriz de autorização, será necessário deliberar:

1. Quais operações são administrativas e quais são automáticas do sistema.
2. Quais operações exigem justificativa.
3. Quais alterações exigem aprovação independente.
4. Quais operações ficam disponíveis ao Administrador do Tenant.
5. Quais operações pertencem exclusivamente à governança Root.
6. Como serão tratados usuários inativados com operações pendentes.
7. Quais eventos devem produzir auditoria obrigatória.

**Conclusão:** este caderno organiza o inventário de operações de M1 como referência preliminar de trabalho. Não concede permissões, não define mecanismos técnicos e não autoriza implementação.

---

## Histórico de versões

| Versão | Data | Descrição | Situação |
|---|---|---|---|
| 0.1 | 2026-12-04 | Publicação do inventário preliminar de operações de identidade e acesso, aprovado para uso como referência de trabalho | Aprovado para publicação |
