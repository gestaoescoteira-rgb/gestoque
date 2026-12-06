# GESTOQUE — DEC-F1-008: Deliberações do Domínio M2 — Associados

**Identificador:** DEC-F1-008  
**Versão:** 1.0  
**Data:** 2026-12-05  
**Status:** APROVADA PELO PROPRIETÁRIO  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Domínio:** M2 — Associados  
**Autoridade:** Proprietário do GESTOQUE

---

## 1. Objetivo e autoridade

Esta decisão registra as deliberações aprovadas pelo proprietário para a decomposição funcional do domínio M2 — Associados, seus atores e responsabilidades, representação, ciclo de vida cadastral, integridade e histórico.

A decisão complementa as especificações institucionais aplicáveis. Não altera os documentos mestres, não substitui DOC-001 a DOC-042 e não aprova a matriz definitiva de permissões da MAT-036.

## 2. Decomposição funcional aprovada

O domínio M2 compreende as seguintes operações:

1. **Consultar associados:** listar e consultar registros dentro do escopo autorizado.
2. **Cadastrar associado:** criar novo registro.
3. **Alterar associado:** modificar dados cadastrais, preservando histórico.
4. **Inativar associado:** alterar a situação cadastral, sem exclusão física automática.
5. **Consultar histórico:** consultar alterações cadastrais e histórico dos vínculos relacionados.
6. **Administrar vínculos de representação:** registrar, alterar e encerrar relações autorizadas entre identidades de usuários e Associados.

## 3. Atores e responsabilidades

As operações dependem de autorização expressa e escopo válido. A distribuição conceitual aprovada é:

- **Consultar associados:** identidades com autorização expressa, limitadas aos Associados abrangidos por seu escopo.
- **Cadastrar associado:** identidade expressamente autorizada pela administração do Tenant ou por autoridade operacional designada.
- **Alterar associado:** identidade expressamente autorizada, respeitando a natureza dos dados e preservando o histórico.
- **Inativar associado:** identidade com autorização específica; a inativação não apaga pedidos, pagamentos ou registros anteriores.
- **Consultar histórico:** identidade com autorização expressa para essa consulta, sem autorização automática para alterar dados.
- **Administrar vínculos de representação:** identidade expressamente autorizada para conceder, alterar ou encerrar vínculos, sem autoatribuição de representação.

A Administração do Tenant não recebe automaticamente todas essas operações. Responsável por Associado é uma condição decorrente de vínculo válido, não um perfil ordinário. A pessoa representada não concede, por esse simples fato, autoridade irrestrita ao representante. Concessões, alterações e revogações de vínculos devem identificar responsável, justificativa e período de validade, quando aplicável.

## 4. Critérios de representação

1. A representação decorre de vínculo formalmente registrado entre uma identidade e um Associado.
2. O vínculo identifica representante, Associado representado, tipo de representação, fundamento e situação.
3. A representação possui finalidade e alcance definidos, sem autorização genérica para todas as operações.
4. Quando houver prazo, são registradas as datas de início e término.
5. O vínculo pode ser encerrado ou revogado, com preservação do histórico.
6. O vínculo não concede automaticamente acesso financeiro, autorização para pagamentos ou poderes administrativos.
7. A validade do vínculo é verificada pelo servidor no momento da operação protegida.

## 5. Múltiplos representantes e substituição

1. Um Associado pode possuir mais de um representante simultaneamente, desde que cada vínculo seja registrado e validado individualmente.
2. Cada representante possui finalidade e alcance próprios, expressamente definidos.
3. Múltiplos representantes não possuem necessariamente poderes idênticos.
4. A substituição exige encerramento ou alteração formal do vínculo anterior e registro do novo vínculo.
5. Diante de conflito ou sobreposição que impeça identificar a legitimidade, o sistema não presume autoridade; a operação dependente do vínculo fica bloqueada até esclarecimento.
6. O histórico permite identificar quem representou o Associado em cada período.

## 6. Encerramento e revogação da representação

O vínculo pode terminar por vencimento do prazo, revogação, renúncia, substituição ou perda do fundamento da representação. O encerramento impede novas operações dependentes daquele vínculo, mas não invalida retroativamente operações legitimamente realizadas durante sua vigência.

A revogação registra responsável, data, justificativa e fundamento. A validade é verificada pelo servidor antes de cada operação protegida. O histórico do vínculo encerrado permanece íntegro e consultável somente por identidades expressamente autorizadas.

## 7. Comprovação e validação da representação

1. Todo vínculo possui fundamento identificável e evidência compatível com sua natureza.
2. A evidência é analisada por identidade expressamente autorizada.
3. O vínculo somente é considerado válido após validação e registro da decisão.
4. Enquanto pendente de validação, não fundamenta operações protegidas.
5. Alteração do fundamento ou perda de validade permite revisão, suspensão ou encerramento.
6. São registrados a evidência ou sua referência, o responsável pela validação, a data e o resultado, respeitada a proteção dos dados pessoais.
7. Esta decisão não estabelece lista universal de documentos comprobatórios. Os meios dependem da natureza da representação e de regras institucionais próprias.

## 8. Dados cadastrais e proteção do histórico

1. Alterações cadastrais preservam os valores anteriores e identificam autor, data e justificativa.
2. Dados essenciais à identificação do Associado não são apagados por simples alteração cadastral.
3. A inativação não exclui o Associado nem apaga vínculos ou registros históricos.
4. Correções preservam rastreabilidade e não modificam retroativamente operações já realizadas.
5. Consulta cadastral e consulta de histórico respeitam autorizações e escopos próprios.
6. Dados pessoais são acessíveis somente na medida necessária à finalidade autorizada.

## 9. Inativação e reativação

1. A inativação exige autorização expressa, justificativa e registro do responsável e da data.
2. Associado inativo não pode iniciar novas operações que dependam de situação cadastral ativa.
3. A inativação não cancela automaticamente pedidos, pagamentos, obrigações ou vínculos históricos.
4. Pendências operacionais ou financeiras devem ser verificadas antes da inativação; esta regra não determina, por si só, que toda pendência impeça a inativação.
5. A reativação exige autorização expressa e registro de responsável, data e justificativa.
6. A reativação não restaura automaticamente vínculos de representação encerrados nem concede permissões.
7. Todo o ciclo de ativação, inativação e reativação preserva o histórico.

## 10. Integridade e prevenção de duplicidades

1. O sistema verifica possíveis duplicidades antes do cadastro.
2. A identificação de possível duplicidade impede a criação automática de outro registro até análise.
3. A confirmação de duplicidade exige procedimento autorizado, justificativa e rastreabilidade.
4. Eventual consolidação não apaga o histórico de nenhum dos registros.
5. Vínculos, pedidos, pagamentos e demais registros relacionados mantêm sua origem identificável após eventual consolidação.
6. O sistema não funde registros automaticamente com base apenas em semelhança de nomes ou dados.

## 11. Limites e pendências preservadas

Esta decisão:

- não cria códigos PER nem atribui códigos existentes às seis operações;
- não concede permissões técnicas a qualquer perfil;
- não aprova a matriz definitiva da MAT-036 nem encerra a PEN-010;
- não define a atribuição final de cada operação aos seis perfis ordinários, alçadas, valores-limite ou dupla autorização;
- não encerra a PEN-011 nem define escopos definitivos E0–E4 ou S0–S4;
- não define lista universal de evidências, critérios documentais específicos ou procedimento jurídico de representação;
- não define modelo físico de dados, tecnologia, mecanismo de autenticação, sessão, armazenamento ou autorização;
- não autoriza implementação real ou simulada do M2.

Permanecem aplicáveis a distinção entre Associado e identidade de usuário, entre representação e vínculo Usuário–Tenant, e entre vínculo, responsabilidade, perfil, permissão e escopo. A autorização e a validade do contexto devem ser verificadas no servidor, conforme as decisões e especificações institucionais aplicáveis.

## 12. Referências documentais

- MAT-036 mestre v0.1 — Matriz de Perfis (PDF oficial; cópia RTF de trabalho preservada em `docs/mestre/`).
- DOC-001 — Descoberta e Requisitos.
- DOC-002 — Mapeamento AS-IS e TO-BE.
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DOC-016 — Arquitetura de Autorizações, Escopos e Responsabilidades.
- DOC-033 — Arquitetura de Gestão de Usuários, Perfis, Convites, Vínculos e Ciclo de Vida de Acesso.
- DEC-F1-002 — Vínculos de Usuários com Múltiplos Tenants.
- DEC-F1-003 — Contrato Institucional de Vínculo e Contexto Tenant.
- DEC-F1-004 — Aprovação do Catálogo Ordinário de Perfis.
- MAT-036 — Revisão de Trabalho v1.0, subordinada à matriz mestre.

## 13. Aprovação e efeito

O proprietário aprovou as deliberações funcionais descritas nesta decisão, incluindo o encerramento conceitual do M2. Esta publicação formaliza as decisões aprovadas e não representa homologação técnica, aprovação da matriz definitiva ou autorização de implementação.

**Conclusão:** M2 — Associados está deliberado conceitualmente e documentalmente registrado. PEN-010 e PEN-011 permanecem abertas.
