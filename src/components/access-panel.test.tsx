import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccessPanel } from "./access-panel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("does not submit credentials without the configured challenge", () => {
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
  render(<AccessPanel />);
  expect(screen.getByRole("alert").textContent).toContain("bloqueado");
  expect(screen.getByRole("button", { name: "Entrar", pressed: true })).toBeTruthy();
  expect(screen.getByText("Entrar", { selector: "fieldset button" }).hasAttribute("disabled")).toBe(
    true,
  );
});

it("uses an in-memory session and submits only the independent M1-009 reference", async () => {
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "test");
  vi.stubGlobal("turnstile", {
    render: (node: HTMLElement) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = "cf-turnstile-response";
      input.value = "fixture";
      node.append(input);
      return "fixture";
    },
    remove: vi.fn(),
  });
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({ access_token: "test-access", refresh_token: "test-refresh" }),
    )
    .mockResolvedValueOnce(Response.json({ recorded: true, accessGranted: false }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", request);
  const reference = "00000000-0000-4000-8000-000000000009";
  window.history.replaceState(null, "", "/?acesso=institucional#decision=M1-009:" + reference);
  render(<AccessPanel />);
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "user@example.invalid" } });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "fixture" } });
  fireEvent.click(screen.getByText("Entrar", { selector: "fieldset button" }));
  expect((await screen.findByDisplayValue(reference)).getAttribute("name")).toBe("reference");
  expect(window.location.hash).toBe("");
  expect(request).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Executar decisão" }));
  await screen.findByText("Operação registrada.");
  expect(request).toHaveBeenNthCalledWith(
    2,
    "/api/identity",
    expect.objectContaining({
      body: JSON.stringify({ action: "M1-009", reference }),
      headers: expect.objectContaining({ authorization: "Bearer test-access" }),
    }),
  );
  expect(document.body.textContent).not.toContain("test-access");
  fireEvent.click(screen.getByText("Encerrar sessões", { selector: "nav button" }));
  fireEvent.click(screen.getByText("Encerrar sessões", { selector: "fieldset button" }));
  await waitFor(() => expect(screen.getByLabelText("Senha")).toBeTruthy());
  expect(screen.queryByLabelText("Operação")).toBeNull();
});
