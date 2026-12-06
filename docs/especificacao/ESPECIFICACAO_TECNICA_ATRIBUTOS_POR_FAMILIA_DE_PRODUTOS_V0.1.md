# ESPECIFICAÇÃO TÉCNICA — ATRIBUTOS POR FAMÍLIA DE PRODUTOS

**Identificador:** ESP-M3-ATR-001  
**Versão:** 0.1  
**Data:** 2026-12-05  
**Status:** Aprovada para especificação e harmonização documental  
**Domínio:** M3 — Catálogo  
**Natureza:** Especificação técnica inicial; não constitui autorização de implementação.

## 1. Objetivo

Estabelecer uma estrutura inicial para organizar os atributos do cadastro de produtos por família, aproveitando os dados existentes e respeitando as decisões institucionais já aprovadas.

Esta especificação não substitui as regras de identidade, variações, unidades, estoque, categorias ou autorização.

## 2. Estrutura conceitual

- **Família:** classificação geral da natureza do produto, correspondente ao campo Tipo do cadastro atual.
- **Produto:** item cadastrado com identidade própria dentro do Tenant.
- **Atributo:** característica estruturada do produto ou de sua variação.
- **Variação:** entidade vinculada ao produto, com identidade própria quando representar uma configuração comercializável distinta.
- **Categoria:** classificação destinada à organização, pesquisa, navegação e gestão do catálogo.
- **Grupo/Ramo:** classificação organizacional do Tenant, independente da família e da categoria.

A família não determina, por si só, que o produto tenha variações ou controle de estoque independente.

## 3. Famílias identificadas no cadastro atual

| Família normalizada | Evidência encontrada no cadastro |
|---|---|
| Arganel | Arganel de lenço, com referências a Ramo e material |
| Camiseta | Modelos e tamanhos distintos |
| Caneca | Caneca |
| Cordão | Cordões de diferentes cores e finalidades |
| Distintivo | Idiomas, matilha, recrutador, numeral, promessa e outros |
| Especialidade | Especialidades classificadas em níveis 1, 2 e 3 |
| Insígnia | Insígnias de modalidades, atividades e Ramos |
| Lenço | Kits de lenço grande e pequeno |
| Livro | Guia do Povo Livre |
| Mosquetão | Mosquetão NTK |

As grafias divergentes de “Especialidade” e as classificações específicas de distintivos foram normalizadas nesta especificação para facilitar a análise. A normalização não altera registros existentes.

## 4. Atributos candidatos por família

Os atributos abaixo são candidatos extraídos do cadastro ou sugeridos para avaliação técnica. Nenhum deles fica automaticamente definido como obrigatório.

| Família | Atributos candidatos |
|---|---|
| Arganel | Material, Ramo, modelo |
| Camiseta | Modelo, tamanho, cor, linha ou público |
| Caneca | Modelo, capacidade, material |
| Cordão | Cor, composição, finalidade |
| Distintivo | Finalidade, tema, nome, Ramo, etapa ou nível, numeral |
| Especialidade | Nome da especialidade, nível |
| Insígnia | Nome, modalidade, Ramo |
| Lenço | Modelo, tamanho, Ramo |
| Livro | Título, autor, edição, ano, ISBN |
| Mosquetão | Modelo, fabricante, especificação técnica |

Atributos como capacidade de caneca, ISBN e especificações técnicas de mosquetão são sugestões para avaliação, não informações confirmadas no cadastro apresentado.

## 5. Classificação dos atributos

Cada atributo deverá ser classificado em uma destas categorias:

1. **Identificador de variação:** participa da composição que distingue uma variação de outra.
2. **Descritivo:** caracteriza o produto sem criar uma variação ou saldo independente.
3. **Classificador:** auxilia organização e pesquisa, sem alterar a identidade do produto.
4. **Operacional:** utilizado por regras de estoque ou operação quando expressamente aplicável.

Um atributo não poderá assumir finalidades incompatíveis no mesmo contexto.

A combinação de atributos identificadores deverá distinguir univocamente as variações do produto, conforme as deliberações M3 já aprovadas.

## 6. Regras de configuração

6.1. Cada atributo deverá possuir identificador, nome, finalidade, tipo, formato, domínio e classificação de uso.

6.2. Os atributos poderão ter valores controlados ou texto livre, conforme sua finalidade.

6.3. A obrigatoriedade deverá ser definida conforme família, natureza e finalidade do produto.

6.4. Atributos identificadores de variação deverão ser obrigatórios quando necessários à composição da identidade da variação.

6.5. A estrutura central deverá estabelecer os controles mínimos. Configurações complementares pelo Tenant deverão respeitar as regras centrais e o isolamento entre Tenants.

6.6. Alterações em atributos, domínios ou conjuntos aplicáveis deverão preservar os valores e significados históricos.

6.7. A alteração de atributos identificadores de uma variação já movimentada deverá respeitar as regras de identidade e preservação histórica já aprovadas.

6.8. A inclusão ou alteração de atributos não deverá modificar automaticamente produtos já cadastrados. Eventual migração deverá ser explícita, validada e rastreável.

## 7. Tratamento das classificações existentes

A tabela atual contém classificações mais específicas, como:

- Distintivo Monitoria;
- Distintivo Progressão;
- Distintivo Promessa;
- Especialidade Nível 1;
- Especialidade Nível 2;
- Especialidade Nível 3.

A proposta de normalização é utilizar Distintivo e Especialidade como famílias gerais, tratando as demais expressões como possíveis classificações, finalidades ou atributos.

Essa organização não autoriza apagar ou fundir produtos existentes e não presume que toda diferença de nome represente uma variação.

## 8. Limites desta especificação

Esta versão não define:

- a lista definitiva de atributos obrigatórios por família;
- todos os domínios e valores permitidos;
- a composição final de cada variação;
- códigos internos, códigos de barras ou critérios completos de unicidade;
- unidades de medida, conversões, lotes ou localizações;
- regras de saldo, reserva ou movimentação;
- permissões, alçadas ou atribuições por perfil.

Esses assuntos permanecem subordinados às decisões e especificações próprias já existentes.

## 9. Harmonização e pendências

Esta especificação trata parcialmente a pendência de catálogo de atributos registrada no MAP-FLUXO-ESTOQUE-001. Permanecem necessárias a definição dos domínios, a obrigatoriedade por família, as combinações identificadoras e a validação das classificações especializadas.

A especificação deverá ser lida em conjunto com DOC-019, DOC-020, DOC-015 e as decisões cadastrais do MAP-FLUXO-ESTOQUE-001. Em caso de sobreposição, prevalecem os documentos e decisões de autoridade superior; esta especificação não reabre nem substitui decisões aprovadas.

**Implementação: NÃO AUTORIZADA por este documento.** Sua aprovação não encerra PEN-010 ou PEN-011, não libera implementação do M3 nem altera o bloqueio vigente do fluxo de estoque.
