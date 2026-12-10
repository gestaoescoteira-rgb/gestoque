import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DemoWorkspace } from "./demo-workspace";
import { demoTenant, demoTenants, secondDemoTenant } from "@/domain/tenant/demo-tenant";

const lookup = vi.hoisted(() => vi.fn());
vi.mock("@/domain/tenant/tenant.functions", () => ({ getDemoTenantByIdFn: lookup }));

afterEach(() => {
  cleanup();
  lookup.mockReset();
});

describe("Demonstration workspace", () => {
  it("exposes the available sections and identifies the demonstration and user state", () => {
    render(<DemoWorkspace defaultTenant={demoTenant} tenants={demoTenants} />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "inicio");
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Organização" })).toHaveAttribute(
      "href",
      "#organizacao",
    );
    expect(screen.getByRole("link", { name: "Usuário" })).toHaveAttribute("href", "#usuario");
    expect(screen.getByText("Ambiente de demonstração")).toBeVisible();
    expect(screen.getByText("Sem sessão autenticada")).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Organização demonstrativa" })).toHaveValue(
      demoTenant.id,
    );
  });

  it("updates the visible organization only after the existing lookup succeeds", async () => {
    lookup
      .mockResolvedValueOnce(secondDemoTenant)
      .mockRejectedValueOnce(new Error("lookup failed"));
    render(<DemoWorkspace defaultTenant={demoTenant} tenants={demoTenants} />);
    const selector = screen.getByRole("combobox", { name: "Organização demonstrativa" });

    fireEvent.change(selector, { target: { value: secondDemoTenant.id } });
    expect(selector).toBeDisabled();
    expect(await screen.findByText(secondDemoTenant.id)).toBeVisible();
    expect(lookup).toHaveBeenLastCalledWith({ data: { tenantId: secondDemoTenant.id } });
    await waitFor(() => expect(selector).toHaveValue(secondDemoTenant.id));

    fireEvent.change(selector, { target: { value: demoTenant.id } });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível carregar a organização selecionada.",
    );
    expect(selector).toHaveValue(secondDemoTenant.id);
    expect(selector).toBeEnabled();
  });
});
