# DEC-F1-009 — Deliberações do Domínio M3 — Catálogo

**Versão:** 2.0  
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

## 14. Registro de aprovação

O proprietário aprovou expressamente as nove deliberações do M3 — Catálogo e autorizou sua consolidação e publicação no GitHub.

