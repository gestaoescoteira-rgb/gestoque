# ESP-M3-ATR-001 — ESPECIFICAÇÃO TÉCNICA DE ATRIBUTOS POR FAMÍLIA DE PRODUTOS

**Versão:** 1.0  
**Data:** 2026-12-05  
**Status:** Aprovada pelo proprietário para consolidação documental  
**Domínio:** M3 — Catálogo  
**Natureza:** Especificação técnica normativa do cadastro; não constitui autorização de implementação.

## 1. Objetivo e autoridade

Consolidar os atributos, domínios, obrigatoriedade por família, composição de variações e classificações especializadas do catálogo, com base no cadastro AS-IS e nas deliberações M3 aprovadas.

Esta versão substitui a v0.1 como referência vigente, sem apagá-la ou alterar seu histórico. Complementa DOC-019, DOC-020 e as decisões M3 registradas em DEC-F1-009 e MAP-FLUXO-ESTOQUE-001. Em caso de conflito com documento de autoridade superior, prevalece a fonte superior.

**Aprovação:** matriz técnica consolidada aprovada expressamente pelo proprietário em 2026-12-05.

## 2. Modelo conceitual e classificações

- **Família:** classificação geral da natureza do produto, derivada do campo Tipo do cadastro atual.
- **Produto:** entidade cadastral com identidade persistente dentro do Tenant.
- **Atributo:** característica estruturada, com identificador, nome, finalidade, tipo, domínio e classificação.
- **Variação:** configuração identificável de um Produto, com identidade própria quando comercializável como unidade distinta.
- **Categoria:** classificação para organização, pesquisa e navegação.
- **Grupo/Ramo:** classificação organizacional parametrizável pelo Tenant, independente de categoria comercial, família, variação, unidade, estoque e autorização.

Atributos são classificados como: identificadores de variação, descritivos, classificadores ou operacionais. Somente os atributos expressamente definidos como identificadores participam da identidade da variação.

## 3. Matriz de atributos obrigatórios e domínios por família

Os campos obrigatórios abaixo constituem os mínimos cadastrais aprovados. Domínios observados no cadastro são registrados como valores controlados iniciais; não se presume que a lista seja exaustiva quando a própria natureza do campo admite complementação governada. Valores não observados não devem ser inventados.

| Família | Campos obrigatórios | Domínios e observações |
|---|---|---|
| Arganel | Nome do produto | Material observado: Couro. Ramo, quando aplicável, é associação organizacional e não integra automaticamente a variação. |
| Camiseta | Modelo/linha e tamanho | Modelo: Antiga, Dry Nova, Dry Roxa. Tamanhos preservados literalmente: P, M, Mi, G, GI - infantil, GGI. Não normalizar ou fundir grafias sem deliberação. Cor só compõe identidade quando cadastrada como identificador aplicável. |
| Caneca | Nome do produto | Nenhum domínio adicional foi comprovado no cadastro analisado. |
| Cordão | Identificação do modelo/composição | Valores observados: Dourado; Prata do Desafio Sênior; Verde e Amarelo; Vermelho e Branco. |
| Distintivo | Tipo de distintivo e nome específico | Subtipos e valores na seção 4. Ramo/aplicabilidade são classificações ou associações conforme o caso. |
| Especialidade | Nome da especialidade e nível | Níveis controlados: 1, 2 e 3. Nome da especialidade é selecionado do catálogo controlado. |
| Insígnia | Nome e classificação/modalidade quando aplicável | Classificações e valores na seção 6. Ramo é associação organizacional, não variação automática. |
| Lenço | Tipo de kit e tamanho | Tipos observados: kit grande e kit pequeno. |
| Livro | Título | Edição/ano quando existentes. Ramo é associação organizacional. |
| Mosquetão | Nome/modelo cadastral | Valor observado: Mosquetão NTK. |

## 4. Classificações especializadas de Distintivo

Distintivo é a família geral. As expressões “Distintivo Monitoria”, “Distintivo Progressão” e “Distintivo Promessa” são classificações/subtipos, não famílias independentes.

| Tipo/classificação | Valores ou critério |
|---|---|
| Idiomas | Espanhol, Inglês, Russo |
| Matilha | Branco, Cinza, Preto, Vermelho |
| Recrutador | +1, +3, +6 |
| Direção Local | Nome específico do distintivo |
| Caminho | Nome específico e aplicabilidade correspondente |
| Numeral | 1, 7, 9 |
| Promessa | Lobinho, Escoteira |
| Regional | Paraná |
| Monitoria | Segundo, Monitor, Submonitor, Primo, conforme o Ramo aplicável |
| Progressão | Etapa ou distintivo específico conforme catálogo |
 
Os valores acima preservam o conteúdo observado; não autorizam exclusão, fusão ou renomeação automática de registros. A aplicabilidade por Ramo é associação/classificação e não chave de variação por presunção.

## 5. Especialidades

- Família: Especialidade.
- Atributos cadastrais obrigatórios: nome da especialidade e nível.
- Domínio de nível: 1, 2 ou 3.
- O nome é controlado pelo catálogo de especialidades.
- A identidade do item/variação é composta por nome da especialidade + nível, sob o Produto correspondente.

## 6. Insígnias

A família é Insígnia. A classificação/modalidade deve ser registrada quando aplicável:

- Ação Comunitária;
- Boa Ação;
- Lusofonia;
- Aprender;
- Desafio Comunitário;
- Modalidade Básica: Explorador, Mateiro;
- Modalidade do Ar: Aviador;
- Modalidade do Mar: Grumete, Naval;
- Tribo da Terra: Reduzir Reciclar Reutilizar; Escoteiros pela Energia Solar.

Ramo permanece associação organizacional e não integra automaticamente a identidade de variação.

## 7. Regras de composição e identidade das variações

1. Toda variação pertence a um Produto e possui identificador persistente.
2. A identidade da variação é composta exclusivamente pelos atributos classificados como identificadores.
3. A combinação identificadora deve ser única dentro do Produto e do Tenant.
4. Atributos descritivos, classificadores e operacionais não criam variações.
5. Grupo/Ramo não integra automaticamente a identidade.
6. Quando não houver atributo identificador aplicável, não se criam variações artificiais.
7. Cada variação comercializável possui saldo e movimentações próprios, conforme as decisões M3 e a arquitetura de estoque.
8. Alteração material de identidade de variação já movimentada exige nova identidade ou substituição formal, preservando o histórico.
9. Combinação duplicada é bloqueada para análise; não há fusão automática.

### 7.1 Chaves de composição aprovadas

| Família | Composição identificadora |
|---|---|
| Camiseta | Produto + tamanho; cor integra somente quando aplicável e cadastrada como identificador |
| Especialidade | Produto + nome da especialidade + nível |
| Lenço | Produto + tipo de kit + tamanho |
| Cordão | Produto + composição/cor identificadora |
| Livro | Produto + título + edição, quando aplicável |
| Demais famílias | Sem variação automática; atributos identificadores somente quando expressamente configurados conforme esta especificação |

A chave representa a identidade dentro do Produto; não substitui o identificador persistente da entidade.

## 8. Governança dos atributos e domínios

- A Plataforma mantém os tipos estruturais, classificações e controles mínimos.
- O Tenant pode complementar valores e configurações somente quando permitido pelos controles centrais.
- Atributos possuem ID, nome, finalidade, tipo, domínio e classificação.
- Valores utilizados não são apagados nem reinterpretados retroativamente.
- Valores descontinuados permanecem consultáveis no histórico.
- Mudanças em atributos identificadores revalidam unicidade e integridade.
- Migrações são explícitas, validadas e rastreáveis.
- A obrigatoriedade e a aplicabilidade são avaliadas no contexto da família e da natureza/finalidade do produto, respeitando os mínimos desta matriz.

## 9. Saneamento do cadastro existente

Foram identificadas ocorrências que exigem conferência, sem correção automática:

- possíveis duplicidades dos Distintivos Numeral 1, 7 e 9;
- possíveis duplicidades de Distintivo Submonitor(a) Escoteiro e Submonitor(a) Sênior;
- proximidade entre “Anel de Lenço Escoteiro Couro” e “Anel de Lenço Ramo Escoteiro Couro”.

A análise deverá comparar identidade, finalidade, aplicabilidade e histórico antes de decidir por manutenção separada, correção ou eventual consolidação. A especificação não autoriza fusão automática nem descarte de registros.

## 10. Limites e dependências

Esta especificação resolve, no plano documental do M3, a matriz mínima de atributos obrigatórios, os domínios identificados, as chaves de composição e a classificação das famílias/subtipos descritos. Não substitui as especificações próprias de unidades, conversões, lotes, localizações, estados, reservas, movimentações, custos ou autorização.

Não define permissões, códigos PER, alçadas, escopos E0–E4, dupla autorização ou atribuições por perfil. PEN-010 e PEN-011 permanecem abertas em seus escopos gerais.

**Implementação: NÃO AUTORIZADA por este documento.** A aprovação consolida a especificação técnica e não libera o M3, não encerra pendências gerais de autorização e não altera o bloqueio vigente do fluxo de estoque.
