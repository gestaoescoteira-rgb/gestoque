import { useState, type FormEvent } from "react";

const authUrl = "https://delwrnylxxrxgiqaoono.supabase.co";
const publicKey = "sb_publishable_RduwSw9q1Lvy4hRa6alq_Q_Lpy6roNS";

/** One-shot development verification, not a persistent operational session. */
export function TenantMembershipCheck() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      const login = await fetch(authUrl + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { apikey: publicKey, "content-type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
        cache: "no-store",
        redirect: "error",
      });
      form.reset();
      if (!login.ok) throw new Error("Login rejected");
      const session: unknown = await login.json();
      if (
        typeof session !== "object" ||
        session === null ||
        !("access_token" in session) ||
        typeof session.access_token !== "string"
      ) {
        throw new Error("Invalid session");
      }
      const response = await fetch("/api/tenant-context", {
        method: "POST",
        headers: {
          authorization: "Bearer " + session.access_token,
          "content-type": "application/json",
        },
        body: JSON.stringify({ tenantId: data.get("tenantId") }),
        cache: "no-store",
        redirect: "error",
      });
      if (!response.ok) throw new Error("Membership rejected");
      setMessage("Vínculo confirmado. Nenhuma permissão operacional foi concedida.");
    } catch {
      setMessage("Não foi possível confirmar a identidade e o vínculo.");
    } finally {
      form.reset();
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-5">
      <h2 className="font-semibold">Verificação autenticada de vínculo — desenvolvimento</h2>
      <p className="mt-2 text-sm">Use somente uma conta de teste e um Tenant sintético.</p>
      <form onSubmit={verify} className="mt-4 grid gap-3">
        <label>
          E-mail de teste
          <input className="block w-full rounded border p-2" name="email" type="email" required />
        </label>
        <label>
          Senha
          <input
            className="block w-full rounded border p-2"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          Identificador do Tenant
          <input className="block w-full rounded border p-2" name="tenantId" required />
        </label>
        <button className="rounded bg-primary p-2 text-primary-foreground" disabled={busy}>
          {busy ? "Verificando…" : "Verificar vínculo"}
        </button>
      </form>
      <p role="status" className="mt-3 text-sm">
        {message}
      </p>
    </section>
  );
}
