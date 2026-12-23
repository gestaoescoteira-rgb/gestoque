# PEN-011 — M5 — Matriz candidata consolidada v1.0

Atualização de 23/12/2026 à v1.0. Somente a linha D12 recebeu aprovação específica. O par EST/processo e E3/S2, antes candidato, passa a observar as [oito deliberações do proprietário](REGISTRO_DELIBERACOES_ALCADAS_SEGREGACAO_PEN-010_V1.0.md#m5-d12--liberar-reserva-autorizada) e o [escopo aprovado](REGISTRO_DELIBERACOES_ESCOPOS_PEN-011_V1.0.md#m5-d12). A matriz geral continua candidata.

2026-12-06. DEL-66 a DEL-77 aprovadas. Preservar DEL-59 a DEL-65 e AUD-01 a 04.

DEL-66 a 74: grupos B a J conforme tabela. DEL-75: reconciliação intermodular. DEL-76: 24 critérios complementares. DEL-77: consolidação preliminar, sem encerramento.

## M5-A (20 referências, registro anterior preservado)
# PEN-011 — M5-A — Escopos por operação v1.0
Data: 2026-12-06. DEL-59 a DEL-65 aprovadas pelo proprietário.

DEL-59: E3/S2 candidato nas vinte operações AUD-02. DEL-60: restrições complementares por Tenant, grupo/seção, localização, produto, variação, lote, inventário, custódia, pedido e Associado quando aplicáveis. DEL-61: E3/S3/AT não concedem autoridade patrimonial irrestrita. DEL-62: grupos M5-A a J. DEL-63: compatibilidade candidata, sem concessão. DEL-64: preservar dez lacunas PER, nove relações condicionais e oito lacunas documentais. DEL-65: dezesseis critérios de aceite.

| Nº | Operação | Principal | Complementar | E/S candidato |
|---|---|---|---|---|
| 1 | Consultar aquisição | EST | FIN, AG | E3/S2 |
| 2 | Registrar aquisição | EST | AG | E3/S2 |
| 3 | Complementar aquisição | EST | FIN, AG conforme dados | E3/S2 |
| 4 | Autorizar cancelamento de aquisição | AG | FIN se efeitos financeiros | E3/S2 |
| 5 | Efetivar cancelamento de aquisição | EST | FIN quanto aos efeitos financeiros | E3/S2 |
| 6 | Consultar recebimento | EST | AG, FIN | E3/S2 |
| 7 | Registrar chegada física | EST | — | E3/S2 |
| 8 | Realizar conferência | EST | — | E3/S2 |
| 9 | Registrar divergência | EST | — | E3/S2 |
| 10 | Analisar divergência | EST | FIN, AG | E3/S2 |
| 11 | Autorizar resolução de divergência | AG | FIN, EST conforme natureza | E3/S2 |
| 12 | Realizar reconferência | EST | — | E3/S2 |
| 13 | Validar recebimento | EST | — | E3/S2 |
| 14 | Efetivar entrada no estoque | EST | — | E3/S2 |
| 15 | Autorizar cancelamento de recebimento | AG | FIN quando aplicável | E3/S2 |
| 16 | Efetivar cancelamento de recebimento | EST | FIN quanto aos efeitos financeiros | E3/S2 |
| 17 | Registrar doação | EST | AG | E3/S2 |
| 18 | Autorizar entrada por doação | AG | EST, FIN quando aplicável | E3/S2 |
| 19 | Consultar documentos e evidências | EST | FIN, AG | E3/S2 |
| 20 | Consultar histórico operacional | EST | FIN, AG | E3/S2 |

Grupos: A aquisição/recebimento; B saldos/movimentações; C localizações/transferências; D reservas/alocações; E guarda/custódia; F inventário/conciliação; G ajustes/correções; H perdas/danos/devoluções; I ocorrências/investigações; J histórico/rastreabilidade. E3/S2 referência, D E1/E2/E3 contextual, J S3 condicionado. Compatibilidade candidata: consulta CS/EST/AG/AT; movimentação e transferência EST/AG; inventário EST/AG/AT; ajustes e perdas EST/FIN/AG; histórico EST/FIN/AG/AT, sempre por capacidade específica. FIN sem autoridade física automática, AT sem autoridade patrimonial automática. Preservar AUD-01 a 04 e PER-006/007/008/023/024/025/026, fronteiras PER-020/037.


## M5-B a J (124 referências)
| ID | Operação | Perfil candidato | E/S candidato |
|---|---|---|---|
| M5-B01 | Consultar saldo físico | EST | E3/S2 |
| M5-B02 | Consultar saldo disponível | EST/CS | E2–E3/S2 |
| M5-B03 | Consultar quantidade comprometida | EST | E3/S2 |
| M5-B04 | Consultar quantidade bloqueada | EST | E3/S2 |
| M5-B05 | Consultar estoque em trânsito | EST | E3/S2 |
| M5-B06 | Registrar movimentação de entrada | EST | E3/S2 |
| M5-B07 | Registrar movimentação de saída | EST | E3/S2 |
| M5-B08 | Solicitar bloqueio operacional | EST | E3/S2 |
| M5-B09 | Autorizar bloqueio | AG* | E3/S2 |
| M5-B10 | Efetivar bloqueio autorizado | EST | E3/S2 |
| M5-B11 | Autorizar desbloqueio | AG* | E3/S2 |
| M5-B12 | Efetivar desbloqueio autorizado | EST | E3/S2 |
| M5-C01 | Consultar localizações | EST/AG | E3/S2 |
| M5-C02 | Cadastrar localização | AG/AT | E3/S2 |
| M5-C03 | Alterar localização | AG/AT | E3/S2 |
| M5-C04 | Inativar localização | AG/AT | E3/S2 |
| M5-C05 | Solicitar transferência | EST | E3/S2 |
| M5-C06 | Autorizar transferência | AG* | E3/S2 |
| M5-C07 | Registrar saída da origem | EST | E3/S2 |
| M5-C08 | Consultar transferência em trânsito | EST | E3/S2 |
| M5-C09 | Confirmar recebimento no destino | EST | E3/S2 |
| M5-C10 | Confirmar recebimento parcial | EST | E3/S2 |
| M5-C11 | Registrar divergência de transferência | EST | E3/S2 |
| M5-C12 | Autorizar resolução da divergência | AG* | E3/S2 |
| M5-C13 | Efetivar resolução autorizada | EST | E3/S2 |
| M5-C14 | Encerrar transferência | EST | E3/S2 |
| M5-D01 | Consultar reserva vinculada | SOL/CS/EST | E1–E3/S1 ou S2 |
| M5-D02 | Solicitar reserva | SOL/CS | E0–E2/S1 |
| M5-D03 | Efetivar reserva autorizada | EST/processo | E3/S2 |
| M5-D04 | Consultar fila de atendimento | EST | E3/S2 |
| M5-D05 | Alocar unidades ao pedido | EST | E3/S2 |
| M5-D06 | Realocar unidades | EST | E3/S2 |
| M5-D07 | Solicitar substituição | EST | E3/S2 |
| M5-D08 | Autorizar substituição | Autoridade pendente | Contextual/S2 |
| M5-D09 | Registrar atendimento parcial | EST | E3/S2 |
| M5-D10 | Solicitar reprogramação | SOL/CS/EST | Contextual/S1 ou S2 |
| M5-D11 | Autorizar reprogramação | Autoridade pendente | Contextual/S2 |
| M5-D12 | Liberar reserva autorizada | EST expressamente autorizado ou processo sem autoridade própria, limitado ao efeito autorizado. Intervenção independente bloqueada. | E3/S2 aprovado para D12 |
| M5-D13 | Encerrar reserva | EST/processo | E3/S2 |
| M5-D14 | Consultar histórico da reserva | EST/AG | E3/S2 |
| M5-E01 | Solicitar guarda temporária | Autoridade contextual | Contextual/S2 |
| M5-E02 | Autorizar guarda temporária | AG* | E3/S2 |
| M5-E03 | Registrar transferência para guarda | EST | E3/S2 |
| M5-E04 | Identificar custodiante | EST | E3/S2 |
| M5-E05 | Registrar confirmação de custódia | Custodiante autorizado | Contextual/S2 |
| M5-E06 | Consultar materiais sob guarda | EST/AG | E3/S2 |
| M5-E07 | Acompanhar situação da guarda | EST | E3/S2 |
| M5-E08 | Solicitar retorno físico | EST | E3/S2 |
| M5-E09 | Confirmar retorno físico | EST | E3/S2 |
| M5-E10 | Avaliar condição do material retornado | EST | E3/S2 |
| M5-E11 | Registrar ocorrência durante a guarda | EST/custodiante autorizado | Contextual/S2 |
| M5-E12 | Encerrar guarda temporária | EST | E3/S2 |
| M5-F01 | Consultar inventários | EST/AG | E3/S2 |
| M5-F02 | Solicitar abertura de inventário | EST | E3/S2 |
| M5-F03 | Autorizar abertura | AG* | E3/S2 |
| M5-F04 | Definir abrangência do inventário | EST/AG | E3/S2 |
| M5-F05 | Designar responsáveis pela contagem | AG* | E3/S2 |
| M5-F06 | Efetivar abertura e corte | EST/processo | E3/S2 |
| M5-F07 | Registrar contagem física | Identidade designada | Contextual/S2 |
| M5-F08 | Registrar evidência de custódia externa | Identidade designada | Contextual/S2 |
| M5-F09 | Registrar divergência | EST | E3/S2 |
| M5-F10 | Analisar divergência | EST | E3/S2 |
| M5-F11 | Determinar recontagem | Autoridade pendente | E3/S2 |
| M5-F12 | Registrar recontagem | Identidade designada | Contextual/S2 |
| M5-F13 | Realizar conciliação de estoque | EST | E3/S2 |
| M5-F14 | Solicitar ajuste decorrente | EST | E3/S2 |
| M5-F15 | Validar resultado do inventário | AG* | E3/S2 |
| M5-F16 | Encerrar inventário | Autoridade pendente | E3/S2 |
| M5-G01 | Solicitar ajuste | EST | E3/S2 |
| M5-G02 | Solicitar correção de movimento | EST | E3/S2 |
| M5-G03 | Classificar natureza da correção | EST | E3/S2 |
| M5-G04 | Analisar dependências | EST/FIN | E3/S2 |
| M5-G05 | Complementar evidências | EST | E3/S2 |
| M5-G06 | Autorizar ajuste | AG* | E3/S2 |
| M5-G07 | Autorizar correção | AG* | E3/S2 |
| M5-G08 | Rejeitar solicitação | Autoridade designada | E3/S2 |
| M5-G09 | Autorizar cancelamento da solicitação | Autoridade designada | E3/S2 |
| M5-G10 | Efetivar ajuste autorizado | EST | E3/S2 |
| M5-G11 | Efetivar reversão física autorizada | EST | E3/S2 |
| M5-G12 | Efetivar compensação autorizada | EST | E3/S2 |
| M5-G13 | Registrar falha de efetivação | EST/processo | E3/S2 |
| M5-G14 | Autorizar intervenção ou retomada | Autoridade pendente | E3/S2 |
| M5-G15 | Efetivar retomada autorizada | EST/processo | E3/S2 |
| M5-G16 | Realizar reconciliação posterior | EST/FIN | E3/S2 |
| M5-G17 | Encerrar tratamento corretivo | Autoridade pendente | E3/S2 |
| M5-G18 | Solicitar reapreciação | EST/AG | E3/S2 |
| M5-H01 | Registrar dano ou avaria | EST | E3/S2 |
| M5-H02 | Registrar suspeita de perda | EST | E3/S2 |
| M5-H03 | Avaliar condição do material | EST | E3/S2 |
| M5-H04 | Solicitar tratamento patrimonial | EST | E3/S2 |
| M5-H05 | Autorizar tratamento de dano | AG* | E3/S2 |
| M5-H06 | Formalizar processo de perda | EST/AG | E3/S2 |
| M5-H07 | Autorizar baixa por perda | Autoridade designada | E3/S2 |
| M5-H08 | Efetivar baixa por perda | EST sob dupla custódia | E3/S2 |
| M5-H09 | Solicitar devolução a fornecedor | EST | E3/S2 |
| M5-H10 | Autorizar devolução a fornecedor | AG* | E3/S2 |
| M5-H11 | Bloquear itens destinados à devolução | EST | E3/S2 |
| M5-H12 | Confirmar saída física da devolução | EST | E3/S2 |
| M5-H13 | Registrar recebimento de produto devolvido | EST | E3/S2 |
| M5-H14 | Avaliar produto devolvido | EST | E3/S2 |
| M5-H15 | Autorizar reintegração ou outro destino | Autoridade pendente | E3/S2 |
| M5-H16 | Efetivar destinação autorizada | EST | E3/S2 |
| M5-I01 | Registrar ocorrência | Identidade autorizada | Contextual/S2 |
| M5-I02 | Anexar evidências | Identidade autorizada | Contextual/S2 |
| M5-I03 | Realizar triagem | EST/AG | E3/S2 |
| M5-I04 | Classificar gravidade e prioridade | Autoridade designada | E3/S2 |
| M5-I05 | Encaminhar ocorrência | EST/AG | E3/S2 |
| M5-I06 | Designar responsável pela investigação | AG* | E3/S2 |
| M5-I07 | Realizar diligências | Identidade designada | Contextual/S2 |
| M5-I08 | Registrar conclusão da investigação | Identidade designada | Contextual/S2 |
| M5-I09 | Autorizar encaminhamento corretivo | AG* | E3/S2 |
| M5-I10 | Acompanhar ações corretivas | EST/AG | E3/S2 |
| M5-I11 | Verificar eficácia das ações | Identidade designada | Contextual/S2 |
| M5-I12 | Encerrar ocorrência | Autoridade pendente | E3/S2 |
| M5-J01 | Consultar histórico de movimentações | EST/AG | E3/S2 |
| M5-J02 | Consultar saldo histórico | EST/AG | E3/S2 |
| M5-J03 | Consultar cadeia de eventos de origem | EST/AG | E3/S2 |
| M5-J04 | Consultar histórico de transferências | EST/AG | E3/S2 |
| M5-J05 | Consultar histórico de inventários | EST/AG | E3/S2 |
| M5-J06 | Consultar histórico de correções | EST/AG | E3/S2 |
| M5-J07 | Consultar evidências operacionais | EST/AG | E3/S2 |
| M5-J08 | Consultar histórico de autorizações | Autoridade designada | E3/S2–S3 |
| M5-J09 | Exportar informações operacionais | Autoridade designada | E3/S2–S3 |
| M5-J10 | Consultar trilha de auditoria | Identidade com PER-037 | Expressamente atribuído |

AG* e autoridades designadas/pendentes não são concessões; FIN somente efeitos próprios. Custodiante não é novo perfil. S3 condicionado. Preservar dupla custódia EST e diretor na perda; não equiparar diretor a perfil. E/S e PER independentes. 144 referências, não 144 capacidades únicas.

## Reconciliação candidata
- A14/B06: mesma capacidade de entrada; A14 é contexto de recebimento, B06 referência genérica; não duplicar movimento ou PER.
- C07/C09/C10 e E03/E09: transferência e retorno reutilizam eventos de movimentação; confirmar parcial é variante contextual, não duplicar saldo.
- D02/D10: solicitação no domínio Pedidos (M7), efeito de reserva em Estoque; D03/D12/D13 podem ser transições sistêmicas, não concessão humana automática.
- F14/G01: solicitação de ajuste contextualizada por inventário; G10 efetiva, F15 não autoriza ajuste.
- E11/I01/H01: ocorrência e dano vinculados; não presumir identidade de todas as ações; I09 encaminha, G/H autorizam efeitos próprios.
- H11/B10: bloqueio contextual de devolução; H12/B07: saída contextual; H13/B06: entrada somente quando fato físico e destino autorizados.
- J10: consulta de auditoria institucional PER-037, não histórico operacional; J09 exportação independente.
- M3 identidade cadastral; M4 preço; financeiro e econômico efeitos próprios; separação/entrega e baixa vinculadas, sem duplicar autorização.
- F6, D3/D12/D13, G13/G15: transições possíveis, mecanismo pendente. Não criar PER para processo automático.
- Não fixar número de capacidades únicas antes da reconciliação individual e validação dos módulos consumidores.

## Lacunas adicionais de cobertura
Mapa v1.47 contém decisões 552–581 monitoramento/exceções, 582–611 integridade/concorrência, 612–641 continuidade/contingência, 642–671 configurações/políticas, 672–701 catálogo. Não presumir cobertura pelas 144 referências; encaminhar a governança e módulos correspondentes. Confronto por decisão ainda pendente.

## Aceite conceitual

CT-M5-001: Consulta autorizada: elegível

CT-M5-002: Outro Tenant: bloquear

CT-M5-003: Localização não autorizada: bloquear

CT-M5-004: Entrada com consulta apenas: bloquear

CT-M5-005: Entrada antes de validação: bloquear

CT-M5-006: Ajuste automático por divergência: bloquear

CT-M5-007: Cancelamento pelo próprio autorizador/executor: bloquear

CT-M5-008: Doação sem autorização: bloquear

CT-M5-009: FIN altera quantidade sem autorização: bloquear

CT-M5-010: Custo via PER-006: proteger

CT-M5-011: AT movimenta sem autorização: bloquear

CT-M5-012: Variação incorreta: bloquear

CT-M5-013: Edição direta de movimento confirmado: bloquear

CT-M5-014: Alçada indefinida: bloquear

CT-M5-015: Segregação obrigatória ausente: bloquear

CT-M5-016: Escopo obrigatório inválido: bloquear

CT-M5-017: Consulta sem permissão: bloquear

CT-M5-018: Bloqueio como baixa: bloquear

CT-M5-019: Transferência entre Tenants: bloquear

CT-M5-020: Destino não autorizado: bloquear

CT-M5-021: Trânsito duplicado: bloquear

CT-M5-022: Recebimento parcial: remanescente em trânsito

CT-M5-023: Reserva sem fundamento: bloquear

CT-M5-024: Representante não autorizado: bloquear

CT-M5-025: Guarda como baixa: bloquear

CT-M5-026: Retorno não confirmado: sem retorno presumido

CT-M5-027: Inventário fora do escopo: bloquear

CT-M5-028: Custódia externa omitida: inconsistência

CT-M5-029: Divergência altera saldo: bloquear

CT-M5-030: Ajuste sem autorização: bloquear

CT-M5-031: Correção apaga original: bloquear

CT-M5-032: Excesso de correção: bloquear

CT-M5-033: Retentativa duplica movimento: bloquear

CT-M5-034: Perda sem processo: bloquear

CT-M5-035: Perda sem dupla custódia: bloquear

CT-M5-036: Devolução apaga recebimento: bloquear

CT-M5-037: Investigação gera ajuste: bloquear

CT-M5-038: Histórico concede auditoria: bloquear

CT-M5-039: Exportação sem autorização: bloquear

CT-M5-040: Custo por permissão operacional: proteger

Referências: Mapa v1.47 decisões 72–139 e seções 8.9–8.25; MAT-036 v1.6; AUD-01 a 04; mestres RTF de apoio; DOC-015/021–026 (referências anteriores). PDFs oficiais e confronto individual integral pendentes. PEN-010/011/002 e IMPL-044 não encerradas. Sem implementação.
