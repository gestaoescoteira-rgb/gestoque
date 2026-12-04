# MUD-2026-001 — REGISTRO DE MUDANÇA
## Abertura excepcional da F1 para a nova implementação do GESTOQUE

**Versão do registro:** 1.0  
**Data de abertura:** 2026-12-03  
**Solicitante:** Proprietário do GESTOQUE  
**Responsável pela análise e execução documental:** Assistente técnico do projeto  
**Situação:** Aprovada pelo proprietário; regularização documental concluída  
**Controle relacionado:** F0-CTL-006  
**Decisão institucional relacionada:** DEC-F0-003

## 1. Necessidade e justificativa

O proprietário determinou que o GESTOQUE seja construído do zero, com produção do código-fonte diretamente no GitHub, sincronização com o Lovable para desenvolvimento e testes, dados simulados inicialmente e publicação em Produção exclusivamente por comando manual do proprietário.

O Gate F0 e o BACKLOG-F1-001 v1.0 ainda condicionavam o início da F1 à avaliação formal de evidências operacionais, inclusive de controles relacionados à implementação anterior. O proprietário confirmou expressamente que a nova construção deve começar sem exigir avaliação retrospectiva dessas evidências.

## 2. Escopo da mudança

Regularizar documentalmente a autorização excepcional para início da F1, preservando os documentos e o histórico existentes.

Artefatos abrangidos:
- decisão institucional complementar DEC-F0-003;
- REG-F0-001;
- procedimento F0-CTL-008;
- BACKLOG-F1-001;
- roadmaps operacionais dos repositórios institucional e de desenvolvimento;
- índices documentais pertinentes.

Não fazem parte desta mudança:
- alteração dos requisitos funcionais ou das decisões arquiteturais dos documentos mestres;
- alteração dos fundamentos G0–G4;
- implementação de funcionalidades de negócio;
- integração com banco de dados real;
- publicação em Produção.

## 3. Classificação

- **Zona de governança:** G1 — decisão estrutural de governança e passagem de fase; não modifica os fundamentos G0.
- **Risco:** Alto — altera a condição institucional de início da F1.
- **Elementos protegidos:** controles G0 permanecem integralmente obrigatórios.
- **Dependências:** aprovação expressa do proprietário; atualização coerente dos registros institucionais.

## 4. Análise de impacto

A mudança autoriza a nova F1 sem exigir auditoria retrospectiva da implementação anterior. Não declara que controles operacionais não demonstrados foram cumpridos.

Os controles de governança aplicáveis continuam obrigatórios prospectivamente. Pendências que dependam de decisão específica permanecem bloqueadoras para os componentes correspondentes. O Gate F1 e a homologação formal pelo proprietário permanecem obrigatórios antes da passagem para F2.

## 5. Aprovação da proposta

- **Decisão do proprietário:** Aprovada.
- **Data:** 2026-12-03.
- **Referência:** confirmação expressa do proprietário nesta conversa: autorização formal de abertura da F1 com regularização documental do Gate F0, sem exigir avaliação de evidências de implementação anterior.
- **Condição:** registrar a exceção sem declarar falsamente o encerramento operacional integral da F0.

## 6. Implementação documental

A execução consiste em:
1. publicar DEC-F0-003;
2. atualizar REG-F0-001 para a versão 1.3;
3. atualizar F0-CTL-008 para a versão 1.2;
4. atualizar BACKLOG-F1-001 para a versão 1.1;
5. harmonizar os roadmaps operacionais;
6. atualizar os índices documentais.

As alterações serão realizadas diretamente no GitHub, preservando commits e histórico. Nenhum arquivo será removido.

## 7. Testes e evidências

- Verificar a existência e o conteúdo de cada documento publicado.
- Conferir coerência entre a decisão, o registro F0, o procedimento F0-CTL-008, o backlog, os roadmaps e os índices.
- Registrar os commits resultantes e suas referências.
- Não há teste funcional de aplicação nesta mudança documental.

## 8. Homologação e publicação

A decisão institucional foi aprovada expressamente pelo proprietário em 2026-12-03. Esta mudança trata de documentação de governança; não constitui homologação de versão funcional nem autorização para publicação da aplicação em Produção.

## 9. Execução e commits

A regularização documental foi concluída nos repositórios institucionais e de desenvolvimento. Os commits principais são:

| Artefato | Commit |
|---|---|
| DEC-F0-003 | `1d052f0bf1f940f6f9f125abf721ba6af28aeaaa` |
| REG-F0-001 v1.3 | `fa81bdbfad3b1f7b1c84ee807313d049d846bc39` |
| F0-CTL-008 v1.2 | `15ebcf0893ecf368030454d81fb95ee8d21d8d30` |
| BACKLOG-F1-001 v1.1 | `d23bdd3ab2b2203727a6e990465faa82cf6acb20` |
| Roadmap institucional | `ed0bfb201c4a525da891d0165dc04210f1048cee` |
| Roadmap de desenvolvimento | `2ecab9c241278c383c1f77d25c426b2d217957eb` |
| Registro MUD-2026-001 | `ff16b8331ea9ea8f5ad5adb9026eb98b3b6d9ee0` |
| Índice institucional (última atualização) | `c7d8864f97f967b00e390daf2c2f35ce24ed7e18` |
| Índice de desenvolvimento (última atualização) | `9dae96ee02d992198c77c81c15a6f1c4c8deb4c9` |

Os links dos artefatos constam nos índices documentais atualizados. Nenhum arquivo ou histórico anterior foi removido.

## 10. Encerramento

**Resultado:** regularização documental concluída e verificada por leitura posterior dos arquivos publicados.

**Estado institucional resultante:** F1 autorizada para início por DEC-F0-003; Gate F0 excepcionalmente dispensado como condição prévia para esta nova implementação, sem declaração de encerramento operacional integral dos controles F0.

Esta mudança não implementou funcionalidades de aplicação e não autorizou publicação em Produção.
