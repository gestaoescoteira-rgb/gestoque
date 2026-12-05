# DOC-023 — Revisão de Trabalho v0.2: Venda, Entrega, Baixa e Reconhecimento Comercial

**Base preservada:** DOC-023 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** MINUTA DE REVISÃO CONTROLADA — PARA REVISÃO DO PROPRIETÁRIO  
**Referências:** Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-015, DOC-021, DOC-024 e DOC-026.

> Revisão delta; não substitui os arquivos oficiais DOC-023 v0.1. Não altera o status conceitual/em validação e não autoriza implementação.

## 1. Atualizações conceituais a incorporar

### 1.1 Distinções estruturais preservadas
Pedido, item, obrigação financeira, pagamento, venda, entrega, baixa física, receita e custo permanecem conceitos distintos. O fato de entrega e o efeito patrimonial de baixa não devem ser confundidos com quitação financeira ou reconhecimento automático de receita.

### 1.2 Evento único de entrega definitiva e baixa física ordinária
Para a entrega definitiva, o sistema registrará um único evento operacional que, de forma coordenada:
- registra a confirmação do recebimento pelo chefe de seção ou pelo responsável pelo associado, conforme o destinatário;
- registra a autorização da baixa pelo responsável pelo estoque;
- reduz simultaneamente a quantidade física sob controle do estoque;
- preserva produto, quantidade, pedido/item, destinatário, localização/custódia anterior, responsáveis, momento e vínculo com o histórico.

Trata-se de um único evento de negócio com fatos e responsabilidades identificáveis, não da fusão conceitual entre entrega, estoque, venda e financeiro.

### 1.3 Entrega parcial
Cada parcela efetivamente entregue gera seu próprio evento de entrega/baixa. As quantidades não entregues permanecem pendentes e comprometidas, salvo cancelamento ou outro evento formal de liberação. Uma entrega parcial não conclui automaticamente o pedido inteiro.

### 1.4 Guarda temporária
A transferência para guarda temporária não é entrega definitiva nem baixa física ordinária. A autorização pode permitir uso nos termos definidos, mas o item permanece no estoque sob custódia identificada. O retorno é solicitado e confirmado pelo responsável pelo estoque.

### 1.5 Venda, pagamento e resultado
O evento de entrega/baixa não deverá, por si só, determinar quitação, geração ou encerramento de obrigação, reconhecimento de receita ou resultado. Esses eventos permanecem regidos pelas regras próprias dos domínios financeiro e econômico.

## 2. Pontos ainda pendentes
Permanecem pendentes: momento formal de reconhecimento da venda e da receita; critérios de geração da obrigação; documentos comprobatórios da entrega; tratamento de entrega com saldo pendente; alçadas e segregação definitiva; controles técnicos contra duplicidade e concorrência; tratamento financeiro de devoluções e perdas.

## 3. Rastreabilidade e limites
A definição do evento único de entrega/baixa ordinária não altera a distinção conceitual dos domínios nem autoriza inferir permissões. MAT-036 permanece não definitiva; as alçadas específicas devem ser detalhadas e aprovadas em seu processo próprio. DOC-023 v0.1 permanece preservado.
