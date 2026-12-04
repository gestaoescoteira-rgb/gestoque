# GESTOQUE — REGISTRO INICIAL DE VERSÃO E PUBLICAÇÃO

**Identificador:** VER-2026-001  
**Versão do registro:** 1.1  
**Controle relacionado:** F0-CTL-007  
**Data de referência:** 2026-12-03  
**Status:** Registro atualizado — rastreabilidade parcial

---

## 1. Finalidade

Registrar o estado verificável do projeto GESTOQUE no GitHub e no Lovable na data de referência, distinguindo:

- o código-fonte sincronizado com o Lovable;
- o estado de publicação informado pela plataforma;
- a identificação da versão efetivamente publicada em Produção;
- a homologação formal pelo proprietário.

Este registro não executa publicação, não homologa a aplicação e não declara autorização institucional para operação plena.

## 2. Identificação do projeto

- Projeto: GESTOQUE
- Plataforma de desenvolvimento: Lovable
- Project ID: `504c0a12-8f77-498d-ac7e-18000ffe9f7d`
- Repositório de código: `gestaoescoteira-rgb/gestoquer-stock-starter`
- Branch consultada: `main`
- Editor Lovable: https://lovable.dev/projects/504c0a12-8f77-498d-ac7e-18000ffe9f7d
- URL de preview retornada na consulta: https://id-preview--504c0a12-8f77-498d-ac7e-18000ffe9f7d.lovable.app
- URL pública de Produção anteriormente identificada para o projeto: https://gestoquer-stock-starter.lovable.app

A consulta atual ao projeto confirmou `is_published = true` e estado do projeto `ready`. A resposta atual da plataforma não retornou o campo `published_url`; por isso, a URL pública acima é registrada como referência previamente identificada, não como URL revalidada nesta consulta.

## 3. Código-fonte sincronizado

- Repositório: `gestaoescoteira-rgb/gestoquer-stock-starter`
- Branch: `main`
- Commit HEAD consultado na primeira emissão: `b1a6e1b95c2bf2469901acc8b8879c8037bc505f` (04/12/2026 00:26:24Z).
- Commit mais recente consultado nesta atualização: `dd542ae838f8e2558484d59bd4f5cebb52e79a09`.
- Mensagem do commit mais recente: `Espelha VER-2026-001 no roadmap de desenvolvimento`.
- Commit informado pelo Lovable como `latest_commit_sha` na consulta de atualização: `dd542ae838f8e2558484d59bd4f5cebb52e79a09`.
- Última edição informada pelo Lovable na consulta de atualização: `2026-12-04T00:29:04.521Z`.

A igualdade entre o HEAD de `main` e o `latest_commit_sha` do Lovable comprova a correspondência do último commit sincronizado consultado. O commit mais recente é uma atualização documental de roadmap e não representa alteração funcional da aplicação.

A consulta ao histórico de edições do Lovable apresenta os commits sincronizados, mas não expõe o identificador do deployment atualmente marcado como publicado. Portanto, não comprova qual commit está publicado em Produção.

## 4. Estado de publicação

- Estado informado pelo Lovable: publicado (`is_published = true`)
- Estado do projeto: `ready`
- URL pública de referência: https://gestoquer-stock-starter.lovable.app
- Nova publicação executada nesta verificação: Não
- Comando manual de publicação executado nesta verificação: Não
- Identificação do commit efetivamente publicado: **Não comprovada**
- Evidência de deployment que associe o commit publicado ao artefato de Produção: **Não disponível nesta consulta**

A versão que já estava publicada permanece classificada como Produção, conforme DEC-F0-002. Não se presume que o commit mais recente sincronizado seja o commit efetivamente publicado.

## 5. Homologação

- Registro de homologação relacionado: Não identificado nesta verificação
- Commit formalmente submetido à homologação: Não identificado
- Decisão formal de homologação do proprietário para esta referência: Não registrada neste documento
- Correspondência entre versão homologada e versão publicada: **Não comprovada**

A consulta técnica e a confirmação do estado publicado não constituem homologação formal.

## 6. Estado técnico observado

- O arquivo `src/routes/index.tsx`, no commit consultado, apresenta a página inicial com o título GESTOQUE e descrição de projeto em branco.
- A descrição do projeto Lovable informa que não há funcionalidades além da apresentação do nome GESTOQUE.
- Banco de dados gerenciado do Lovable: desabilitado na consulta.
- Não foi executada alteração de código, provisionamento de banco ou publicação durante esta verificação.

Essas observações descrevem o estado técnico consultado e não substituem uma avaliação funcional formal.

## 7. Avaliação de rastreabilidade

| Elemento | Situação | Evidência ou limitação |
|---|---|---|
| Repositório e branch de código | Identificados | GitHub `main` |
| Commit mais recente sincronizado | Identificado | `dd542ae838f8e2558484d59bd4f5cebb52e79a09`, confirmado no GitHub e no Lovable |
| Projeto Lovable publicado | Confirmado | `is_published = true` |
| URL pública | Referência previamente identificada | Campo `published_url` não retornado na consulta atual |
| Commit efetivamente publicado | Não comprovado | Plataforma não retornou vínculo entre deployment e SHA |
| Registro de homologação | Não identificado | Não foi localizada manifestação formal associada a esta versão |
| Correspondência homologação/Produção | Não comprovada | Depende da identificação da versão homologada e do artefato publicado |

## 8. Pendências e encaminhamentos

1. Obter evidência do Lovable ou do mecanismo de publicação que identifique o commit efetivamente publicado em Produção.
2. Confirmar a URL pública vigente em consulta específica à aplicação publicada.
3. Realizar e registrar homologação formal do proprietário sobre uma referência técnica identificada, quando aplicável.
4. Registrar a relação entre a referência homologada e a versão publicada, sem presumir equivalência.
5. Manter este registro como baseline histórica e criar novo registro para cada mudança de versão ou publicação relevante.

## 9. Encerramento

Este registro comprova a identificação do último commit sincronizado e o estado de publicação informado pelo Lovable na consulta. Não comprova a identidade do commit em Produção nem a homologação formal.

**Situação do registro:** publicado com rastreabilidade parcial.  
**Encerramento operacional do F0-CTL-007:** não declarado.  
**Gate F0:** não aprovado.  
**F1:** não autorizada.

---

## 10. Histórico

| Versão | Data | Descrição |
|---|---|---|
| 1.0 | 2026-12-03 | Registro inicial do estado do projeto, commit sincronizado e publicação informada pelo Lovable |
| 1.1 | 2026-12-04 | Atualiza o último commit sincronizado após nova consulta; mantém não comprovada a identificação do commit efetivamente publicado em Produção |
