# ADENDO-DEC-F1-009 — Harmonização das deliberações do domínio M3
## Versão 0.1

**Data:** 2026-12-05  
**Status:** Publicado para consolidação documental, conforme autorização do proprietário  
**Documento relacionado:** DEC-F1-009 — Deliberações do Domínio M3 — Catálogo, versão 3.0  
**Autoridade:** Complementar; não substitui nem reescreve a DEC-F1-009.

## 1. Finalidade

Este adendo harmoniza as dezesseis deliberações efetivamente registradas na DEC-F1-009 com as especificações posteriores aprovadas para o domínio M3 — Catálogo. A numeração e o texto histórico da decisão original permanecem preservados. Este adendo não cria deliberações numeradas adicionais nem atribui à DEC conteúdo que não esteja nela registrado.

## 2. Harmonização por matéria

| Deliberação | Matéria | Complementação vigente |
|---|---|---|
| 1–3 | Operações, atores, identidade e classificação | Permanecem válidas, observadas as especificações cadastrais posteriores e as autorizações institucionais existentes |
| 4 | Estados cadastrais | Os cinco estados e a matriz de transições são complementados pela ESP-M3-FCH-001 v0.4 |
| 5 | Imagens | Múltiplas imagens e histórico de substituição permanecem; imagens sem valor de auditoria podem observar prazo de retenção definido em política própria; imagens necessárias à auditoria são preservadas |
| 6 | Atributos | A definição técnica por família, campos mínimos e domínios é complementada pela ESP-M3-ATR-001 v1.0 |
| 7 | Grupo/Ramo | Complementada pela Deliberação 16 e pela ESP-M3-FCH-001: valores pertencem ao Tenant e associações são explícitas |
| 8 | Informações na consulta | Mantidas as restrições de autorização, escopo e proteção de dados; PEN-010 e PEN-011 não são encerradas |
| 9 | Categorias | Administração pelo Tenant dentro das regras centrais da plataforma e da hierarquia cadastral aplicável |
| 10 | Identidade e controle das variações | Complementada pela ESP-M3-ATR-001 v1.0 e ESP-M3-FCH-001 v0.4 |
| 11–13 | Elegibilidade, preço/custo e histórico | Permanecem subordinadas aos respectivos domínios e decisões; sem efeitos retroativos automáticos |
| 14 | Identidade e unicidade | Identidade persistente e atributos estruturados conforme especificações posteriores; sem fusão automática |
| 15 | Unidade de medida e controle | Complementada pela ESP-M3-FCH-001 v0.4: unidade por Produto, conversões explícitas e versionadas, precisão e bloqueio sem arredondamento físico silencioso |
| 16 | Associação Produto a Grupo/Ramo | Confirmada: um Produto pode associar-se explicitamente a um ou mais valores de Grupo/Ramo do Tenant; sem associação automática |

## 3. Delimitação de configuração por Tenant no M3

Para o escopo cadastral do M3:

1. O Tenant administra seus Produtos e informações cadastrais, respeitando a estrutura e as regras centrais da plataforma.
2. O Tenant administra categorias e valores organizacionais permitidos dentro de seu domínio.
3. Cada associação entre Produto e Grupo/Ramo é explícita e vinculada a valores válidos do próprio Tenant.
4. A estrutura de atributos por família, a identidade das variações e a máquina de estados cadastrais permanecem sob governança central.
5. O Tenant não cria estados estruturais, transições, atributos estruturais ou critérios de identidade incompatíveis com as especificações centrais.
6. Unidade de estoque, conversões, precisão, embalagens e kits obedecem às regras centrais aprovadas na ESP-M3-FCH-001 v0.4.
7. A configuração cadastral não concede permissões, não amplia escopos e não substitui a validação no servidor.

Esta delimitação é específica ao M3. Não define a arquitetura geral de precedência, herança, delegação ou catálogo global de parâmetros do DOC-019.

## 4. Matérias que permanecem fora do fechamento M3

Permanecem nos seus domínios próprios: lotes, localizações, reservas e disponibilidade, movimentações, transferências, inventário e conciliação, devoluções, perdas, ajustes, custos, valorização e autorizações operacionais. PEN-010 e PEN-011 permanecem abertas.

Formatos, armazenamento e implementação técnica de imagens dependem de especificação técnica própria. A política de retenção deverá preservar toda imagem necessária à auditoria.

## 5. Salvaguardas

Este adendo:

- não altera o texto nem a numeração das dezesseis deliberações originais;
- não cria códigos PER, perfis, permissões, escopos ou alçadas;
- não encerra PEN-010 ou PEN-011;
- não substitui DOC-019 nem conclui a arquitetura geral de parametrização multi-Tenant;
- não define schema físico ou tecnologia;
- não autoriza implementação, alteração de código, Lovable ou produção.

## 6. Referências

- DEC-F1-009 — Deliberações do Domínio M3 — Catálogo, v3.0.
- ESP-M3-ATR-001 — Atributos por Família de Produtos, v1.0.
- ESP-M3-FCH-001 — Fechamento cadastral do domínio M3, v0.4.
- DOC-005 — Revisão conceitual M3, v0.4.
- DOC-019 — Arquitetura de Configuração, Parametrização e Personalização por Tenant.
- DOC-020 — Harmonização cadastral M3, revisão de trabalho v0.1.
- Quatro Documentos Mestres institucionais.
