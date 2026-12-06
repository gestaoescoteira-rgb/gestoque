# PEN-011 M5 — Confronto individual 552–701 v1.0
2026-12-06. DEL-78 a DEL-82 aprovadas.

Classificação candidata: OP operação/consulta de negócio; SYS processamento; CT controle transversal; SEG segurança; AUD auditoria; GOV governança; INF infraestrutura/continuidade; DADOS arquitetura de dados; ADM administração/configuração; CAT catálogo M3; PRE preços M4; ECO econômico. Referências parciais não equivalem a cobertura integral. Ações sem referência explícita exigem reconciliação com matriz do domínio responsável, não novo PER automático.

| Decisão | Título original | Encaminhamento individual candidato |
|---|---|---|
| 552 | Painel de pendências operacionais. | OP: painel transversal; J01 parcial |
| 553 | Separação por natureza. | CT: separar naturezas |
| 554 | Visibilidade conforme escopo. | SEG: filtro E/S |
| 555 | Atualização do estado das pendências. | SYS: projeção sem efeitos |
| 556 | Identificação da origem. | CT: vínculo de origem J03 |
| 557 | Histórico de acompanhamento. | OP: histórico J01/J07 parcial |
| 558 | Alertas por condição objetiva. | SYS: regras de alerta |
| 559 | Destinatários autorizados. | SEG: destinatários autorizados |
| 560 | Registro de envio. | SYS: trilha de envio |
| 561 | Falha de entrega da notificação. | SYS: falha sem efeito |
| 562 | Reenvio controlado. | OP: reenvio específico pendente |
| 563 | Reconhecimento de alerta. | OP: reconhecimento específico pendente |
| 564 | Critérios de prioridade. | GOV: critérios de prioridade |
| 565 | Pendências críticas. | SYS: destacar criticidade |
| 566 | Responsável pelo acompanhamento. | OP: designação I06 parcial |
| 567 | Encaminhamento entre responsáveis. | OP: encaminhamento I05 parcial |
| 568 | Pendência sem responsável. | SYS: sem inferência |
| 569 | Pendência sem resolução. | SYS: manter aberto |
| 570 | Registro de indisponibilidade. | INF: registro indisponibilidade |
| 571 | Separação entre falha técnica e evento de negócio. | CT: separar falha de negócio |
| 572 | Operação com resultado desconhecido. | SYS: resultado desconhecido G13 parcial |
| 573 | Retomada após indisponibilidade. | INF: retomada G15 parcial |
| 574 | Procedimento excepcional. | GOV: procedimento excepcional |
| 575 | Proibição de regularização informal. | CT: vedar regularização informal |
| 576 | Critérios de encerramento. | GOV: critérios encerramento |
| 577 | Encerramento parcial. | OP: resolução parcial pendente |
| 578 | Reabertura por inconsistência. | OP: reabertura pendente |
| 579 | Indicadores de pendências. | OP: indicadores autorizados |
| 580 | Revisão de pendências críticas. | OP: revisão crítica pendente |
| 581 | Conciliação do monitoramento. | CT: conciliar painel e eventos |
| 582 | Identidade persistente dos registros. | DADOS: identidade persistente |
| 583 | Integridade dos vínculos. | DADOS: vínculos válidos |
| 584 | Referências inexistentes. | CT: bloquear referência inválida |
| 585 | Preservação de origem. | DADOS: origem |
| 586 | Integridade temporal. | DADOS: tempos distintos |
| 587 | Histórico cadastral. | CAT: histórico cadastral |
| 588 | Imutabilidade dos eventos confirmados. | CT: imutabilidade G02/G11 |
| 589 | Separação de rascunho e efetivação. | CT: rascunho sem efeito |
| 590 | Cancelamento antes da efetivação. | OP: cancelamento contextual A04/A05/G09 |
| 591 | Correção após efetivação. | OP: correção G02/G07/G10–12 |
| 592 | Proteção contra exclusão em cascata. | DADOS: impedir cascata |
| 593 | Retenção de registros. | GOV: retenção |
| 594 | Validação de contexto no servidor. | SEG: servidor |
| 595 | Autorização por operação. | SEG: autorização por ação |
| 596 | Revalidação na efetivação. | SEG: revalidar efetivação |
| 597 | Alteração de contexto. | SEG: revalidar contexto |
| 598 | Acesso negado rastreável. | AUD: recusa rastreável |
| 599 | Proteção contra acesso cruzado. | SEG: isolamento |
| 600 | Integridade de operações simultâneas. | DADOS: concorrência |
| 601 | Validação final de disponibilidade. | CT: disponibilidade final B02 |
| 602 | Atomicidade de operações relacionadas. | DADOS: atomicidade |
| 603 | Detecção de conflito. | SYS: conflito controlado |
| 604 | Prevenção de duplicidade. | SYS: idempotência |
| 605 | Reconciliação após falha. | SYS: reconciliar G16 parcial |
| 606 | Registro de ações relevantes. | AUD: eventos relevantes |
| 607 | Separação entre auditoria e estado operacional. | AUD: independência |
| 608 | Identificação do agente. | AUD: agente humano/técnico |
| 609 | Integridade da trilha de auditoria. | AUD: integridade trilha |
| 610 | Revisão de acessos e ações críticas. | AUD: revisão autorizada J10 parcial |
| 611 | Conciliação de integridade. | CT: conciliação integral |
| 612 | Política de continuidade. | GOV: política continuidade |
| 613 | Classificação de incidentes de continuidade. | INF: classificar incidente |
| 614 | Serviços essenciais. | OP: serviços essenciais |
| 615 | Responsáveis pela continuidade. | GOV: responsáveis e alçadas |
| 616 | Registro do incidente. | INF: registro incidente |
| 617 | Comunicação institucional. | INF: comunicação |
| 618 | Política de cópias de segurança. | INF: política backup |
| 619 | Separação das cópias de segurança. | INF: isolamento backup |
| 620 | Identificação das cópias. | INF: identificação backup |
| 621 | Verificação de integridade. | INF: verificar integridade |
| 622 | Teste de restauração. | INF: testar restauração |
| 623 | Histórico de restaurações. | INF: histórico restauração |
| 624 | Restauração controlada. | GOV: autorização restauração |
| 625 | Preservação do estado anterior. | INF: preservar estado anterior |
| 626 | Identificação de lacunas temporais. | INF: lacunas temporais |
| 627 | Reconciliação pós-restauração. | OP: conciliação multidomínio G16 parcial |
| 628 | Dados conflitantes. | DADOS: conflito sem sobrescrita |
| 629 | Recuperação parcial. | INF: recuperação parcial |
| 630 | Autorização de contingência. | GOV: autorização contingência |
| 631 | Registro externo provisório. | OP: registro provisório |
| 632 | Proibição de saldo paralelo oficial. | CT: vedar saldo paralelo |
| 633 | Numeração e rastreabilidade provisória. | DADOS: identidade provisória |
| 634 | Limites da contingência. | GOV: limites contingência |
| 635 | Encerramento da contingência. | OP: conciliar e encerrar |
| 636 | Verificação prévia à retomada. | INF: verificar retomada |
| 637 | Retomada por etapas. | INF: retomada gradual |
| 638 | Bloqueio preventivo de operações. | SEG: bloqueio preventivo |
| 639 | Aprovação da retomada. | GOV: autorização retomada |
| 640 | Avaliação posterior ao incidente. | GOV: avaliação posterior |
| 641 | Conciliação final da continuidade. | CT: conciliação final |
| 642 | Configurações próprias por Tenant. | ADM: parâmetros por Tenant |
| 643 | Separação entre configuração e operação. | CT: separar configuração/evento |
| 644 | Valores institucionais e valores do Tenant. | GOV: limites institucionais |
| 645 | Valores padrão. | ADM: padrões autorizados |
| 646 | Ausência de configuração obrigatória. | CT: bloquear configuração ausente |
| 647 | Escopo da configuração. | ADM: escopo parâmetro |
| 648 | Identidade da configuração. | DADOS: identidade configuração |
| 649 | Versão da configuração. | DADOS: versionamento |
| 650 | Vigência inicial. | ADM: vigência inicial |
| 651 | Encerramento de vigência. | ADM: fim vigência |
| 652 | Alteração prospectiva. | CT: prospectividade |
| 653 | Alteração programada. | ADM: programar mudança |
| 654 | Configurações incompatíveis. | CT: impedir conflito |
| 655 | Validação antes da ativação. | CT: validar ativação |
| 656 | Dependências entre parâmetros. | CT: validar dependências |
| 657 | Alteração com operações em andamento. | ADM: analisar impacto |
| 658 | Preservação das operações existentes. | CT: preservar operações abertas |
| 659 | Aplicação da versão vigente. | DADOS: versão aplicada |
| 660 | Rejeição de configuração inválida. | CT: rejeitar inválida |
| 661 | Simulação prévia. | ADM: simular sem efeitos |
| 662 | Registro da alteração. | AUD: registrar mudança |
| 663 | Autorização da mudança. | GOV: autorização mudança |
| 664 | Segregação de responsabilidades. | GOV: segregação crítica |
| 665 | Histórico consultável. | ADM: consultar histórico |
| 666 | Restauração de configuração anterior. | ADM: reativar com nova vigência |
| 667 | Desativação de configuração. | ADM: desativar preservando histórico |
| 668 | Identificação de configurações divergentes. | SYS: detectar divergência |
| 669 | Monitoramento de mudanças críticas. | ADM: monitorar alterações |
| 670 | Revisão periódica. | ADM: revisão periódica |
| 671 | Conciliação das configurações aplicadas. | CT: conciliar versão aplicada |
| 672 | Identidade própria do produto. | CAT: identidade produto |
| 673 | Separação entre produto e variação. | CAT: separar produto/variação |
| 674 | Identidade da variação. | CAT: identidade variação |
| 675 | Composição da variação. | CAT: composição atributos |
| 676 | Integridade dos atributos. | CAT: domínio atributos |
| 677 | Variação comercializável. | CT: saldo por variação B01 |
| 678 | Estados cadastrais do produto. | CAT: estados cadastrais |
| 679 | Ativação controlada. | CAT: ativação |
| 680 | Inativação sem perda histórica. | CAT: inativação |
| 681 | Descontinuação comercial. | CAT: descontinuação |
| 682 | Arquivamento. | CAT: arquivamento |
| 683 | Reativação controlada. | CAT: reativação |
| 684 | Alteração de descrição. | CAT: descrição histórica |
| 685 | Alteração de atributos. | CAT: alteração atributos |
| 686 | Alteração de categoria. | CAT: categoria |
| 687 | Alteração de unidade. | CAT: unidade sem conversão automática |
| 688 | Alteração de composição. | CAT: nova identidade/substituição |
| 689 | Produto substituto. | CAT: substituto sem transferência |
| 690 | Elegibilidade para aquisição. | CT: elegibilidade aquisição A02 |
| 691 | Elegibilidade para comercialização. | CT: elegibilidade comercial M6/M7 |
| 692 | Produto sem comercialização. | CAT: produto sem preço |
| 693 | Produto sem aquisição convencional. | OP: origem real A17/F06 |
| 694 | Alteração de preço. | PRE: histórico preço M4 |
| 695 | Alteração de custo. | ECO: custo médio preservado |
| 696 | Histórico integral do produto. | CAT: histórico integral |
| 697 | Responsável pela alteração. | AUD: autoria cadastral |
| 698 | Validação de referências. | CT: validar referências |
| 699 | Bloqueio de alteração incompatível. | CT: bloquear alteração incompatível |
| 700 | Revisão cadastral periódica. | CAT: revisão periódica |
| 701 | Conciliação cadastral e patrimonial. | CT: conciliar cadastro e patrimônio |

## Parecer
150 decisões lidas e classificadas individualmente; cobertura integral da matriz não demonstrada. Manter M5 aberto: reconciliar 144 referências individualmente, resolver ações de acompanhamento sem referência, verificar decisões anteriores e PDFs oficiais, atribuir responsáveis e rastrear requisitos nos módulos destinatários. PEN-010/011/002 e IMPL-044 abertas. Sem implementação.

Fontes: Mapa v1.47 §§8.17–8.26; matriz M5 v1.0; DOC-009/016/022/025/033 (TXT apoio); quatro mestres RTF (apoio); backlog F1. Classificação é proposta, não alteração das decisões originais.
