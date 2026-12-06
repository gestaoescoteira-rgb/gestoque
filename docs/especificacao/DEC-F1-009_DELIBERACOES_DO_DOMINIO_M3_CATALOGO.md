# DEC-F1-009 — Deliberações do Domínio M3 — Catálogo

**Versão:** 3.0  
**Data:** 2026-12-05  
**Status:** Aprovada  
**Fase:** F1 — Fundação da Plataforma  
**Domínio:** M3 — Catálogo

## 1. Finalidade

Registrar as deliberações aprovadas pelo proprietário para a decomposição funcional, os atores e as regras cadastrais do domínio M3 — Catálogo, em coerência com os documentos institucionais de origem.

## 2. Referências consultadas

- Documento Mestre MAT-036 — Matriz de Perfis (PDF oficial; a cópia de trabalho RTF foi utilizada como apoio de leitura).
- DOC-003 — Requisitos Funcionais, Regras de Negócio e Matriz de Autoridade.
- DOC-009 — Arquitetura Funcional e Matriz de Módulos, Permissões e Escopo.
- DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial.
- DOC-036 — Arquitetura de Pesquisa, Filtros, Consultas e Navegação de Dados.
- MAT-036 — Revisão de trabalho v1.0.
- Backlog Controlado F1 — versão 2.1.

## 3. Deliberação 1 — decomposição funcional

Fica aprovada a seguinte decomposição:

1. **Consultar produtos e catálogo:** operação de consulta identificada por PER-001, limitada ao Tenant e ao escopo autorizado.
2. **Criar produtos.**
3. **Editar produtos.**
4. **Ativar e inativar produtos e categorias.**
5. **Administrar imagens e atributos de produtos e categorias.**

A consulta não concede autorização para alteração. A edição não implica, por si só, autorização para ativar ou inativar. Não são criados novos códigos PER nesta deliberação.

## 4. Deliberação 2 — atores e responsabilidades

Fica aprovada a seguinte distribuição conceitual:

1. **Consultar catálogo e produtos:** identidades com autorização expressa, limitada ao Tenant e ao escopo aplicável.
2. **Criar e editar produtos e categorias:** Administrador do Tenant ou outra identidade expressamente autorizada para administrar o catálogo.
3. **Ativar e inativar produtos e categorias:** identidade com autorização específica para essa operação; a capacidade de editar não concede automaticamente essa autorização.
4. **Administrar imagens e atributos:** identidade expressamente autorizada para administrar o cadastro do catálogo.
5. **Demais perfis ordinários:** não recebem essas operações automaticamente. A acumulação de perfis não elimina a necessidade de concessão expressa.
6. **Root:** atua conforme seu regime próprio de governança, com rastreabilidade.

A Administração do Tenant não recebe automaticamente todas as operações apenas em razão do perfil. A autorização concreta permanece dependente das regras institucionais de identidade, vínculo, contexto, permissão, escopo e estado aplicáveis.

## 5. Deliberação 3 — cadastro, identidade e classificação

Ficam aprovadas as seguintes regras:

1. **Identidade do produto:** cada produto deve possuir identificação própria dentro do Tenant. Alterações de descrição não devem criar automaticamente outro produto.
2. **Prevenção de duplicidade:** antes de cadastrar, devem ser verificadas possíveis duplicidades. Casos duvidosos serão analisados antes da criação; não haverá fusão automática.
3. **Categorias:** destinam-se à organização, pesquisa, navegação e filtros. Sua administração respeita o Tenant e as regras centrais da plataforma.
4. **Grupo/Ramo:** classificação parametrizável pelo Tenant. Os exemplos encontrados nas fontes são evidências do modelo existente, não uma lista obrigatória ou definitiva.
5. **Atributos:** a definição definitiva dos campos e dos critérios de unicidade permanece pendente de especificação; esta decisão não inventa nem fixa esses critérios.

## 6. Salvaguardas e limites

Estas deliberações:

- não criam códigos PER além dos identificadores já existentes;
- não concedem permissões técnicas ou automáticas aos perfis;
- não aprovam a matriz definitiva da PEN-010;
- não encerram PEN-010 ou PEN-011;
- não definem os escopos finais, alçadas, valores-limite ou dupla autorização;
- não fixam a lista definitiva de estados e transições de produto, cuja definição permanece em validação no DOC-020;
- não definem a política definitiva de versionamento de imagens, também pendente no DOC-020;
- não definem modelo físico, tecnologia ou mecanismo técnico;
- não autorizam implementação do M3.

Permanecem obrigatórios o isolamento entre Tenants, a autorização no servidor e a preservação de referências e históricos. A inativação não equivale à exclusão; produtos com referências operacionais, comerciais, financeiras ou de auditoria devem preservar sua identidade e histórico, conforme DOC-020.

## 7. Deliberação 4 — estados cadastrais do produto

Ficam aprovados os estados cadastrais:

1. **Em elaboração:** cadastro ainda não liberado para uso ordinário.
2. **Ativo:** cadastro validado e elegível às operações permitidas pelas regras aplicáveis.
3. **Inativo:** impedido de novas operações incompatíveis, preservando saldos, movimentações e compromissos existentes.
4. **Descontinuado:** impede novas aquisições e comercializações ordinárias, sem eliminar estoque remanescente ou compromissos.
5. **Arquivado:** cadastro preservado, com identidade e histórico íntegros, impedido de uso ordinário.

A reativação exige validação cadastral, compatibilidade com as regras vigentes e registro; não restaura automaticamente condições ou autorizações anteriores. Indisponibilidade temporária é condição operacional temporária, não estado cadastral. Mudanças preservam histórico e respeitam pedidos, saldos, reservas e referências existentes. A lista completa de transições, bloqueios por estoque e critérios técnicos de elegibilidade permanece fora desta deliberação. As regras harmonizam-se com as decisões 678–683 do MAP-FLUXO-ESTOQUE-001 v1.44, sem duplicá-las.

## 8. Deliberação 5 — imagens de produtos

1. Um produto pode possuir múltiplas imagens vinculadas ao seu cadastro.
2. A substituição deve preservar o registro da imagem anterior, sem sobrescrita que elimine o histórico.
3. O histórico deve identificar imagem anterior e substituta, responsável e data.
4. Imagens necessárias à auditoria não podem ser fisicamente excluídas.
5. A administração permanece sujeita à autorização específica aprovada na Deliberação 2.

Quantidade máxima, formatos, dimensões, armazenamento e prazo de retenção não são definidos nesta decisão.

## 9. Deliberação 6 — atributos de produtos

1. Os atributos específicos dependem do tipo e da natureza do produto; não haverá conjunto universal presumido.
2. Cada atributo deve possuir tipo, formato e domínio compatíveis com sua finalidade.
3. Atributos que identificam variações devem compor a identidade de forma estruturada, e não apenas por descrição livre.
4. A obrigatoriedade depende do tipo de produto e das operações em que será utilizado.
5. Alterações de atributos não modificam retroativamente a identificação ou interpretação de pedidos, vendas e movimentações.

A lista definitiva de atributos, formatos, domínios e obrigatoriedade será objeto de especificação própria. Esta deliberação harmoniza-se com as decisões 675, 676 e 685 do MAP-FLUXO-ESTOQUE-001 v1.44.

## 10. Deliberação 7 — Grupo/Ramo

1. Grupo/Ramo é classificação organizacional própria, distinta da categoria comercial.
2. O Tenant configura seus valores dentro das regras centrais da Plataforma.
3. Lobinho, Escoteiro, Sênior, Pioneiro, Chefia e Todos são exemplos, não lista obrigatória ou fechada.
4. Grupo/Ramo não é variação de produto, unidade de estoque, permissão ou escopo de autorização.
5. Alterações preservam histórico e não produzem efeitos retroativos sobre pedidos, vendas ou movimentações.

A associação de um produto a um ou vários Grupos/Ramos e as regras de aplicabilidade permanecem pendentes.

## 11. Deliberação 8 — informações disponibilizadas na consulta ao catálogo

1. A consulta cadastral pode apresentar nome, descrição, imagens, categoria, Grupo/Ramo e situação, conforme autorização.
2. Preço de venda e disponibilidade de estoque somente serão apresentados quando a identidade possuir autorização para essas informações.
3. Custo de aquisição, custo médio, margem e resultado exigem autorização específica; não decorrem do acesso ao catálogo ou ao estoque.
4. A autorização deve ser aplicada aos dados fornecidos pelo servidor, não apenas por ocultação de campos na interface.
5. Pesquisa, filtros e navegação não ampliam o acesso concedido.
6. A matriz definitiva de campos por perfil e operação permanece vinculada à PEN-010 e às regras de escopo da PEN-011.

## 12. Deliberação 9 — categorias e reclassificação de produtos

1. Categoria é classificação cadastral do produto, independente de Grupo/Ramo, variação e unidade de estoque.
2. A estrutura de categorias respeita a hierarquia definida para o Tenant e as regras centrais da Plataforma.
3. Criar ou alterar categorias depende de autorização expressa para administrar o catálogo.
4. Reclassificar um produto exige verificar a compatibilidade com a categoria de destino e preservar referências históricas e operacionais.
5. A reclassificação não altera retroativamente pedidos, vendas, preços praticados ou movimentações.
6. A hierarquia definitiva, seus níveis, limites e critérios de elegibilidade dependem de especificação própria.

## 13. Salvaguardas complementares e limites

As Deliberações 4 a 9 complementam as salvaguardas da seção 6. Em conjunto, as nove deliberações não criam códigos PER, não concedem permissões técnicas ou automáticas, não aprovam a matriz definitiva da PEN-010, não encerram PEN-010 ou PEN-011, não definem modelo físico, tecnologia ou mecanismos técnicos e não autorizam implementação do M3.

## 14. Deliberação 10 — identidade e controle das variações

1. Produto e suas variações são entidades distintas, relacionadas por vínculo explícito.
2. Cada variação possui identidade persistente própria, sem reutilização indevida.
3. A variação é identificada por atributos estruturados definidos para o produto, respeitando tipos, formatos e domínios aplicáveis.
4. Cada variação comercializável possui controle próprio de saldo, movimentações e operações; não se presume que todo produto terá variações.
5. Alteração material na identidade da variação exige nova identidade ou procedimento formal de substituição, preservando histórico e referências anteriores.

A lista de atributos, combinações permitidas, unidades de medida e modelo físico de estoque não são definidos nesta deliberação. As regras harmonizam-se com as decisões 673–677 e 688 do MAP-FLUXO-ESTOQUE-001 v1.44.

## 15. Deliberação 11 — elegibilidade para aquisição e comercialização

1. A elegibilidade para aquisição depende do estado cadastral do produto e das condições institucionais e operacionais aplicáveis.
2. A elegibilidade para comercialização depende do estado cadastral, da variação, das condições comerciais e das configurações válidas.
3. Produtos destinados exclusivamente a controle patrimonial ou operacional podem existir sem preço de venda e sem presunção de comercialização.
4. Produtos recebidos por doação, inventário de abertura ou outra origem admitida preservam sua origem real, sem aquisição fictícia.
5. A elegibilidade não decorre apenas do cadastro ou do estado ativo do produto.

A deliberação harmoniza-se com as decisões 690–693 do MAP-FLUXO-ESTOQUE-001 v1.44 e não define critérios técnicos, alçadas ou permissões.

## 16. Deliberação 12 — alterações de preço e custo no cadastro

1. Alterações de preço de venda preservam valores anteriores e não modificam retroativamente pedidos, obrigações ou pagamentos registrados.
2. Alterações de custo cadastral não reescrevem custo médio nem movimentações históricas.
3. Preço de venda e custo de aquisição permanecem informações distintas.
4. A alteração de preço segue o fluxo de proposta e aprovação deliberado na DEC-F1-005.
5. A alteração de custo respeita os controles próprios do domínio de aquisição e custos, sem efeitos retroativos automáticos.

A deliberação harmoniza-se com as decisões 694 e 695 do MAP-FLUXO-ESTOQUE-001 v1.44 e com a DEC-F1-005. Não define metodologia de valorização ou novas alçadas e permissões.

## 17. Deliberação 13 — histórico, rastreabilidade e revisão cadastral

1. Preservar o histórico de criação, alterações, ativações, inativações, descontinuações, reativações e arquivamentos de produtos.
2. Alterações cadastrais relevantes devem identificar responsável, data, hora e justificativa.
3. Antes de alterações, verificar referências existentes em operações, reservas, inventários, documentos e movimentações.
4. Alterações incompatíveis com a integridade histórica ou operacional devem ser impedidas até análise e regularização formal.
5. Revisões cadastrais periódicas podem identificar inconsistências, duplicidades e cadastros sem utilização.
6. Manter conciliação entre produtos, variações, categorias, unidades, saldos, movimentações e operações comerciais.

A deliberação aplica ao M3 os princípios de rastreabilidade e preservação já presentes nas decisões 696–701 do MAP-FLUXO-ESTOQUE-001 v1.44; não cria mecanismos técnicos, permissões ou alçadas.

## 18. Deliberação 14 — identidade e unicidade dos produtos

1. Cada produto possui identificador próprio e persistente dentro do Tenant.
2. Nome e descrição não são, isoladamente, identificadores únicos.
3. A verificação de duplicidade considera características relevantes do produto, incluindo atributos estruturados quando aplicáveis.
4. Produtos com diferenças materiais de identidade não podem ser consolidados automaticamente.
5. Possível duplicidade encaminha o cadastro para análise antes da criação ou consolidação.
6. Correções de identificação preservam o identificador e o histórico, salvo substituição formalmente justificada e rastreável.

A lista definitiva de atributos identificadores, códigos comerciais, códigos de barras e regras técnicas de comparação permanece pendente.

## 19. Deliberação 15 — unidade de medida e controle

1. A unidade de medida deve ser identificável no cadastro do produto, conforme sua natureza.
2. A unidade de medida representa como a quantidade é expressa; não se confunde com a identidade do produto ou da variação.
3. O controle de estoque utiliza unidades coerentes e compatíveis com operações de entrada, saída e inventário.
4. Conversões entre unidades somente podem ocorrer mediante regras expressas, preservando quantidades originais e rastreabilidade.
5. Alterações de unidade não convertem nem reescrevem automaticamente saldos, movimentações e quantidades históricas.
6. A lista de unidades admitidas, conversões e regras de precisão permanece sujeita a especificação própria.

## 20. Deliberação 16 — associação de produtos a Grupo/Ramo

1. Um produto pode ser associado a um ou mais valores de Grupo/Ramo do próprio Tenant.
2. Cada associação deve ser explícita; não há associação automática por semelhança de nome ou categoria.
3. A associação respeita os valores e a estrutura organizacional configurados e válidos no Tenant.
4. Alterações ou encerramentos de associações preservam o histórico, sem modificar retroativamente pedidos, vendas ou movimentações.
5. O valor “Todos”, quando configurado pelo Tenant, não é interpretado automaticamente como associação universal; seu significado deve ser definido na configuração correspondente.

Grupo/Ramo não se transforma em variação, unidade de estoque ou escopo de autorização.

## 21. Salvaguardas complementares e limites

As Deliberações 10 a 16 complementam as anteriores e harmonizam-se com as especificações e decisões referenciadas. Em conjunto, as dezesseis deliberações:
- não criam códigos PER;
- não concedem permissões técnicas ou automáticas;
- não aprovam a matriz definitiva da PEN-010;
- não encerram PEN-010 ou PEN-011;
- não definem listas finais de atributos, unidades, conversões, hierarquias ou critérios técnicos ainda pendentes;
- não definem modelo físico, tecnologia ou mecanismo técnico;
- não autorizam implementação do M3.

Permanecem obrigatórios o isolamento entre Tenants, a autorização no servidor e a preservação de referências e históricos.

## 22. Registro de aprovação

O proprietário aprovou expressamente as dezesseis deliberações do M3 — Catálogo e autorizou sua consolidação e publicação no GitHub.

