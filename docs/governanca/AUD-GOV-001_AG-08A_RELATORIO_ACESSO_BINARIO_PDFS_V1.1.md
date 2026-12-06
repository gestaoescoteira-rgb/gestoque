# AUD-GOV-001 — AG-08A — Relatório de acesso binário v1.1
Data: 2026-12-06. Tentativa de leitura direta via GitHub API fetch_file, ref main, encoding base64. Resultado: recuperação binária concluída para os quatro PDFs oficiais; bytes iniciam com assinatura PDF JVBERi0xLjcg. Identificadores SHA verificados:
| PDF | SHA |
|---|---|
|docs/mestre/000_1 - DOCUMENTO MESTRE DE REQUISITOS.pdf|54dbcc9b7ed877ef58022e2e6924193fff525402|
|docs/mestre/000_2  - ROADMAP MESTRE DE DESENVOLVIMENTO.pdf|62ef21c28aacd9cf388b7957a009e2bb333c6cd0|
|docs/mestre/000_3 - MATRIZ OPERACIONAL DE IMPLEMENTAÇÃO.pdf|a19d77dc41bd99e7b5d4aeeea3bff34699a1298b|
|docs/mestre/000_4 - MATRIZ DE PERFIS.pdf|c8de2ebf2bf7df344f07aaa0cc4f721ed06ac438|
A API devolveu os quatro conteúdos em base64. Tentativa encoding utf-8 foi recusada por serem PDFs binários. Web viewer/raw não acessível pelo leitor. Portanto, acesso e integridade dos bytes verificados, mas conteúdo não extraído nem confrontado semanticamente. AG-08A permanece parcial, bloqueio GOV-B01 reduzido apenas quanto à localização/recuperação. Próximo meio seguro: anexar PDFs ou executar extração local controlada com ferramenta PDF apropriada após autorização específica. Não converter, substituir ou modificar documentos. Nenhuma alteração normativa ou código.