# M-GOV-001 — ADENDO DE REVISÃO 1.2
## Harmonização normativa das zonas de governança G0–G4

**Projeto:** GESTOQUE  
**Documento-base:** M-GOV-001 — Matriz Consolidada de Governança, Classificação e Controle G0–G4  
**Versão do adendo:** 1.2  
**Data:** 2026-12-06  
**Status:** Aprovado pelo proprietário e publicado  
**Natureza:** Adendo normativo de harmonização  
**Referência superior:** Documento Mestre de Requisitos, versão 1.0, seção 6 — Zonas de Governança.

---

## 1. Finalidade e relação com as revisões anteriores

Este adendo integra o M-GOV-001 e harmoniza a nomenclatura e o significado das zonas G0–G4 com o Documento Mestre de Requisitos 000_1, seção 6.

A deliberação expressa do proprietário determina que, para a classificação G0–G4 do M-GOV-001, prevaleça a definição do Documento Mestre de Requisitos. O M-GOV-001 permanece subordinado aos documentos mestres oficiais e às especificações arquiteturais aprovadas.

Este adendo deve ser lido conjuntamente com o documento-base versão 1.0 e com o Adendo de Revisão 1.1. Preservam-se integralmente os arquivos-base RTF, DOCX e PDF, bem como o conteúdo do Adendo 1.1. Este Adendo 1.2 prevalece somente quanto à classificação e interpretação das zonas G0–G4, nos termos abaixo.

A harmonização não altera os dez elementos de proteção G0 identificados no DOC-003 e reproduzidos na seção 5 do M-GOV-001, nem autoriza implementação técnica, alteração de código ou encerramento do F0-CTL-004.

## 2. Seção 4 — Classificação das zonas de governança (texto vigente)

A seção 4 do M-GOV-001 passa a adotar as seguintes definições, conforme o Documento Mestre de Requisitos 000_1, seção 6:

### 4.1 G0 — Estrutural crítica

Inclui os elementos de proteção máxima identificados no Documento Mestre de Requisitos, entre eles identidade do Root, multi-tenancy, isolamento de dados, modelo fundamental de autorização, auditoria, integridade da auditoria, Break-Glass, identificação de Tenant, governança de mudanças e controle de versão.

Elementos G0 não poderão ser modificados pelo desenvolvimento normal. Permanecem aplicáveis os controles excepcionais, a autorização expressa e as salvaguardas já estabelecidas no M-GOV-001 e nas especificações de origem.

### 4.2 G1 — Governança elevada

Alterações em elementos classificados nesta zona somente poderão ocorrer mediante autorização formal, observados o processo de mudança, a análise de impacto, os controles e a autoridade competente.

A classificação de um elemento como G1 não será inferida apenas por sua natureza técnica. A identificação dos elementos pertencentes a G1 depende de classificação rastreável e aprovação conforme os instrumentos de governança aplicáveis.

### 4.3 G2 — Regras estruturais parametrizáveis

Esta zona abrange regras estruturais que podem admitir configuração controlada, dentro dos limites e mecanismos expressamente autorizados pela plataforma.

A classificação G2 não significa que toda regra estrutural seja configurável, nem concede ao Tenant autorização irrestrita para alterar regras, controles, contratos ou estruturas da plataforma. A possibilidade, o escopo e a autoridade de parametrização deverão estar expressamente definidos.

### 4.4 G3 — Operação do Tenant

Abrange configurações e elementos próprios da operação do Tenant, configuráveis dentro dos limites da plataforma e das autorizações aplicáveis.

A classificação G3 não permite modificar elementos G0, contornar controles G1, nem presumir que qualquer regra de negócio, dado ou estrutura operacional seja livremente configurável.

### 4.5 G4 — Preferências

Abrange configurações de menor impacto estrutural, correspondentes a preferências dentro dos limites autorizados pela plataforma.

G4 não é sinônimo de área experimental, protótipo ou funcionalidade em avaliação. A experimentação somente poderá ocorrer quando delimitada e controlada, sem adquirir autoridade sobre dados, processos ou estruturas oficiais.

## 3. Interpretação dos inventários e exemplos anteriores

Os exemplos e agrupamentos associados às definições anteriores de G1 — Estrutural, G2 — Negócio, G3 — UX/UI e G4 — Experimental não deverão ser convertidos automaticamente para as novas zonas.

A classificação de cada elemento deverá ser revista de forma individual, considerando sua função efetiva, impacto, dependências, sobreposição de zonas e maior criticidade efetivamente afetada.

Permanecem preservados:

- os dez elementos de proteção G0 descritos na seção 5 do M-GOV-001;
- os critérios de avaliação de risco e impacto, sem transformar propostas ainda pendentes em critérios definitivamente aprovados;
- o processo formal de solicitação, análise, autorização, implementação controlada, testes, regressão, homologação quando aplicável e registro;
- a regra de que a classificação de uma zona não concede, por si só, permissão de execução ou alteração.

## 4. Seção 7 — Autoridade e proteção

A matriz de autoridade e proteção da seção 7 permanece aplicável como referência de controle, mas deverá ser interpretada segundo as definições de zona deste adendo e em conjunto com a matriz de perfis, permissões e escopos.

A indicação de autoridade de referência não concede automaticamente permissão. A autoridade efetiva por elemento e operação, a segregação de funções e os mecanismos de aprovação continuam sujeitos aos instrumentos próprios e às pendências institucionais registradas.

## 5. Prevalência e limites da harmonização

Para a classificação G0–G4 do M-GOV-001, este adendo substitui as denominações e definições anteriores da seção 4 do documento-base.

O Documento Mestre de Requisitos 000_1, seção 6, constitui a referência adotada para as definições G0–G4. O conteúdo das demais seções do M-GOV-001 permanece vigente naquilo que não contrariar este adendo ou os documentos de autoridade superior.

DOC-002 e DOC-003 contêm nomenclaturas de zonas anteriores. Este adendo não altera esses documentos nem declara concluída sua harmonização documental integral. A divergência de nomenclatura remanescente deverá permanecer registrada para tratamento próprio, sem prevalecer sobre a definição do Documento Mestre 000_1 para a consolidação do M-GOV-001.

Este adendo não altera as camadas C0–C4 do DOC-019, os escopos E0–E4 da Matriz de Perfis, nem os gates F0–F10 do Roadmap. São classificações distintas e não intercambiáveis.

## 6. Situação de aprovação e encerramento

**Status vigente do M-GOV-001:** Aprovado pelo proprietário.  
**Versão-base:** 1.0, preservada.  
**Adendo de revisão 1.1:** permanece vigente para o status de aprovação e o modelo de ambientes.  
**Adendo de revisão 1.2:** aprovado e publicado para a harmonização das zonas G0–G4.

A publicação deste adendo não comprova a implementação técnica dos controles, não encerra o F0-CTL-004 e não autoriza mudanças estruturais ou implementação de funcionalidades.

Permanecem pendentes, entre outros pontos já registrados no documento-base, o inventário técnico completo dos elementos G0–G4, os critérios objetivos definitivos de classificação, a matriz definitiva de autoridade por elemento e operação, os mecanismos técnicos de mudança, congelamento e descongelamento e as evidências de aplicação dos controles.

## 7. Histórico

| Versão | Data | Descrição | Status |
|---|---|---|---|
| 1.0 | 2026-12-03 | Documento-base M-GOV-001, preservado em RTF, DOCX e PDF | Aprovado pelo proprietário |
| 1.1 | 2026-12-03 | Regularização da aprovação e atualização da seção 14 — Ambientes e Controle | Aprovado e publicado |
| 1.2 | 2026-12-06 | Harmonização normativa das zonas G0–G4 com o Documento Mestre de Requisitos 000_1, seção 6 | Aprovado e publicado |

---

**Autoridade de aprovação:** Proprietário do GESTOQUE.  
**Regra de leitura:** este adendo integra o M-GOV-001 e prevalece nos pontos expressamente revisados.  
**Encerramento do F0-CTL-004:** não declarado.
