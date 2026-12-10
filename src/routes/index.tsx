import { createFileRoute } from "@tanstack/react-router";

import { DemoWorkspace } from "@/components/demo-workspace";
import { getDefaultDemoTenantFn, listDemoTenantsFn } from "@/domain/tenant/tenant.functions";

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
  return <DemoWorkspace defaultTenant={defaultTenant} tenants={tenants} />;
}
