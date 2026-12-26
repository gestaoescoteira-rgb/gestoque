import { createFileRoute } from "@tanstack/react-router";

import { DemoWorkspace } from "@/components/demo-workspace";
import { AccessPanel } from "@/components/access-panel";
import { getDefaultDemoTenantFn, listDemoTenantsFn } from "@/domain/tenant/tenant.functions";

export const Route = createFileRoute("/")({
  validateSearch: (query: Record<string, unknown>): { acesso?: "institucional" } =>
    query["acesso"] === "institucional" ? { acesso: "institucional" } : {},
  loaderDeps: ({ search }) => ({ access: search.acesso === "institucional" }),
  loader: async ({ deps }) => {
    if (deps.access) return null;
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
  const demo = Route.useLoaderData();
  if (!demo) return <AccessPanel />;
  const { defaultTenant, tenants } = demo;
  return <DemoWorkspace defaultTenant={defaultTenant} tenants={tenants} />;
}
