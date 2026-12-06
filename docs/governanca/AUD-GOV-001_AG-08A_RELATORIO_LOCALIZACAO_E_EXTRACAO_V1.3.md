# AUD-GOV-001 — AG-08A — Relatório de localização e tentativa de extração v1.3

Data: 2026-12-06  
Repositório: gestaoescoteira-rgb/gestoque  
Branch consultada: main

## 1. Correção da localização documental

A inspeção recursiva da árvore Git do repositório confirmou a presença dos quatro documentos mestres em `docs/especificacao/`, e não em `docs/mestre/`:

| Documento | Caminho |
|---|---|
| 000_1 — Documento Mestre de Requisitos | `docs/especificacao/000_1 - DOCUMENTO MESTRE DE REQUISITOS.docx` |
| 000_2 — Roadmap Mestre de Desenvolvimento | `docs/especificacao/000_2  - ROADMAP MESTRE DE DESENVOLVIMENTO.docx` |
| 000_3 — Matriz Operacional de Implementação | `docs/especificacao/000_3 - MATRIZ OPERACIONAL DE IMPLEMENTAÇÃO.docx` |
| 000_4 — Matriz de Perfis | `docs/especificacao/000_4 - MATRIZ DE PERFIS.docx` |

A árvore consultada não apresentou diretório `docs/mestre/` nem os quatro PDFs anteriormente presumidos. Portanto, a referência anterior a quatro PDFs mestres em `docs/mestre/` fica corrigida: a evidência atual confirma quatro DOCX mestres em `docs/especificacao/`.

## 2. Verificação binária

Os quatro arquivos foram recuperados pelo conector GitHub em Base64. As respostas começam com a assinatura ZIP/DOCX `UEsDB...`, compatível com pacote Office Open XML. Os SHA dos blobs Git são:

- 000_1: `e2b567dfc295cab919aa7c601e5275722c43346b`
- 000_2: `c6d6b137898e447fa1878c0de44e6a401dbab854`
- 000_3: `1be4ff10b3c04d98c41b882425fb38c97aa2e897`
- 000_4: `728d09fdaceabae7d068b7654f6929037d492e22`

A leitura binária comprova que os arquivos foram recuperados, mas não equivale à extração e leitura do conteúdo DOCX.

## 3. Estado da extração

A tentativa anterior de extração local foi bloqueada pela indisponibilidade de resolução de `raw.githubusercontent.com` no ambiente temporário. A pesquisa na Library também não retornou cópias indexadas desses quatro DOCX. Nesta etapa, não foi possível transferir os bytes recuperados para um ambiente de processamento de documentos e executar a extração textual.

Assim, não há base para declarar concluída a leitura integral dos quatro mestres nem para emitir confronto normativo definitivo com as especificações DOC-001 a DOC-042, governança e registros decisórios.

## 4. Preservação e próximos passos

- Nenhum documento mestre foi alterado.
- Nenhum arquivo foi movido, renomeado ou excluído.
- Nenhuma alteração de código ou estrutura do produto foi realizada.
- Os documentos mestres permanecem no caminho encontrado em `docs/especificacao/`.
- A auditoria AG-08A permanece parcial até que os quatro DOCX possam ser extraídos e confrontados individualmente.

Para concluir a extração, é necessário disponibilizar os quatro DOCX como anexos da conversa ou como arquivos acessíveis na Library. Depois da leitura, deverá ser feito o confronto individual de cada mestre com as especificações e decisões pertinentes, registrando convergências, conflitos, lacunas e impactos antes de qualquer implementação.

**Conclusão:** localização e recuperação binária confirmadas; extração textual integral e confronto documental ainda pendentes.