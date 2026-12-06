# DEC-F1-009 — Deliberações do Domínio M3 — Catálogo

**Versão:** 1.0  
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

## 7. Registro de aprovação

O proprietário aprovou expressamente as três deliberações do M3 — Catálogo, incluindo a publicação desta decisão e das atualizações documentais correlatas.

