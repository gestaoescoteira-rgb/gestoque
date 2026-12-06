# GESTOQUE — DEC-F1-005: Deliberações do Domínio M4 — Preços

**Identificador:** DEC-F1-005  
**Versão:** 1.0  
**Data:** 2026-12-05  
**Fase relacionada:** F1 — Fundação da Plataforma  
**Domínio:** M4 — Preços  
**Autoridade:** Proprietário do GESTOQUE  
**Status:** Aprovada

## 1. Finalidade

Registrar as deliberações do proprietário sobre o ciclo funcional de alteração, aprovação, programação, vigência, consulta histórica e correção de preços. Esta decisão complementa DOC-009, DOC-010, DOC-020, DOC-011 e a MAT-036, sem substituir ou alterar documentos mestres.

## 2. Operações funcionais

O ciclo de preços distingue quatro operações:

1. **Alterar preço:** cadastrar ou modificar uma condição de preço por meio de proposta.
2. **Aprovar preço:** autorizar a aplicação da alteração, por identidade distinta daquela que criou a proposta.
3. **Programar preço:** definir a entrada em vigor em data futura, sujeita às regras de aprovação.
4. **Consultar histórico de preços:** consultar alterações, períodos de vigência e condições anteriores, dentro do escopo comercial autorizado.

Esta decisão não cria códigos PER nem conclui a matriz definitiva de permissões.

## 3. Atores e limites de autoridade

- Alterar preço: atribuição expressa à Administração do Grupo e ao Administrador do Tenant, cada qual limitada ao respectivo âmbito institucional.
- Aprovar preço: exige autorização específica e não é atribuída automaticamente a quem altera.
- Programar preço: depende de autorização específica; não há atribuição automática a perfil nesta decisão.
- Consultar histórico: depende de concessão expressa e escopo comercial autorizado; não implica acesso a custos, margens ou resultados.
- Root atua conforme sua governança própria, com rastreabilidade.

Alçadas, valores-limite e hipóteses de dupla autorização permanecem sujeitos às decisões e pendências próprias, inclusive PEN-002. Esta distribuição não constitui concessão técnica de permissões.

## 4. Proposta, aprovação e entrada em vigor

Toda alteração de preço deverá gerar uma proposta, sem modificar imediatamente o preço vigente. A proposta deverá ser aprovada por identidade distinta daquela que a criou. Após aprovação, a condição poderá entrar em vigor imediatamente ou na data futura programada.

A rejeição ou o cancelamento da proposta não altera o preço vigente. As etapas deverão preservar justificativa, autor, aprovador, datas e histórico.

## 5. Vigência e conflitos

Cada condição de preço deverá possuir início de vigência e, quando aplicável, fim de vigência. Condições simultâneas somente serão permitidas quando seus contextos de aplicação forem distinguíveis. Não poderá ser ativada condição conflitante que torne indeterminado qual preço deve ser aplicado.

O preço efetivamente aplicado em cada pedido deverá permanecer preservado, independentemente de alterações posteriores nas condições comerciais.

## 6. Correção de condições aprovadas ou vigentes

- Antes do início da vigência, uma condição aprovada poderá ser cancelada ou substituída por nova proposta, sujeita novamente à aprovação por identidade distinta.
- Após o início da vigência, a condição original não poderá ser sobrescrita ou apagada. Qualquer correção deverá gerar novo registro, com justificativa, autoria, aprovação e data própria de vigência.
- Correções não poderão alterar retroativamente preços aplicados a pedidos ou vendas.
- O histórico deverá permitir identificar a condição original e a sequência completa de alterações posteriores.

## 7. Limites e pendências preservadas

Esta decisão:

- não cria códigos PER nem aprova a matriz definitiva da PEN-010;
- não define alçadas, limites monetários ou todos os casos de dupla autorização;
- não define política de descontos, promoções, múltiplas tabelas ou catálogo definitivo de origens de preço;
- não escolhe mecanismos técnicos, modelo físico de dados ou tecnologia;
- não autoriza implementação isolada do M4 nem altera os gates da F1;
- não altera DOC-009, DOC-010, DOC-020, DOC-011 ou a MAT-036 mestre v0.1.

A implementação permanece condicionada à consolidação da matriz definitiva de permissões, aos escopos e às demais dependências institucionais aplicáveis.

## 8. Registro de aprovação

As cinco deliberações que compõem esta decisão foram aprovadas expressamente pelo proprietário durante a revisão do domínio M4 — Preços, em 2026-12-05.

**Conclusão:** ficam aprovadas as regras funcionais registradas nesta decisão, dentro dos limites e pendências expressamente preservados.
