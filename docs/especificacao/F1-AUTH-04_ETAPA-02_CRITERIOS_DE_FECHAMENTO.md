# F1-AUTH-04 — Etapa 02: critérios de fechamento
Status: controle técnico de trabalho; não substitui documentos oficiais nem constitui homologação.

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
