# F1-AUTH-04 — Etapa 02: critérios de fechamento
Status: controle técnico de trabalho; não substitui documentos oficiais nem constitui homologação.

## PER-005 → M5-D12

Contrato mínimo aprovado em 23/12/2026 na [DEC-F1-006, § 10](DEC-F1-006_DELIBERACOES_DO_DOMINIO_M7_PEDIDOS.md#10-per-005--m5-d12). Complementa a análise histórica abaixo somente para cancelamento de item. Preservar [alçadas e segregação](REGISTRO_DELIBERACOES_ALCADAS_SEGREGACAO_PEN-010_V1.0.md#per-005--m5-d12) e [escopos por responsabilidade](REGISTRO_DELIBERACOES_ESCOPOS_PEN-011_V1.0.md#per-005--m5-d12).

| Registro | Vínculos e verificações |
|---|---|
| Solicitação | Identidade real do solicitante, Tenant, pedido, item, titularidade e, se houver representação, vínculo institucional efetivo. Exigir E0/S1 próprio ou E1/S2 restrito com necessidade operacional comprovada. |
| Autorização | Identificador único, PER-005 e instância, Tenant, solicitante, analista e autorizador. Analista e autorizador são a mesma identidade AG, distinta de quem solicitou. Verificar vínculo, perfil, concessão específica, E3/S2 atribuído, necessidade operacional, regra, versão aplicável, alçada simples e condicionada, requisitos superiores, evidências, fundamento, vigência, revogação e momento da decisão. |
| Evento de Pedidos | Identificador formal, autorização exata, pedido e item, quantidade cancelada, estado anterior e posterior, sequência, motivo, executor sistêmico, correlação, data/hora e resultado. Preservar autoria e histórico. |
| Efeito conjunto | Indicação expressa de M5-D12 na autorização, evento originador, instância da liberação, Tenant, pedido, item, reserva, linha, quantidade autorizada, produto e variação, localização e lote quando aplicáveis, estado e sequência esperados da reserva. Vincular a parcela ao cancelamento e conferir elegibilidade, saldo comprometido, separação, custódia e confirmações físicas do EST. |

Preservar DOC-013, §§ 15–16 e 35–36. Para o destino Cancelado, manter Em análise (impossibilidade ou cancelamento formal), Aprovado (cancelamento formal), Aguardando pagamento (cancelamento autorizado) e Aguardando reposição (impossibilidade definitiva). Não inferir novas transições das decisões 420–425. Cancelar um item não cancela os demais nem o pedido integral.

**Limite técnico.** A aprovação identificada por UUID nas estruturas 006, 010 e 011 pode demonstrar a associação da AG à concessão e ao contexto de reserva. Isoladamente não comprova solicitação, titularidade, efeito expresso, autorização completa nem evento de Pedidos. Não atribuir à sequência da reserva o significado de sequência do item. A origem só pode ser aceita com todos os vínculos verificados nas fontes institucionais, inclusive F2/F4 quando aplicáveis. Sem essa cadeia, manter bloqueados a efetivação CT11 e o consumo CT12. Nenhuma execução humana do cancelamento é admitida.

## M5-D12 — Contrato técnico da liberação autorizada

Registro de 23/12/2026. Base de código `6589d7d`. Aplicam-se as [deliberações 01–08 do proprietário](REGISTRO_DELIBERACOES_ALCADAS_SEGREGACAO_PEN-010_V1.0.md#m5-d12--liberar-reserva-autorizada), o [escopo E3/S2](REGISTRO_DELIBERACOES_ESCOPOS_PEN-011_V1.0.md#m5-d12), [R-11, §§ 2 e 4](ENC-M5_MATRIZ_FECHAMENTO_RESIDUOS_AUTORIDADE_SEGREGACAO_TRANSICOES_V1.0.md#r-11--reserva-liberação-e-encerramento) e as [decisões 420–425](MAPA_DE_PENDENCIAS_DO_FLUXO_DE_ESTOQUE_V1.47.md). Este contrato especifica a verificação técnica. A operação continua bloqueada.

### Origem e evidência disponível

| Hipótese | Evidência encontrada na base | Consequência para D12 |
|---|---|---|
| Cancelamento de item ou pedido e redução aprovada | Nenhum evento persistido identificado que vincule a decisão autorizada à parcela da reserva. O identificador do pedido não comprova o evento. | Exigir evento formal, autorização de origem e quantidade expressamente abrangida. Cancelar item não autoriza cancelar o pedido inteiro. |
| Entrega definitiva | As migrations 001 e 002 registram `fulfilled` em reserva e saldo. O efeito consome quantidade reservada. Não há comprovação da autorização de origem para D12 nesses registros. | Não usar o atendimento como autorização nem liberar novamente a quantidade já atendida. |
| Unidades separadas ou sob guarda externa | O inventário registra custódia no corte. Não se identificou comprovação do destino ou do retorno vinculada à parcela da reserva. | Aplicar as decisões 423 e 424. A confirmação física isolada não autoriza a liberação. |
| Outra hipótese autorizada | Nenhuma fonte adicional elegível identificada. | Ausência de fundamento ou evidência mantém a negação. |

`persistReservationTransition()` e `releaseReservedStock()` persistem efeitos. No adaptador de saldo, `validateMovementCommand()` exige textos não vazios para `actorId` e `authorizationReference`. A função `insertBalanceEvent()` não grava esses campos nem verifica se a autorização abrange D12. Os registros `reserved` e `released`, o identificador de operação e a correlação não comprovam a autorização de origem. O serviço de desenvolvimento não constitui fonte institucional. Nenhum evento encontrado permite ativar D12.

### Verificação exigida na transição protegida

**Vínculo obrigatório da origem.** A fonte persistida deve permitir verificar em conjunto o identificador e o tipo do evento formal, a operação e a autorização de origem, a identidade real autorizada, o Tenant e o efeito expresso M5-D12. Para a instância UUID de D12, comparar reserva, linha, quantidade exata, estado de origem e sequência esperada do último evento com o contexto imutável e a leitura bloqueada. A sequência da reserva não substitui o identificador do evento de origem. Guardar a distinção entre autorizador, executor e processo. Recusar a combinação de evidências de intenções distintas, mesmo quando a correlação coincidir.

**Limite da base 6589d7d.** As migrations 010 e 011 vinculam contexto e aprovação à instância. As funções da migration 018 verificam alçada e atestações. Esses vínculos não identificam qual evento de negócio autorizou exatamente a liberação. A leitura de necessidade operacional da migration 022 exige fonte S2 vigente. Nenhuma dessas verificações isoladas substitui as demais.

1. Vincular a intenção UUID, operação D12 e correlação ao evento formal e à autorização que cobre expressamente o efeito. Resolver no servidor identidade de origem, executor ou processo, Tenant, vínculo vigente, pedido, item, reserva, linha, estado e sequência esperados, quantidade exata e demais dimensões aplicáveis de E3/S2. Rejeitar evidência ausente, divergente, revogada ou fora da vigência.
2. Exigir EST expressamente autorizado para atuação humana derivada. O processo automático só pode reproduzir o efeito determinado e comprovado. Preservar as incompatibilidades por identidade real e todas as exigências superiores da origem, cumulativamente com a alçada simples e condicionada. Negar intervenção independente mesmo que as identidades estejam separadas.
3. Na mesma conexão e transação da efetivação, revalidar sob bloqueio a origem, os vínculos, as evidências, a necessidade operacional S2, o recurso e a quantidade. Conferir produto, variação, localização, lote, custódia e situação física conforme aplicabilidade. A quantidade deve ser positiva, coberta pela autorização e limitada à parcela ainda comprometida. Preservar o restante (420–421).
4. Cancelamento não gera baixa física nem apaga separação ou custódia (422). Antes de devolver unidades separadas à disponibilidade, exigir destino físico definido (423). Sob guarda externa, exigir análise e retorno físico confirmado pelo Responsável pelo Estoque antes da eventual liberação (424). A D12 não autoriza o encerramento D13 (425).
5. No ponto de efetivação, impedir duplicação e efeitos parciais sobre linha, saldo e histórico. Registrar estados, quantidades, autoria, autorização, correlação, data/hora e resultado. Em conflito, reavaliar ou negar sem efetivar. Em resultado incerto, reconciliar antes de repetir. A liberação não reduz estoque físico.

O contrato não concede PER, não habilita `requireOperationAuthorization()` e não inicia CT12. A integração CT11 na efetivação depende de fonte autorizadora verificável e dos vínculos aplicáveis de F2/F4. Permanecem abertos R-11, PEN-010, PEN-011 e a Etapa 02.

## Critérios gerais da Etapa 02

Referências: documentos mestres 000_1 a 000_4, DOC-003, DOC-016, DOC-017 e registro PEN-010 (decisões 2.3, 2.5 e 2.6). O confronto integral com os PDFs oficiais permanece pendente.

| Achado | Critério de aceitação | Evidência exigida |
| --- | --- | --- |
| AT-02-004 | Combinações de modalidades conforme operação, sem redução indevida de requisitos | Testes de combinações permitidas e negadas |
| AT-02-002 | Condições verificadas por evidência confiável; exceções com fundamento institucional próprio; ausência de definição bloqueia | Testes positivos e negativos, sem bypass |
| AT-02-005 | Regra e aprovação vinculadas ao tenant, operação, recurso, escopos, estado e limites aplicáveis | Testes de divergência e isolamento |
| AT-02-006 | Persistência e revogação verificadas; concorrência não permite reutilização ou decisão obsoleta | Testes PostgreSQL com transações concorrentes |
| AT-02-001 | Integração segura da avaliação persistida com privilégio mínimo, sem acesso direto indevido | Testes com papel da aplicação e acesso negado |
| AT-02-003 | Cobertura unitária e integrada da avaliação transacional | CI verde no commit de fechamento |

Nenhum achado está encerrado por este registro. Não liberar a função SQL à aplicação antes de comprovar a vinculação ao recurso e os controles de acesso. Não inventar limites, modalidades por operação ou fundamentos excepcionais ausentes da linha base. A segregação completa, o motor central e a integração operacional final permanecem nas etapas subsequentes; a etapa 02 deve comprovar seu contrato de evidências sem antecipar essas entregas.

## Complemento técnico de implementação — revisão de trabalho

### 1. Contrato de contexto operacional (AT-02-005)
Usar a reserva existente e sua linha como primeiro adaptador concreto. A instância UUID identifica uma intenção única, não o recurso. Persistir tenant, código da operação, reserva, linha, estado esperado, sequência do último evento, quantidade e escopos E/S aplicáveis. A quantidade deve usar NUMERIC exato; não arredondar. O contexto deve ser imutável após a primeira aprovação; alterações exigem nova instância e novas aprovações. Aprovações anteriores sem vínculo comprovado permanecem históricas e não autorizam execução.
A migração 010 fornece a base, mas ainda não comprova vínculo entre aprovação e contexto. Criar referência explícita ou associação com integridade referencial composta, sem atribuir retroativamente contexto a registros antigos. Verificar o estado e a sequência atuais da reserva e a linha sob bloqueio na mesma transação. Comparar a quantidade da intenção com a quantidade efetivamente solicitada e o saldo disponível para a transição aplicável. Não assumir que o código da operação ou o escopo informado pelo cliente seja confiável. Resolver escopos a partir do recurso e da matriz aprovada; ausência de mapeamento bloqueia. Não inventar limites institucionais.

### 2. Condições e exceções (AT-02-002)
Persistir a definição versionada da condição e sua evidência vinculada à instância e à regra. Avaliar a condição no servidor a partir dos registros pertinentes, não de booleano recebido do cliente. Exceção exige fundamento institucional identificado, autorização específica, justificativa, validade e rastreabilidade. Ausência de definição aprovada mantém a modalidade bloqueada. Não transformar exceção em bypass de segregação ou escopo. Se a linha base não definir uma modalidade aplicável, registrar a lacuna específica e manter a operação pendente.

### 3. Transação, revogação e versão (AT-02-006)
A decisão deve usar a mesma conexão e transação da leitura bloqueada do recurso. Definir ordem consistente de bloqueios para contexto, regra, aprovações, vínculos e recurso; validar revogação e vigência no ponto de efetivação. Mudança de contexto, regra, perfil, concessão ou estado exige reavaliação. Consumo da autorização deve ser atômico com a operação protegida na integração posterior; nesta etapa provar o contrato transacional em ambiente descartável. Não reutilizar aprovação para outra intenção. Tratar falha ou conflito como decisão não autorizada, sem efeitos parciais.

### 4. Combinação de requisitos (AT-02-004)
Regra principal e requisitos complementares são cumulativos. A migração 009 e evaluateCombinedAuthority constituem a base. Verificar que a consulta retorna todas as exigências da versão aplicável e que identidades distintas são contadas uma única vez. Não presumir que aprovações sejam intercambiáveis entre requisitos que tenham qualificações próprias. Quando a matriz exigir conjuntos distintos, vincular evidências ao requisito específico. Ausência de regra ou evidência necessária bloqueia.

### 5. Integração e privilégios (AT-02-001)
Manter as funções genéricas de leitura sem EXECUTE para gestoque_app. Somente uma interface específica de recurso, após validação de contexto, identidade, escopo e vigência, poderá receber privilégio mínimo. Não conceder escrita direta nas tabelas de autoridade. A etapa 02 entrega evidência de alçada; a segregação completa e o motor central permanecem nas etapas 03 e 04.

### 6. Matriz mínima de testes (AT-02-003)
| ID | Cenário | Resultado esperado |
| --- | --- | --- |
| CT01 | Contexto íntegro e aprovação vigente para a mesma instância | Evidência de alçada válida, sem autorizar isoladamente a operação |
| CT02 | Tenant, recurso, linha ou instância divergente | Negado |
| CT03 | Estado ou sequência alterados após aprovação | Negado |
| CT04 | Quantidade divergente ou acima do disponível | Negado |
| CT05 | Escopo E/S ausente ou incompatível | Negado |
| CT06 | Aprovação histórica sem contexto | Negado |
| CT07 | Dupla alçada com uma identidade ou condição não comprovada | Negado |
| CT08 | Condição aprovada e comprovada por dados persistidos | Requisito condicional satisfeito |
| CT09 | Exceção sem fundamento, expirada ou revogada | Negado |
| CT10 | Exceção com fundamento aprovado e todos os requisitos satisfeitos | Evidência válida apenas para a instância |
| CT11 | Revogação ou alteração concorrente | Sem decisão obsoleta nem efeitos parciais |
| CT12 | Reutilização concorrente da mesma autorização | No máximo uma efetivação |
| CT13 | Papel da aplicação tenta acesso direto a tabelas ou funções genéricas | Negado |
| CT14 | Combinação persistida com requisito complementar não satisfeito | Negado |

Executar testes unitários e PostgreSQL com papéis reais de CI, duas conexões para concorrência e dados descartáveis. Registrar SHA, execução CI e resultado por cenário. Testes de exceções positivas dependem de fundamento aprovado; não simular aprovação institucional inexistente.

### Sequência e saída
01 contexto (CT01–06); 02 condições/exceções (CT07–10); 03 concorrência (CT11–12); 04 combinações (CT07, CT14); 05 integração (CT13 e regressões); 06 validação integral (todos os cenários aplicáveis e confronto documental). Cada entrega exige código, commit e testes; a documentação não fecha achados. Não promover à main nem iniciar etapa 03 antes da validação da etapa 02. Homologação final permanece com o proprietário. Esta revisão define decisões técnicas de trabalho, não novas regras institucionais; os PDFs oficiais ainda precisam de confronto integral.
