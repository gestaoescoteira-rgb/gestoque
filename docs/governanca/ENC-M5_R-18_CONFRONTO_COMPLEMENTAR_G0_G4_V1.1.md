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

## 4. Estado final dos resíduos documentais de R-18

O proprietário confirmou que os documentos da linha de base e as especificações já foram validados. Essa validação é considerada concluída nesta auditoria; não será repetida nem usada como motivo para reabrir documentos aprovados.

| Subitem | Resultado | Estado |
|---|---|---|
| R18-A — validação das fontes oficiais | Validação documental anteriormente aprovada, conforme confirmação do proprietário | Fechado |
| R18-B — harmonização G0–G4 | M-GOV-001 Adendo 1.2 publicado, subordinando a classificação à seção 6 do 000_1; documentos aprovados preservados | Fechado para esta rodada |
| R18-C — zonas versus gates | Distinção mantida: G0–G4 são zonas; F0–F10 são gates; C0–C4 são camadas de configuração; E0–E4 são escopos | Fechado para esta rodada |
| R18-D — titulares e limites operacionais | DEL-GOV-04 preservada; detalhes operacionais não definidos | Pendente prospectivo |
| R18-E — mecanismo de aprovação/autorização | Princípio aprovado; mecanismo, identidade, evidência e trilha ainda não especificados | Pendente prospectivo |
| R18-F — segregação, autoaprovação, exceções e Break-Glass | Não presumir regra universal; definições por operação permanecem necessárias | Pendente prospectivo |
| R18-G — congelamento/descongelamento | Procedimento e evidências técnicas permanecem pendentes | Pendente prospectivo |
| R18-H — encerramento operacional de F0-CTL-004 | DEC-F0-003 dispensou excepcionalmente Gate F0 para início da F1, sem declarar controles F0 encerrados | Não encerrado; não bloqueia a F1 já autorizada |

## 5. Relação com os controles institucionais

- M-GOV-001 adendo 1.1: aprovado documentalmente; declara que não resolve a relação de autoridade e autorização operacional e que F0-CTL-004 não está encerrado.
- REG-F0-001 §7: F0-CTL-004 trata de regras G0–G4; o registro mantém o encerramento operacional não declarado.
- F0-CTL-006: AG-04 registra distinção entre proprietário e Root e necessidade de não equiparar as autoridades.
- F0-CTL-007: commit não equivale a aprovação.
- F0-CTL-008: Gate F0 e zonas são conceitos distintos; DEC-F0-003 dispensa excepcionalmente Gate F0 apenas para início da nova F1, sem encerrar controles, autorizar F2 ou Produção.
- DEC-GOV-01 a 08: aprovadas conforme AG-07; AG-08D continua minuta não vigente e não deve ser tratada como política publicada.

## 6. Parecer atualizado de R-18

**R-18 está fechado quanto ao escopo de auditoria documental desta rodada:** as fontes oficiais e especificações já validadas pelo proprietário não serão submetidas a nova validação; a classificação G0–G4 do M-GOV-001 foi harmonizada pelo Adendo 1.2; a distinção entre zonas, gates, camadas de configuração e escopos foi preservada.

**Permanecem como controles prospectivos de execução**, sem reabrir documentos aprovados: definição operacional de titulares e limites Root/Governança, mecanismo conjunto de aprovação e autorização, segregação e exceções, Break-Glass, congelamento/descongelamento e evidências técnicas.

F0-CTL-004 não é declarado operacionalmente encerrado. Isso não revoga a DEC-F0-003 nem bloqueia a F1 já autorizada. Não há autorização automática para F2, Produção ou implementação M5.

## 7. Encaminhamento

1. Não reapresentar DEL-GOV-04 nem revalidar documentos já aprovados.
2. Considerar R18-A/B/C fechados para a auditoria documental, com base nas validações anteriores e no Adendo 1.2 publicado.
3. Tratar R18-D/E/F/G prospectivamente nos respectivos fluxos de F1, sem reabrir os documentos-base.
4. Manter F0-CTL-004 como controle operacional não encerrado, conforme DEC-F0-003.
5. PEN-011/M5 permanece aberta apenas para os resíduos operacionais e evidências explicitados na matriz de fechamento.

DEL-66 a DEL-82 preservadas. PEN-011/M5 permanece aberta. Nenhuma implementação ou concessão de permissão foi realizada.
