# Documentação oficial do GESTOQUE

Esta pasta organiza a documentação institucional do projeto e identifica os arquivos oficiais efetivamente publicados no repositório.

## Estrutura

- `mestre/`: documentos mestres que orientam requisitos, planejamento, operação e perfis.
- `especificacao/`: especificações, decisões arquiteturais, fechamento da revisão e regras complementares.

## Documentos mestres

Os quatro documentos mestres estão publicados em formato PDF na pasta `mestre/`:

1. **Documento Mestre de Requisitos** — `000_1 - DOCUMENTO MESTRE DE REQUISITOS.pdf`
2. **Roadmap Mestre de Desenvolvimento** — `000_2  - ROADMAP MESTRE DE DESENVOLVIMENTO.pdf`
3. **Matriz Operacional de Implementação** — `000_3 - MATRIZ OPERACIONAL DE IMPLEMENTAÇÃO.pdf`
4. **Matriz de Perfis** — `000_4 - MATRIZ DE PERFIS.pdf`

Esses quatro PDFs constituem os documentos mestres oficiais e são as fontes de autoridade documental. Os quatro arquivos DOCX correspondentes existentes em `mestre/` são cópias de trabalho dos respectivos PDFs, sem autoridade documental independente. Em caso de divergência, prevalece o PDF correspondente.

As extrações em Markdown (`.md`) dos documentos mestres são desconsideradas: não são requisito de publicação, não integram a baseline documental e não substituem os PDFs.

## Especificações e regras

A pasta `especificacao/` contém os documentos oficiais de especificação, arquitetura, decisões e regras. O conjunto PDF de especificações arquiteturais previamente publicado compreende 44 documentos:

- DOC-001 a DOC-036;
- DOC-038 a DOC-042;
- Fechamento da Revisão Arquitetural DOC-001 a DOC-042;
- Regra — Escopo de Acesso do Solicitante aos Associados;
- Regra — Responsabilidade Financeira e Pagamento por Associado.

**Nota de rastreabilidade:** não há arquivo DOC-037 no conjunto documental publicado; sua ausência foi preservada, sem renumeração ou criação de documento substituto.

### Registros e matrizes institucionais de governança

- **REG-F0-001 — Registro Institucional de Decisões e Pendências — F0**, versão 1.0: registra decisões confirmadas, autoridade documental, responsabilidades, pendências e controles para a Fase F0.
- **M-GOV-001 — Matriz Consolidada de Governança, Classificação e Controle G0–G4**, versão 1.0 ([PDF oficial](" + "M-GOV-001%20%E2%80%94%20MATRIZ%20CONSOLIDADA%20DE%20GOVERNAN%C3%87A,%20CLASSIFICA%C3%87%C3%83O%20E%20CONTROLE%20G0%E2%80%93G4.pdf" + ")): matriz institucional aprovada para consolidar a classificação, a autoridade, a proteção e os controles das zonas G0–G4. Sua publicação não declara, por si só, congelamento técnico dos elementos protegidos nem encerra o controle F0-CTL-004.

### Espelho operacional e correspondência dos controles F0

O andamento dos controles F0 também é refletido no `roadmap.md` deste repositório e no repositório de desenvolvimento `gestaoescoteira-rgb/gestoquer-stock-starter`.

A numeração normativa dos controles é a definida na seção 7 do REG-F0-001: F0-CTL-001 (baseline), F0-CTL-002 (decisões), F0-CTL-003 (pendências), F0-CTL-004 (governança G0–G4), F0-CTL-005 (ambientes), F0-CTL-006 (mudanças), F0-CTL-007 (versões) e F0-CTL-008 (critérios de passagem).

Os arquivos de F0.2 e F0.3 publicados anteriormente no repositório de desenvolvimento mantêm os códigos legados em seus nomes para preservar links e histórico. A correspondência formal está documentada em [REGISTRO_DE_CORRESPONDENCIA_CONTROLES_F0.md](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/REGISTRO_DE_CORRESPONDENCIA_CONTROLES_F0.md).

As extrações em texto (`.txt`) dos PDFs de especificação são desconsideradas: não são requisito de publicação, não integram a baseline documental e não substituem os PDFs. Outros documentos institucionais em Markdown, quando expressamente aprovados e listados neste índice, são documentos oficiais conforme seu escopo e status.

## Governança documental

Os documentos listados neste índice são os arquivos documentais oficiais publicados no repositório. Devem ser lidos antes de qualquer implementação ou alteração relacionada ao seu escopo. Em caso de divergência, prevalecem as regras de autoridade documental estabelecidas nos documentos mestres aprovados e nas regras de governança do projeto.

Este índice registra a localização e o formato dos documentos; não altera seu conteúdo, validade, aprovação ou status de implementação.
