# DOC-026 — Revisão de Trabalho v0.2: Integração Financeira, Obrigações, Pagamentos, Créditos, Estornos e Conciliação

**Base preservada:** DOC-026 v0.1 (PDF/DOCX/TXT originais)  
**Data:** 2026-12-05  
**Status:** MINUTA DE REVISÃO CONTROLADA — PARA REVISÃO DO PROPRIETÁRIO  
**Referências:** Consolidação de Trabalho do Fluxo de Estoque v0.1; ADENDO-FLUXO-ESTOQUE-001 v0.1; DOC-021, DOC-023, DOC-024 e DOC-025.

> Revisão delta; não substitui os arquivos oficiais DOC-026 v0.1. Mantém pendentes as políticas financeiras e contábeis não deliberadas. Não autoriza implementação.

## 1. Atualizações conceituais a incorporar

### 1.1 Separação de reserva e obrigação financeira
Reserva física e obrigação financeira são dimensões independentes. A reserva identifica a destinação das unidades a um pedido e impede sua utilização em outro pedido enquanto ativa. A obrigação identifica o valor devido pelo associado/responsável financeiro. Pagamento confirmado reduz ou quita a obrigação, mas não libera a reserva física.

A guarda temporária não quita nem extingue a obrigação. Uma liberação excepcional pelo responsável pelo estoque também não equivale a pagamento e não elimina o saldo devido.

### 1.2 Entrega e baixa
A entrega definitiva e a baixa física ordinária são registradas por um único evento operacional. Esse evento não representa, por si só, quitação financeira, reconhecimento de receita ou encerramento da obrigação. Entrega parcial gera eventos próprios para as quantidades entregues; obrigações e pagamentos permanecem individualizados conforme as regras financeiras aplicáveis.

### 1.3 Perda formalmente efetivada
Quando o processo formal de perda for efetivado e autorizado em dupla custódia (responsável pelo estoque e um diretor), ocorrerão os efeitos aprovados:
- baixa patrimonial/operacional do item;
- encerramento da obrigação financeira vinculada;
- encerramento da reserva correspondente;
- reconhecimento do custo da perda pelo Custo Médio imediatamente anterior à baixa;
- preservação dos vínculos históricos entre pedido, item, obrigação, pagamentos, guarda, autorização e ocorrência.

A abertura de ocorrência, a inadimplência, o cancelamento ou a guarda temporária não produzem esses efeitos automaticamente.

### 1.4 Restituição quando já houve pagamento
Se a obrigação vinculada à perda já tiver sido paga, o valor correspondente deverá ser devolvido ao pagador. A restituição é evento financeiro próprio, relacionado à perda e ao pagamento original, preservando o registro do pagamento e da devolução.

## 2. Pontos ainda pendentes
Permanecem pendentes: momento formal de geração da obrigação; critérios de confirmação de pagamento; tratamento de créditos e pagamentos excedentes; método e prazo de restituição; reconhecimento contábil de receita e resultado; política de estornos e conciliação; documentos e etapas da perda; alçadas além da dupla custódia aprovada; integrações financeiras externas.

## 3. Rastreabilidade e limites
Esta revisão não transforma pagamento em evento de estoque, nem perda em cancelamento financeiro genérico. Não altera MAT-036, não define permissões individuais, não encerra pendências e não autoriza implementação.
