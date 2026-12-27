# DEC-F0-003 — AUTORIZAÇÃO EXCEPCIONAL DE ABERTURA DA F1

**Projeto:** GESTOQUE  
**Versão:** 1.1<br>
**Data de abertura:** 2026-12-03 · **Complemento G0:** 2026-12-27<br>
**Status:** Aprovada pelo proprietário e publicada  
**Natureza:** Decisão institucional excepcional e específica para a nova implementação  
**Autoridade:** Proprietário do GESTOQUE  
**Referências:** Documento Mestre de Requisitos v1.0; Roadmap Mestre v1.0; Matriz Operacional de Implementação v1.0; REG-F0-001; F0-CTL-008 v1.1; BACKLOG-F1-001 v1.0.

---

## 1. Finalidade

Registrar a decisão expressa do proprietário de iniciar a construção do GESTOQUE do zero e autorizar a abertura da Fase F1 — Fundação da Plataforma, mediante regularização documental do Gate F0, sem exigir avaliação retrospectiva de evidências operacionais de uma implementação anterior.

Esta decisão é específica para a nova implementação e deve ser lida em conjunto com os documentos mestres, as especificações e os instrumentos de governança vigentes.

## 2. Manifestação e decisão do proprietário

Em 2026-12-03, o proprietário confirmou expressamente a seguinte autorização:

> A ordem para iniciar a implementação também autoriza formalmente a abertura da F1, com a regularização documental do Gate F0, sem exigir a avaliação de evidências de uma implementação anterior.

Com fundamento nessa manifestação, fica decidido:

1. Autorizar formalmente o início da F1 — Fundação da Plataforma.
2. Reconhecer que a nova implementação será construída do zero, tendo o GitHub como repositório de referência do código-fonte e o Lovable como ambiente conectado de desenvolvimento, visualização e testes.
3. Dispensar, exclusivamente para esta abertura da F1, a avaliação retrospectiva de evidências operacionais referentes à implementação anterior.
4. Registrar a dispensa como exceção institucional expressa, sem declarar que controles não executados foram concluídos ou que evidências inexistentes foram produzidas.

## 3. Efeito sobre o Gate F0

O Gate F0 fica **excepcionalmente dispensado como condição prévia para o início da nova F1**, por decisão expressa do proprietário.

Esta dispensa não equivale a:
- declaração de que todos os controles F0 foram operacionalizados;
- aprovação fictícia de evidências não examinadas;
- encerramento operacional integral dos controles F0-CTL-004 a F0-CTL-008;
- revogação dos procedimentos de governança;
- autorização para ignorar requisitos G0, segurança, auditoria, controle de mudanças ou rastreabilidade.

As pendências operacionais de F0 que permanecem aplicáveis deverão ser acompanhadas e tratadas prospectivamente durante a nova construção, conforme sua natureza e sem bloquear a abertura ora autorizada. Nenhuma pendência poderá ser considerada resolvida por inferência.

## 4. Limites da autorização

A autorização abrange exclusivamente a F1 e suas entregas previstas:

- F1.1 — Multi-tenancy;
- F1.2 — Root;
- F1.3 — Break-Glass;
- F1.4 — Usuários;
- F1.5 — Perfis e permissões;
- F1.6 — Auditoria;
- F1.7 — Segurança de acesso.

A autorização não libera implementação de fases posteriores nem resolve pendências técnicas ou de negócio ainda abertas.

Em particular:
- o mecanismo Break-Glass não poderá ser inventado antes da formalização de sua regra;
- a matriz definitiva de perfis, permissões e atribuições de escopo não poderá ser presumida a partir da matriz conceitual;
- a relação entre proprietário e Root observa o §4.1. Fluxos que excedam essa definição dependem de decisão institucional própria;
- autenticação, credenciais e mecanismos de acesso deverão respeitar as especificações aplicáveis e as pendências registradas.

É permitido preparar estruturas técnicas que não antecipem decisões pendentes, desde que sua finalidade, limites e caráter provisório sejam explícitos e que não concedam acesso ou autoridade real por padrão.

### 4.1. Definição G0 de Root na F1 — 27/12/2026

O proprietário aprovou a seguinte definição para IMPL-006 e IMPL-007.

1. A autoridade Root deriva exclusivamente de ato institucional único vigente, verificável e revogável, vinculado ao UUID autenticado. Conservar a evidência de origem e de revogação.
2. A condição de proprietário não confere automaticamente autoridade Root. A identidade Root também não comprova a condição de proprietário.
3. No contexto global, admite-se a verificação da própria autoridade.
4. O ingresso em contexto de Tenant exige autorização expressa para aquele Tenant e auditoria que preserve a identidade real, o contexto, a ação, o resultado e a referência da autorização aplicável.
5. A verificação e o ingresso não conferem vínculo, perfil, permissão ou poder operacional implícito.

Esta definição não designa pessoa, não provisiona autoridade, não concede acesso e não aprova o Gate F1. Permanecem preservadas a PEN-003 e a decisão de ativação do Break-Glass na F10.

## 5. Regras obrigatórias para a nova implementação

A nova construção deverá observar:

1. Os quatro documentos mestres oficiais e as especificações institucionais aplicáveis.
2. A classificação e proteção dos elementos G0–G4, especialmente identidade Root, multi-tenancy, isolamento, autorização, auditoria e governança.
3. O princípio de que a segurança não depende exclusivamente da interface visual.
4. A preservação da identidade real do Root e do contexto de Tenant, conforme as decisões já documentadas.
5. O controle de mudanças e o registro dos commits no GitHub.
6. Testes e evidências rastreáveis para as entregas.
7. Dados simulados/fictícios no início, sem conexão com banco de dados real.
8. Homologação formal exclusivamente pelo proprietário no ambiente de Desenvolvimento do Lovable.
9. Publicação em Produção exclusivamente por comando manual do proprietário no Lovable.

A sincronização do GitHub com o Lovable, a execução de testes e a disponibilização de preview não constituem publicação em Produção.

## 6. Gate da F1 e fases posteriores

A presente decisão autoriza o início da F1, mas não antecipa sua conclusão.

A F1 deverá cumprir seus critérios de aceite, testes, evidências, tratamento de pendências e homologação formal pelo proprietário antes de qualquer passagem para F2.

Os gates das fases posteriores permanecem vigentes. Esta decisão não cria autorização automática para F2 ou para qualquer outra fase.

## 7. Relação com os documentos mestres e prevalência

Esta decisão constitui uma exceção institucional específica à condição de passagem do Gate F0 estabelecida no Roadmap Mestre v1.0 e operacionalizada pelo F0-CTL-008.

A exceção:
- não altera os requisitos funcionais ou arquiteturais dos documentos mestres;
- não altera a sequência nem o escopo das fases;
- não modifica as classificações G0–G4;
- não revoga os controles de governança;
- prevalece somente quanto à exigência de avaliação retrospectiva do Gate F0 como condição para iniciar esta nova implementação.

O Roadmap Mestre e os demais documentos mestres permanecem preservados em suas versões oficiais. Este ato deve ser mantido como decisão complementar e rastreável.

## 8. Histórico e aprovação

| Versão | Data | Descrição | Status |
|---|---|---|---|
| 1.0 | 2026-12-03 | Registro da autorização excepcional de abertura da F1 para a nova implementação do zero, com dispensa de avaliação retrospectiva de evidências anteriores | Aprovada e publicada |
| 1.1 | 2026-12-27 | Complemento G0 do §4.1, aprovado pelo proprietário na Etapa 1 do encerramento operacional controlado do Gate F1 | Aprovada |

**Aprovação da abertura:** manifestação expressa do proprietário em 2026-12-03.<br>
**Estado resultante:** F1 autorizada para início; Gate F0 dispensado excepcionalmente como condição prévia, sem declaração de encerramento operacional integral.  
