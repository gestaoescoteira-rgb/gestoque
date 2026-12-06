# ENC-M5 — DEL-80 — Confronto complementar 672–701 v1.0

Data: 2026-12-06. Complementa PEN-011_M5_CONFRONTO_552_A_701_V1.0 e os confrontos DEL-80 552–581, 582–611, 612–641 e 642–671. Classificação candidata: F = fundamento documental identificado; P = cobertura parcial, dependência ou critério operacional ainda não demonstrado; L = lacuna sem fundamento identificado. Não constitui homologação, implementação nem criação de PER.

## 1. Fontes confrontadas

- 000_1 a 000_4, lidos em RTF, com ressalva de equivalência integral PDF↔RTF ainda não certificada;
- DOC-020 — Arquitetura de Catálogo, Produtos, Preços e Histórico Comercial (TXT auxiliar no repositório);
- DOC-022 — Arquitetura de Aquisição, Recebimento e Movimentação de Estoque (TXT auxiliar);
- DOC-028 — Arquitetura de Identificadores, Referências e Rastreabilidade entre Sistemas (TXT auxiliar);
- DEC-F1-009 — Deliberações do Domínio M3 — Catálogo;
- DOC-020_HARMONIZACAO_CADASTRAL_M3_REVISAO_DE_TRABALHO_V0.1.md;
- MAT-036_REVISAO_DE_TRABALHO_V1.6.md;
- PEN-011_M5_CONFRONTO_552_A_701_V1.0.md.

**Limite de fonte:** DOC-020 declara a ESP-M3-ATR-001 v1.0 aprovada em 2026-12-05 e vigente, mas o arquivo próprio da ESP-M3-ATR-001 não foi localizado na árvore Git consultada nesta etapa. A afirmação é, portanto, uma referência documental encontrada em DOC-020/MAT-036, não inspeção direta da especificação. Não atribuir cobertura integral aos atributos sem recuperar o artefato.

## 2. Confronto individual

| DEC | Objeto | Evidência identificada | Classe | Residual / destino candidato |
|---|---|---|---|---|
|672|Identidade própria do produto|DEC-F1-009 §18; MAT-036 v1.6 §M3; DOC-020|F|Validar critérios técnicos de unicidade e duplicidade no artefato de atributos e especificação vigente|
|673|Separação entre produto e variação|DEC-F1-009 §14; DOC-020 harmonização §2; MAT-036 §M3|F|Manter entidades distintas e vínculo explícito; não fundir cadastros|
|674|Identidade da variação|DEC-F1-009 §14; MAT-036 §10.1|F|Confirmar formato técnico/identificador persistente no documento de implementação|
|675|Composição da variação|DOC-020 §1255–1259; MAT-036 §10.1; referência à ESP-M3-ATR-001|P|Recuperar e confrontar diretamente ESP-M3-ATR-001 v1.0, famílias, atributos e combinações|
|676|Integridade dos atributos|DOC-020 §1255–1259; DEC-F1-009 §14|P|Verificar domínios, formatos, obrigatoriedade e validação contra ESP-M3-ATR-001; arquivo da ESP não localizado|
|677|Variação comercializável|DEC-F1-009 §14; MAT-036 §M3; PEN-011 B01|F|A confirmação de comercializabilidade não define por si só elegibilidade comercial, preço ou alçada|
|678|Estados cadastrais do produto|MAT-036 §M3; DEC-F1-009 §4 e §6|F|Estados identificados: elaboração, ativo, inativo, descontinuado e arquivado; transições completas permanecem dependentes|
|679|Ativação controlada|MAT-036 §M3 e restrições operacionais|P|Ação de ativar exige permissão expressa distinta de editar; catálogo/alçada e condições por estado não estão completos|
|680|Inativação sem perda histórica|DOC-022 RE-013; MAT-036 §M3|F|Preservar pedidos, saldos, reservas e referências; critérios de bloqueio operacional dependem de detalhamento|
|681|Descontinuação comercial|DOC-022 §27; MAT-036 §M3|F|Não excluir produto com histórico; definir critérios e efeitos por operação no destino|
|682|Arquivamento|MAT-036 §M3 lista estado arquivado|P|Critérios de entrada/saída, bloqueios e efeitos sobre referências não demonstrados integralmente|
|683|Reativação controlada|DEC-F1-009 §4; MAT-036 §M3|P|Requer validação e compatibilidade; não restaura automaticamente condições ou autorizações; transições e alçada pendentes|
|684|Alteração de descrição|MAT-036 §M3: não cria produto novo automaticamente|F|Preservar versões e histórico da descrição; sem reinterpretação retroativa|
|685|Alteração de atributos|DEC-F1-009 §14; MAT-036 §10.1|P|Atributos identificadores e não identificadores devem ser distinguidos; impacto histórico e validação dependem da ESP|
|686|Alteração de categoria|DEC-F1-009 §13; DOC-020 harmonização §3; MAT-036 §M3|F|Preservar referências e verificar compatibilidade; hierarquia e alçada ainda condicionadas|
|687|Alteração de unidade|DEC-F1-009 §19; DOC-020 harmonização §5|P|Unidade não é identidade; conversões explícitas por produto; validar versionamento, vigência, precisão e efeitos nas operações|
|688|Alteração de composição|DEC-F1-009 §14; DOC-020 harmonização §2|F|Alteração material exige nova identidade ou substituição formal, preservando histórico|
|689|Produto substituto|DEC-F1-009 §14 e princípios de preservação; DOC-020 harmonização §2|P|Substituição não transfere automaticamente saldo, histórico, reservas ou obrigações; critérios operacionais específicos precisam ser comprovados|
|690|Elegibilidade para aquisição|DEC-F1-009 §15; PEN-011 referência A02|P|Critérios por origem e operação de aquisição permanecem dependentes de A02 e do processo destinatário|
|691|Elegibilidade para comercialização|DEC-F1-009 §15; MAT-036 §M3|P|Depende de estado, variação, condições comerciais e configurações válidas; critérios M6/M7 devem ser verificados|
|692|Produto sem comercialização|DEC-F1-009 §15; DOC-020|P|Não inferir preço ou elegibilidade comercial por existência cadastral; tratamento sem preço precisa de regra explícita|
|693|Produto sem aquisição convencional|DEC-F1-009 §15; referências A17/F06|P|Origem real deve ser registrada; efeitos de doação, transferência ou outra origem exigem validação no processo de entrada|
|694|Alteração de preço|DEC-F1-009 §16; referência M4/DOC-020|P|Histórico e vigência de preço preservados; alçadas e critérios comerciais não são definidos por esta decisão|
|695|Alteração de custo|DEC-F1-009 §16; DOC-022 e princípios de custo médio|P|Preservar custo médio e histórico patrimonial; metodologia e autorização de ajustes não são definidas aqui|
|696|Histórico integral do produto|DEC-F1-009 §17; DOC-020|F|Manter vínculos cadastrais e referências históricas, sem sobrescrita destrutiva|
|697|Responsável pela alteração|DEC-F1-009 §17; MAT-036 e controles de auditoria|P|Registrar identidade, data e autoria; catálogo de permissões, alçadas e segregação permanecem pendentes|
|698|Validação de referências|DOC-028; DOC-020 harmonização §2; DEC-F1-009 §17|P|Definir validações referenciais para produto/variação, categoria, unidade, operações e integrações; evitar cascata ou fusão automática|
|699|Bloqueio de alteração incompatível|MAT-036 §M3 e regras de preservação; DOC-022|P|Definir matriz de incompatibilidades por estado, saldo, reserva, pedido e movimento; não inventar bloqueios além das fontes|
|700|Revisão cadastral periódica|DEC-F1-009 §17; MAT-036 §M3|P|Periodicidade, responsável, critérios e evidência de revisão não identificados de forma completa|
|701|Conciliação cadastral e patrimonial|DEC-F1-009 §17; DOC-020 harmonização §6; DOC-022|P|Conciliar produto/variação/unidade com saldos, movimentos e operações; critérios, responsáveis e tratamento de divergências ainda exigem especificação|

**Totais:** F = 12; P = 18; L = 0. A classificação F indica fundamento documental, não prova de cobertura operacional integral. As classes P mantêm requisitos, critérios, alçadas, transições ou evidências residuais.

## 3. Confronto com as deliberações M3

A DEC-F1-009 possui deliberações 10 a 16 relacionadas diretamente às decisões 672–701:
- Deliberação 10: identidade e controle das variações;
- Deliberação 11: elegibilidade para aquisição e comercialização;
- Deliberação 12: preço e custo;
- Deliberação 13: histórico, rastreabilidade e revisão cadastral;
- Deliberação 14: identidade e unicidade dos produtos;
- Deliberação 15: unidade de medida e controle;
- Deliberação 16: associação a Grupo/Ramo.

A correspondência temática está identificada, mas a deliberação M3 não encerra automaticamente as pendências M5 de estoque, saldo, reserva, movimentação, alçada ou autorização. A própria DEC-F1-009 ressalva que não cria mecanismos técnicos, permissões ou alçadas.

## 4. Dependências e lacunas remanescentes

1. Recuperar e ler diretamente ESP-M3-ATR-001 v1.0, mencionada como aprovada em DOC-020 e MAT-036.
2. Verificar DOC-020, DOC-022 e DOC-028 em suas fontes oficiais PDF/DOCX, além das extrações TXT auxiliares.
3. Confirmar critérios de elegibilidade de aquisição e comercialização com A02 e módulos destinatários.
4. Detalhar matriz de estados e transições, incluindo ativação, inativação, descontinuação, arquivamento e reativação.
5. Detalhar unidade, precisão e conversões, sem conversão automática ou alteração retroativa de operações.
6. Comprovar autoria, autorização, alçadas, segregação e trilha de auditoria.
7. Comprovar conciliação cadastral e patrimonial, sem transferir saldo automaticamente entre produtos/variações substitutos.

## 5. Preservação de fronteiras

- Cadastro de Produto/Variação não é saldo de estoque.
- Variação não é categoria, Grupo/Ramo ou unidade de medida.
- Identidade cadastral não concede permissão de edição, ativação, preço, custo ou movimentação.
- Produto substituto não herda automaticamente saldo, reserva, histórico ou obrigações.
- Unidade de medida e conversão não alteram silenciosamente quantidade física.
- Preço e custo permanecem domínios distintos; custo médio e histórico patrimonial não podem ser reescritos por alteração cadastral.
- Nenhuma deliberação M3 cria automaticamente PER, alçada, escopo ou segregação.

## 6. Parecer do bloco 672–701

**Parecer favorável ao registro do confronto complementar individual, com cobertura documental parcial e condicionantes expressas.** Não favorável a declarar o bloco integralmente encerrado: 18 decisões permanecem com elementos operacionais/documentais parciais, e a ESP-M3-ATR-001 citada como vigente não foi localizada como arquivo próprio na árvore consultada.

Não foram alterados código, matriz de perfis, documentos mestres ou permissões. Nenhuma implementação foi autorizada.

Este documento completa o recorte numérico 672–701 do aprofundamento DEL-80 (150/150 decisões confrontadas em quatro blocos), mas não substitui a validação integral dos destinatários e das 144 capacidades operacionais, nem o critério de encerramento da DEL-82.
