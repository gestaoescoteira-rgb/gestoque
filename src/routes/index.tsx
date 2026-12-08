import { useState } from "react";
import { TenantMembershipCheck } from "@/components/tenant-membership-check";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, CheckCircle2, Code2, Database, GitBranch, ShieldAlert } from "lucide-react";

import {
  getDefaultDemoTenantFn,
  getDemoTenantByIdFn,
  listDemoTenantsFn,
} from "@/domain/tenant/tenant.functions";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [defaultTenant, tenants] = await Promise.all([
      getDefaultDemoTenantFn(),
      listDemoTenantsFn(),
    ]);

    return { defaultTenant, tenants };
  },
  head: () => ({
    meta: [
      { title: "GESTOQUE | Fundação da plataforma" },
      {
        name: "description",
        content: "Ambiente de desenvolvimento do GESTOQUE — fundação multi-tenant em construção.",
      },
      { property: "og:title", content: "GESTOQUE | Fundação da plataforma" },
      {
        property: "og:description",
        content: "Ambiente de desenvolvimento do GESTOQUE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { defaultTenant, tenants } = Route.useLoaderData();
  const [selectedTenant, setSelectedTenant] = useState(defaultTenant);
  const [isSwitchingTenant, setIsSwitchingTenant] = useState(false);
  const [tenantSwitchError, setTenantSwitchError] = useState<string | null>(null);

  async function handleTenantChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const tenantId = event.target.value;
    setIsSwitchingTenant(true);
    setTenantSwitchError(null);

    try {
      const selectedTenant = await getDemoTenantByIdFn({ data: { tenantId } });
      setSelectedTenant(selectedTenant);
    } catch {
      setTenantSwitchError("Não foi possível carregar o Tenant selecionado.");
    } finally {
      setIsSwitchingTenant(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Building2 className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">GESTOQUE</p>
              <p className="text-xs text-muted-foreground">Plataforma de gestão escoteira</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500" />
            Ambiente de desenvolvimento
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">F1 · Fundação da Plataforma</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Fundação multi-tenant
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Primeira fatia técnica da fundação: identificação de Tenant e demonstração de seleção
              entre registros organizacionais fictícios.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium">
            <Code2 className="size-3.5" aria-hidden="true" />
            Construção inicial
          </span>
        </div>

        <section
          aria-labelledby="simulation-heading"
          className="mb-6 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="simulation-heading" className="font-semibold">
                Ambiente exclusivamente simulado
              </h2>
              <p className="mt-1 text-sm leading-6">
                Esta entrega consulta um backend de desenvolvimento por meio de funções executadas
                no servidor e utiliza um banco fictício em memória. A alternância abaixo serve
                somente para demonstração: ainda não há autenticação ou autorização real,
                persistência durável ou isolamento G0 de produção. Não utilize informações pessoais
                ou dados reais neste ambiente.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="size-4" aria-hidden="true" />
              Tenant selecionado para demonstração
            </div>

            <div className="mt-5">
              <label htmlFor="demo-tenant" className="mb-2 block text-sm font-medium">
                Selecionar Tenant fictício
              </label>
              <select
                id="demo-tenant"
                value={selectedTenant.id}
                onChange={handleTenantChange}
                disabled={isSwitchingTenant}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
              >
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                A seleção consulta o registro fictício no backend. Ela não estabelece contexto de
                sessão, identidade ou permissões.
              </p>
              {isSwitchingTenant && (
                <p className="mt-2 text-xs text-muted-foreground" role="status">
                  Consultando Tenant fictício…
                </p>
              )}
              {tenantSwitchError && (
                <p className="mt-2 text-xs text-destructive" role="alert">
                  {tenantSwitchError}
                </p>
              )}
            </div>

            <div aria-live="polite" className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Tenant fictício retornado pelo backend
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">{selectedTenant.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Identificador fictício:{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{selectedTenant.id}</code>
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  Tenant de demonstração
                </span>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  Seleção local da demonstração
                </span>
              </div>
            </div>

            <div className="mt-8 border-t border-border pt-5">
              <div className="flex items-start gap-3">
                <Database
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold">Fonte dos dados desta tela</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Banco fictício em memória, consultado por uma função do servidor. Nenhum banco
                    real ou serviço externo é utilizado.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <GitBranch className="size-4" aria-hidden="true" />
              Entrega técnica
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight">F1.1 — Multi-tenancy</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Consulta de Tenant executada pelo backend sobre uma camada de dados fictícia no
              servidor.
            </p>

            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-2.5 text-sm">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                Identificador de Tenant tipado e opaco.
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                Consulta do Tenant executada no servidor.
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                Testes automatizados das regras de escopo simulado.
              </li>
            </ul>

            <div className="mt-6 rounded-xl bg-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Limite desta entrega
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                O banco fictício demonstra consultas no servidor e pode ser reiniciado com o
                processo. A seleção permanece apenas na tela e não estabelece um contexto
                operacional. Não substitui autenticação, autorização ou isolamento estrutural entre
                Tenants.
              </p>
            </div>
          </section>
        </div>

        <TenantMembershipCheck />

        <footer className="mt-8 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
          GESTOQUE · F1 autorizada por DEC-F0-003 · Dados demonstrativos · Nenhuma publicação em
          Produção foi realizada por esta entrega.
        </footer>
      </div>
    </main>
  );
}
