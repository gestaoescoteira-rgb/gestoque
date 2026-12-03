# Roadmap do GESTOQUE

Espelho de acompanhamento do **Roadmap Mestre de Desenvolvimento V1.0** (`docs/mestre/000_2`), lido junto com a Matriz Operacional de Implementação (`docs/mestre/000_3`). Em caso de divergência, vale o documento mestre. Este arquivo só registra o andamento; não cria regra nem fase.

**Estado oficial:** arquitetura consolidada · requisitos em baseline · desenvolvimento apto para início controlado · produção não autorizada.

**Regras de execução:** uma fase só começa quando o gate da anterior foi atendido; o roadmap não é autorização automática; cada ciclo segue Contexto → Escopo → Requisitos → Restrições → Implementação → Teste → Evidência → Homologação; nada de solução provisória silenciosa.

## F0 — Governança e Preparação (fase atual)

- [x] F0.1 Baseline documental guardada: DOC-001 a DOC-042, Fechamento, Regras, Documento Mestre de Requisitos, Roadmap Mestre, Matriz Operacional e Matriz de Perfis
- [x] Fontes oficiais definidas: notificações = DOC-035, busca/filtros = DOC-036; DOC-037 não existe
- [x] F0.2 Registro das decisões confirmadas (protegidas) — controle normativo F0-CTL-002; [registro operacional publicado](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/F0-CTL-004_REGISTRO_DE_DECISOES_CONFIRMADAS.md)
- [x] F0.3 Registro das pendências (confirmado / consolidado / pendente / validação) — controle normativo F0-CTL-003; [registro operacional publicado](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/F0-CTL-005_REGISTRO_DE_PENDENCIAS.md)
- [x] F0.4 Regras de governança G0 a G4 documentadas pela matriz institucional aprovada M-GOV-001 v1.0 — controle normativo F0-CTL-004; o encerramento do controle ainda depende das evidências previstas no REG-F0-001.
- [ ] F0.5 Ambientes: desenvolvimento, homologação, produção — aguarda definição do responsável do projeto
- [ ] F0.6 Controle de mudanças (registro de toda alteração estrutural)

**Nota de correspondência:** os códigos presentes nos nomes dos arquivos históricos de F0.2 e F0.3 são identificadores legados de publicação. A numeração normativa é a definida na seção 7 do REG-F0-001. A correspondência está registrada no [repositório de desenvolvimento](https://github.com/gestaoescoteira-rgb/gestoquer-stock-starter/blob/main/docs/governanca/REGISTRO_DE_CORRESPONDENCIA_CONTROLES_F0.md).

**Gate F0:** baseline documental, regras G0, processo de mudança, ambiente de homologação e mecanismo de acompanhamento de versão. A publicação de F0.2/F0.3 e a aprovação documental do M-GOV-001 não significam que o Gate F0 esteja concluído.

## Preparação da F1 (item 27 do Roadmap Mestre)

- [ ] I — Matriz de Entidades da primeira versão
- [ ] II — Matriz de Perfis e Permissões (MAT-036 está em V0.1, ainda não congelada) — validação do responsável do projeto
- [ ] III — Matriz de Estados (estado atual → ação → condição → próximo estado → permissão → auditoria)
- [ ] IV — Matriz de Requisitos (requisito → regra → entidade → processo → estado → permissão → teste)
- [ ] V — Backlog da F1 em tarefas controladas

## Fases seguintes

| Fase | Entrega | Depende de | Marco | Situação |
| --- | --- | --- | --- | --- |
| F1 | Fundação: Tenant, Root, break-glass, usuários, perfis/permissões/escopo, auditoria, segurança de acesso | F0 | M1 Plataforma Segura | Não iniciada |
| F2 | Cadastros: associados, vínculos, responsabilidade financeira, seções/ramos, configurações do Tenant | F1 | M2 Base Operacional | Não iniciada |
| F3 | Catálogo, preços, aquisições, estoque, Custo Médio, inventário inicial | F2 | M2 Base Operacional | Não iniciada |
| F4 | Loja e pedidos: pedido multiassociado, aprovação parcial, estados do item, reposição, cancelamento | F3 | M3 Loja Funcional | Não iniciada |
| F5 | Financeiro: obrigação, pagamento, pagamento parcial, pagamento por associado | F4 | M4 Operação Financeira | Não iniciada |
| F6 | Operação comercial: autorização de pagamento posterior, separação, entrega, baixa, venda, conclusão | F5 | M5 Operação Comercial Completa | Não iniciada |
| F7 | Econômico e controle: receita, custos, resultado, inventário, perdas, devoluções, estornos | F6 | M6 Controle Econômico | Não iniciada |
| F8 | Informação: pesquisa, relatórios, exportação, dashboards, notificações, documentos | F4–F7 | M7 Gestão | Não iniciada |
| F9 | Migração das planilhas e integrações | Sistema consolidado | M8 Dados Reais | Não iniciada |
| F10 | Homologação e produção: teste integrado, exceções, segurança, regressão, UAT, Go/No-Go | Todas | M9 Plataforma Operacional | Não iniciada |

## Bloqueios já apontados pelos documentos mestre

Dependem de decisão do responsável do projeto; não resolver por hipótese.

- F1.3 Break-glass: mecanismo ainda não formalizado
- F1.5 Perfis e permissões: matriz definitiva precisa ser validada antes da liberação ampla
- F6.1 Autorização de pagamento posterior: alçada, responsável, validade, limite, revogação, uso
- F6.5 Baixa de estoque: momento formal da baixa
- F7.1 Receita: regra de reconhecimento
- F7.5 Perdas e danos: tratamento econômico
- F8.4 Dashboards: indicadores oficiais
- F9.6 Integrações: sistema externo, contrato, autenticação, eventos, dados, responsabilidades, reconciliação
