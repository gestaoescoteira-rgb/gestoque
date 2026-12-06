# ENC-M5 — R-18 — Confronto complementar da divergência G0–G4 v1.1

Data: 2026-12-06  
Natureza: atualização de estado de auditoria e rastreabilidade. Não altera M-GOV-001, REG-F0-001, F0-CTL-004, PER-036 ou documentos mestres.

## 1. Correção necessária do estado anterior

A matriz ENC-M5_MATRIZ_FECHAMENTO_RESIDUOS_AUTORIDADE_SEGREGACAO_TRANSICOES_V1.0 classificou R-18 como aberto e indicou como próxima deliberação necessária a fronteira entre autoridade institucional e autorização operacional.

A releitura dos registros de governança publicados revela que **o princípio decisório central já foi aprovado** em etapa anterior:
- AG-06 apresentou DEL-GOV-04 como proposta;
- AG-07 registra aprovação expressa e integral de DEL-GOV-04 pelo proprietário;
- a deliberação aprovada determina independência entre aprovação institucional e autorização operacional, sem equivalência presumida;
- a minuta AG-08D documenta a interpretação de trabalho, mas declara expressamente que não é vigente.

Portanto, não se deve solicitar nova aprovação do mesmo princípio. O estado de R-18 precisa ser refinado: princípio aprovado; operacionalização e harmonização documental ainda pendentes.

## 2. Classificação G0–G4 identificada nos registros

Os registros AG-02 e AG-04, baseados na leitura das cópias RTF dos mestres, transcrevem a classificação do M-GOV-001 §4 e do adendo 1.1:

| Zona | Classificação transcrita |
|---|---|
| G0 | Estrutural crítica |
| G1 | Estrutural |
| G2 | Negócio |
| G3 | UX/UI |
| G4 | Experimental |

AG-02 registra ainda que:
- o mestre 000_1 utiliza nomenclaturas divergentes para G1–G4;
- o mestre 000_3 emprega G0–G4 como marcos de implementação/passagem, exigindo distinção entre marcos e zonas;
- o mestre 000_1 RNF-022 veda alteração normal de G0;
- o mestre 000_3 IMPL-002/005/006/012/065 mantém proteção G0;
- o mestre 000_4 PER-036 §35 menciona Alterar G0 C/G0 protegido e Root/Governança E4 em processo excepcional, sem que isso autorize matriz operacional a alterar G0.

**Limite de evidência:** esta transcrição deriva dos relatórios de confronto RTF. Os próprios relatórios AG-02, AG-04 e AG-08A registram que a validação integral dos PDFs oficiais permanece pendente. Não declarar a harmonização textual integral concluída.

## 3. Princípio de autoridade já aprovado — DEL-GOV-04

A redação aprovada em AG-07 estabelece, em síntese:
1. mudanças protegidas que exijam aprovação institucional e autorização operacional devem ter ambas registradas antes da execução;
2. o proprietário aprova institucionalmente;
3. Root autoriza operacionalmente nos limites vigentes;
4. aprovação institucional não concede PER-036;
5. autorização operacional não substitui aprovação institucional;
6. não presumir equivalência, delegação, identidade dos titulares, autoaprovação ou exigência universal de duas pessoas;
7. titulares, segregação, exceções, mecanismo e PER-036 dependem de especificação e aprovação próprias;
8. fluxos dependentes permanecem bloqueados enquanto essas definições faltarem;
9. homologação e publicação manual em Produção permanecem exclusivas do proprietário.

A decisão é princípio de governança aprovado, não prova de que exista mecanismo técnico implementado ou de que todos os titulares e alçadas estejam definidos.

## 4. Pendências remanescentes de R-18

| Subitem | Pendência | Evidência necessária | Estado |
|---|---|---|---|
| R18-A | Confronto integral do texto oficial dos PDFs 000_1 a 000_4 e M-GOV-001, incluindo referências G0–G4 | Leitura verificável dos PDFs e confronto seção a seção com RTF e especificações | Aguardando validação das fontes oficiais |
| R18-B | Harmonização de taxonomias entre 000_1, 000_3, M-GOV-001 e DOC-008/DOC-019 | Revisões coordenadas, mapa de equivalência contextual e aprovação expressa | Aguardando revisão normativa |
| R18-C | Correspondência entre zonas G0–G4 e gates/marcos do roadmap/matriz operacional | Mapeamento individual que não confunda zona de proteção com marco de passagem | Aguardando mapeamento e validação |
| R18-D | Titulares e limites operacionais de Root/Governança | Definição institucional e operacional compatível com F0-CTL-006, PER-036 e governança vigente | Aguardando especificação |
| R18-E | Mecanismo de registro conjunto de aprovação institucional e autorização operacional | Fluxo, identidade real, evidências, versão/commit, testes e trilha | Aguardando especificação |
| R18-F | Segregação, autoaprovação, exceções e Break-Glass | Regras específicas por operação/risco, sem presunções gerais | Aguardando deliberação e especificação |
| R18-G | Congelamento/descongelamento e evidências de aplicação das zonas | Critérios, autoridade, procedimento e testes | Aguardando especificação e evidência |
| R18-H | Encerramento operacional de F0-CTL-004 | Atendimento dos controles, evidências e homologação formal do proprietário | Não declarado |

## 5. Relação com os controles institucionais

- M-GOV-001 adendo 1.1: aprovado documentalmente; declara que não resolve a relação de autoridade e autorização operacional e que F0-CTL-004 não está encerrado.
- REG-F0-001 §7: F0-CTL-004 trata de regras G0–G4; o registro mantém o encerramento operacional não declarado.
- F0-CTL-006: AG-04 registra distinção entre proprietário e Root e necessidade de não equiparar as autoridades.
- F0-CTL-007: commit não equivale a aprovação.
- F0-CTL-008: Gate F0 e zonas são conceitos distintos; DEC-F0-003 dispensa excepcionalmente Gate F0 apenas para início da nova F1, sem encerrar controles, autorizar F2 ou Produção.
- DEC-GOV-01 a 08: aprovadas conforme AG-07; AG-08D continua minuta não vigente e não deve ser tratada como política publicada.

## 6. Parecer atualizado de R-18

**R-18 deixa de estar pendente quanto ao princípio decisório de independência entre aprovação institucional e autorização operacional: DEL-GOV-04 já foi aprovada e registrada em AG-07.**

**R-18 permanece parcialmente aberto** quanto à validação integral das fontes oficiais, harmonização das taxonomias, mapeamento zonas/gates, titulares e limites de Root, mecanismo operacional, segregação, exceções, congelamento/descongelamento e evidências de aplicação.

Não há fundamento para declarar F0-CTL-004 encerrado, nem para afirmar que a autoridade operacional está integralmente configurada. Não alterar M-GOV-001, PER-036, código, perfis, permissões ou documentos mestres nesta etapa.

## 7. Encaminhamento

1. Não reapresentar DEL-GOV-04 para nova aprovação.
2. Priorizar a validação verificável dos PDFs oficiais e o mapeamento das divergências taxonômicas (R18-A/B/C).
3. Manter bloqueados os fluxos dependentes de titulares, mecanismos, segregação ou exceções não definidos (R18-D/E/F/G).
4. Atualizar a matriz geral de resíduos em revisão futura, preservando seu histórico, para refletir que o princípio de R-18 foi aprovado e apenas sua operacionalização permanece aberta.
5. Não encerrar F0-CTL-004 nem PEN-011/M5 por efeito desta atualização.

DEL-66 a DEL-82 preservadas. PEN-011/M5 permanece aberta. Nenhuma implementação ou concessão de permissão foi realizada.
