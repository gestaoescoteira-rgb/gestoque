# GESTOQUE — PROPOSTA DE HARMONIZAÇÃO DOS ESCOPOS ORGANIZACIONAIS E DE DADOS

**Identificador:** PROP-F1-002  
**Versão:** 1.0  
**Data:** 2026-12-04  
**Fase:** F1 — Fundação da Plataforma  
**Status:** APROVADA PELO PROPRIETÁRIO PARA PUBLICAÇÃO — ORIENTAÇÃO DE HARMONIZAÇÃO  
**Natureza:** Proposta complementar de interpretação e harmonização documental  
**Autoridade:** Proprietário do GESTOQUE

## 1. Objetivo

Esta proposta harmoniza a utilização das nomenclaturas E0–E4 e S0–S4 presentes nas especificações do GESTOQUE, evitando equivalências automáticas entre classificações que descrevem dimensões distintas de alcance.

O documento complementa a PROP-F1-001 e orienta a futura consolidação da MAT-036. Não substitui os documentos mestres nem altera diretamente o conteúdo histórico dos DOC-009, DOC-016 ou DOC-033.

## 2. Fontes documentais consideradas

- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo, especialmente a seção 31, que apresenta S0–S4 como escopos de dados conceituais sujeitos a validação.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades, especialmente a seção 4, que apresenta E0–E4 como escopos de acesso.
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso, especialmente as seções 19 a 21, que distinguem permissão e escopo e preservam E0–E4.
- DEC-F1-003 — Contrato Institucional de Vínculo e Contexto Tenant.
- PROP-F1-001 — Proposta de Matriz Operacional de Perfis, Permissões e Escopos, versão 0.2.
- Documentos mestres mantidos em `docs/mestre/`, cuja autoridade documental permanece preservada conforme o índice institucional.

## 3. Diagnóstico da divergência

As duas nomenclaturas apresentam pontos de contato, mas não descrevem a mesma dimensão:

1. E0–E4 classificam o alcance organizacional ou relacional no qual uma identidade pode atuar, como registros próprios, Associados vinculados, unidade organizacional, Tenant ou Plataforma.
2. S0–S4 classificam o alcance ou conjunto de dados que pode ser acessado em determinado contexto, incluindo categorias específicas de dados, como pedidos próprios, e o escopo operacional necessário à função.

A diferença é material. E1 refere-se a Associados com vínculo autorizado; S1 refere-se a pedidos próprios. E2 delimita Grupo/Seção; S2 descreve dados necessários à função operacional. Portanto, não há equivalência semântica automática entre esses níveis.

## 4. Orientação de harmonização

Fica estabelecida, como orientação para a consolidação documental subsequente, a preservação das duas dimensões:

- **E — Escopo organizacional/relacional:** delimita sobre quais pessoas, vínculos, unidades ou contextos organizacionais a atuação pode incidir.
- **S — Escopo de dados:** delimita quais registros, conjuntos de dados ou informações podem ser alcançados pela operação autorizada.

As dimensões devem ser avaliadas em conjunto quando aplicáveis, sem que uma substitua a outra.

A autorização de uma operação deverá considerar, conforme a natureza do caso:

- identidade autenticada;
- Tenant e contexto operacional efetivamente validados;
- vínculo aplicável;
- perfil ou função atribuída;
- permissão específica para a operação;
- escopo organizacional/relacional E aplicável;
- escopo de dados S aplicável;
- estado da entidade e regras de negócio;
- restrições informacionais, segregação de funções e autorizações adicionais;
- rastreabilidade da decisão e do resultado.

A presença de um escopo mais amplo em uma dimensão não concede automaticamente permissões adicionais nem amplia a outra dimensão.

## 5. Quadro comparativo — sem equivalência automática

| Código | Classificação | Definição documental | Leitura harmonizada |
|---|---|---|---|
| E0 | Organizacional/relacional | Próprio registro | Delimita relações e atuação sobre dados diretamente vinculados à própria identidade |
| E1 | Organizacional/relacional | Associados vinculados | Delimita Associados com vínculo ou responsabilidade autorizada |
| E2 | Organizacional/relacional | Grupo/Seção | Delimita unidade organizacional e Associados abrangidos |
| E3 | Organizacional/relacional | Tenant | Delimita o âmbito organizacional do Tenant, sujeito às permissões e restrições |
| E4 | Organizacional/relacional | Plataforma | Delimita governança global, sujeita a autorização e auditoria próprias |
| S0 | Dados | Próprio registro | Dados diretamente relacionados ao usuário |
| S1 | Dados | Próprios pedidos | Pedidos criados ou relacionados ao usuário conforme regra |
| S2 | Dados | Escopo operacional | Dados necessários à função operacional, segundo a operação |
| S3 | Dados | Tenant completo | Dados autorizados de toda a organização, sem afastar permissões e restrições |
| S4 | Dados | Plataforma global | Dados globais, restritos ao Root ou a funções expressamente autorizadas |

Este quadro organiza a interpretação dos conceitos existentes. Não estabelece pares equivalentes, não cria níveis novos e não atribui automaticamente códigos E ou S a perfis.

## 6. Exemplos de aplicação

- Uma pessoa pode ter E1 para atuar sobre determinados Associados e, para uma operação específica, alcançar apenas os pedidos desses Associados que estejam autorizados. E1, por si só, não concede acesso a todos os dados desses Associados.
- Uma função operacional pode exigir S2 para consultar dados necessários à execução de uma tarefa, mas isso não significa que seu alcance organizacional seja necessariamente E2. O alcance E depende dos vínculos e da unidade organizacional autorizada.
- E3 não concede, por si só, acesso irrestrito a todos os dados do Tenant. A permissão, o escopo de dados e as restrições continuam aplicáveis.
- E4 ou S4 não devem ser interpretados como autorização genérica. O acesso global permanece submetido à governança própria, às permissões expressas e à rastreabilidade.

## 7. Regras de interpretação

1. Não converter E0–E4 em S0–S4 por correspondência numérica.
2. Não eliminar uma das classificações apenas para uniformizar nomenclatura.
3. Não interpretar escopo como permissão.
4. Não interpretar vínculo com Associado como autorização irrestrita sobre todos os seus dados ou operações.
5. Não interpretar escopo Tenant como acesso automático a todos os módulos, operações ou informações.
6. Não interpretar escopo Plataforma como autorização irrestrita para alterar dados operacionais de Tenant.
7. Aplicar menor privilégio, validação no servidor e restrições por domínio e operação.
8. Quando uma operação não utilizar uma das dimensões, registrar essa condição na matriz como não aplicável, em vez de presumir equivalência.

## 8. Efeito sobre a MAT-036 e as pendências

A MAT-036 deverá preservar campos distintos para:

- escopo organizacional/relacional (E);
- escopo de dados (S);
- permissão específica;
- módulo e operação;
- restrições e condições adicionais.

A consolidação deverá verificar, operação por operação, quais dimensões são aplicáveis e quais limites incidem sobre os dados e entidades envolvidos.

Esta publicação não aprova a matriz definitiva, não atribui escopos finais aos perfis e não encerra as pendências:

- **PEN-009:** catálogo definitivo de perfis;
- **PEN-010:** matriz definitiva de permissões;
- **PEN-011:** atribuição definitiva de escopos aos perfis e operações.

As pendências permanecem abertas até a consolidação e aprovação formal da MAT-036 e dos artefatos relacionados.

## 9. Limites e efeitos institucionais

Esta proposta:

- harmoniza a interpretação das nomenclaturas E e S;
- preserva os conceitos e os documentos de origem;
- orienta a futura consolidação da MAT-036;
- não altera retroativamente os DOC-009, DOC-016 ou DOC-033;
- não define modelo físico, banco de dados, API ou mecanismo técnico de autorização;
- não autoriza implementação de autorização real ou simulada;
- não declara controles G0 satisfeitos;
- não substitui a validação e aprovação formal da matriz definitiva.

## 10. Aprovação e vigência

O proprietário revisou e aprovou esta proposta para publicação em 2026-12-04.

A partir de sua publicação, esta orientação deverá ser observada na consolidação da MAT-036 e em documentos subordinados que tratem das dimensões E e S, respeitada a autoridade dos documentos mestres e o escopo das especificações de origem.

A aprovação desta proposta não equivale à aprovação da MAT-036 definitiva.
