# ADENDO-DOC-019 — Limites de configuração do Tenant no domínio M3
## Versão 0.1

**Data:** 2026-12-05  
**Status:** Publicado para consolidação documental, conforme autorização do proprietário  
**Documento-base:** DOC-019 — Arquitetura de Configuração, Parametrização e Personalização por Tenant, v0.1  
**Natureza:** Adendo delimitador de escopo; não substitui o DOC-019.

## 1. Objetivo

Delimitar o que pode ser administrado pelo Tenant no domínio cadastral M3 — Catálogo, distinguindo dados cadastrais do Tenant de estruturas e regras centrais da plataforma. O adendo resolve apenas a fronteira necessária ao fechamento do M3; não declara concluída a arquitetura geral de configuração multi-Tenant.

## 2. Administração cadastral pelo Tenant

Dentro das capacidades suportadas pela plataforma e das autorizações aplicáveis, o Tenant administra:

- seus próprios registros de Produto e os dados descritivos correspondentes;
- categorias e sua organização, dentro das regras centrais;
- valores organizacionais de Grupo/Ramo pertencentes ao Tenant;
- associações explícitas de um Produto a um ou mais valores válidos de Grupo/Ramo;
- imagens e informações cadastrais permitidas, preservando histórico e as imagens necessárias à auditoria.

A administração local não cria identidade global, não compartilha automaticamente cadastros entre Tenants e não altera referências históricas.

## 3. Estruturas sob governança central

Permanecem definidas centralmente e não podem ser livremente redefinidas pelo Tenant:

1. modelo conceitual e identidade persistente de Produto e Variação;
2. estrutura de atributos por família, tipos, domínios e critérios de identidade aprovados;
3. máquina de estados cadastrais, seus cinco estados e transições permitidas;
4. regras de unidade de estoque, conversões explícitas e versionadas, precisão e bloqueio de incompatibilidades;
5. distinção entre embalagem, kit composto e kit montado como entidade própria;
6. integridade histórica, isolamento entre Tenants e validações no servidor.

O Tenant não pode criar estados estruturais, transições incompatíveis, atributos estruturais concorrentes, critérios próprios de identidade ou atalhos que contornem as regras centrais.

## 4. Configuração cadastral não é autorização

A possibilidade de administrar um cadastro não concede, por si só, permissão a uma identidade. Toda operação permanece sujeita à identidade, vínculo válido, Tenant solicitado, contexto efetivo, autorização e escopo aplicáveis, validados no servidor. Este adendo não cria códigos PER nem atribui permissões a perfis.

## 5. Fronteira com parâmetros operacionais

Não integram o fechamento cadastral M3 os parâmetros operacionais de estoque e reposição, localizações, lotes, reservas/disponibilidade, pedidos, preços, pagamentos, ajustes, custos, relatórios e notificações. Permanecem nos documentos e processos próprios, com suas pendências e aprovações específicas.

## 6. Pendências gerais do DOC-019 preservadas

Continuam pendentes, no escopo geral do DOC-019, a lista definitiva de parâmetros configuráveis, precedência entre camadas, herança, delegações, catálogo de parâmetros, versionamento e vigência gerais, controles de alteração e detalhamento técnico. Este adendo não presume que qualquer parâmetro operacional possa ser delegado ao Tenant.

## 7. Efeito no fechamento M3

Para fins do domínio M3, a fronteira entre administração cadastral do Tenant e estrutura central da plataforma fica delimitada pelos itens deste adendo, em conjunto com DEC-F1-009, ESP-M3-ATR-001 v1.0 e ESP-M3-FCH-001 v0.4. As pendências gerais de parametrização não bloqueiam o fechamento cadastral, desde que não alterem essa fronteira.

## 8. Salvaguardas

Este adendo não altera o DOC-019-base, não cria permissões, perfis, escopos ou alçadas, não encerra PEN-010/PEN-011, não define schema físico ou tecnologia e não autoriza implementação, alteração de código, Lovable ou produção.
