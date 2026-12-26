import { useState, type ChangeEvent } from "react";
import { Building2, Compass, LayoutGrid, ShieldAlert, UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { getDemoTenantByIdFn } from "@/domain/tenant/tenant.functions";
import type { Tenant } from "@/domain/tenant/tenant";

const navigation = [
  { href: "#inicio", label: "Visão geral", icon: LayoutGrid },
  { href: "#organizacao", label: "Organização", icon: Building2 },
  { href: "#usuario", label: "Usuário", icon: UserRound },
];

interface DemoWorkspaceProps {
  readonly defaultTenant: Tenant;
  readonly tenants: readonly Tenant[];
}

export function DemoWorkspace({ defaultTenant, tenants }: DemoWorkspaceProps) {
  const [selectedTenant, setSelectedTenant] = useState(defaultTenant);
  const [isSwitchingTenant, setIsSwitchingTenant] = useState(false);
  const [tenantSwitchError, setTenantSwitchError] = useState<string | null>(null);

  async function handleTenantChange(event: ChangeEvent<HTMLSelectElement>) {
    const tenantId = event.target.value;
    setIsSwitchingTenant(true);
    setTenantSwitchError(null);
    try {
      const nextTenant = await getDemoTenantByIdFn({ data: { tenantId } });
      setSelectedTenant(nextTenant);
    } catch {
      setTenantSwitchError("Não foi possível carregar a organização selecionada.");
    } finally {
      setIsSwitchingTenant(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#inicio"
        className="sr-only z-10 rounded-md bg-card px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir para o conteúdo
      </a>

      <div className="bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 sm:px-7 lg:pt-8 lg:pb-7">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight">GESTOQUE</p>
            <p className="text-xs text-sidebar-foreground/75">Gestão escoteira</p>
          </div>
        </div>
        <nav
          aria-label="Navegação principal"
          className="border-t border-sidebar-foreground/15 px-3 py-2.5 sm:px-5 lg:mx-4 lg:px-0 lg:py-5"
        >
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            <li>
              <a
                href="/?acesso=institucional"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-sidebar-accent"
              >
                <UserRound className="size-4" aria-hidden="true" />
                Acesso institucional
              </a>
            </li>
            {navigation.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none sm:px-3 sm:text-sm lg:px-4 lg:py-3"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="min-w-0">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3.5 sm:px-8 lg:px-10">
            <p className="text-sm font-semibold">Fundação da Plataforma</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent/35 px-3 py-1.5 text-xs font-semibold text-accent-foreground">
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              Ambiente de demonstração
            </span>
          </div>
        </header>

        <main
          id="inicio"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9 lg:px-10"
        >
          <section className="relative isolate overflow-hidden rounded-2xl bg-sidebar px-6 py-8 text-sidebar-foreground sm:px-9 sm:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-1/3 overflow-hidden sm:block"
            >
              <div className="absolute -top-20 -right-24 size-80 rounded-full border border-sidebar-foreground/20" />
              <div className="absolute -top-8 -right-12 size-56 rounded-full border border-accent/35" />
            </div>
            <div className="mb-5 h-1 w-9 rounded-full bg-accent" aria-hidden="true" />
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Área de trabalho</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-sidebar-foreground/85 sm:text-base">
              Consulte e alterne as organizações fictícias disponíveis nesta demonstração do
              GESTOQUE.
            </p>
          </section>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-accent/50 bg-accent/20 px-4 py-3.5 text-sm text-accent-foreground">
            <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
            <p>
              <strong className="font-semibold">Dados fictícios.</strong> Use apenas informações de
              demonstração.
            </p>
          </div>

          <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card id="organizacao" className="scroll-mt-4 rounded-2xl shadow-sm">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold tracking-tight">Organização</h2>
              </CardHeader>
              <CardContent>
                <Label htmlFor="demo-tenant">Organização demonstrativa</Label>
                <select
                  id="demo-tenant"
                  value={selectedTenant.id}
                  onChange={handleTenantChange}
                  disabled={isSwitchingTenant}
                  className="mt-2.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
                >
                  {tenants.map((tenant) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </option>
                  ))}
                </select>
                {isSwitchingTenant && (
                  <p className="mt-2 text-sm text-muted-foreground" role="status">
                    Carregando organização…
                  </p>
                )}
                {tenantSwitchError && (
                  <p className="mt-2 text-sm text-destructive" role="alert">
                    {tenantSwitchError}
                  </p>
                )}
                <dl aria-live="polite" className="mt-5 min-w-0 rounded-xl bg-muted px-4 py-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Identificador fictício
                  </dt>
                  <dd className="mt-1 wrap-anywhere font-mono text-sm">{selectedTenant.id}</dd>
                </dl>
              </CardContent>
            </Card>

            <Card id="usuario" className="scroll-mt-4 rounded-2xl shadow-sm">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <Avatar aria-hidden="true">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <UserRound className="size-5" />
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-lg font-semibold tracking-tight">Usuário</h2>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-semibold">Sem sessão autenticada</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  A escolha de uma organização nesta tela vale apenas para a demonstração e não
                  concede acesso operacional.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
