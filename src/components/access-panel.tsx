import { useEffect, useRef, useState, type FormEvent } from "react";
import { Compass, KeyRound, Users, ShieldCheck, Building2, LogOut } from "lucide-react";

type Session = { access_token: string; refresh_token: string };
const groups = [
  [
    "Perfis e escopos",
    [
      ["M1-012", "Consultar perfis"],
      ["M1-013", "Conceder perfil"],
      ["M1-014", "Alterar perfil"],
      ["M1-015", "Revogar perfil"],
      ["M1-016", "Consultar escopos"],
      ["M1-017", "Conceder escopo"],
      ["M1-018", "Alterar escopo"],
      ["M1-019", "Revogar escopo"],
    ],
  ],
  [
    "Identidade",
    [
      ["M1-001", "Consultar cadastro"],
      ["M1-002", "Criar cadastro"],
      ["M1-004", "Ativar identidade"],
      ["suspend", "Suspender"],
      ["inactivate", "Inativar"],
      ["reactivate", "Reativar identidade"],
    ],
  ],
  [
    "Convites",
    [
      ["M1-020", "Criar convite"],
      ["M1-021", "Consultar convite"],
      ["M1-022", "Reenviar convite"],
      ["M1-023", "Renovar convite"],
      ["M1-024", "Cancelar convite"],
      ["M1-025", "Responder ao convite"],
    ],
  ],
  [
    "Vínculo e acesso",
    [
      ["M1-008", "Associar ao Tenant"],
      ["onboarding", "Concluir onboarding"],
      ["M1-009", "Ativar ou revalidar vínculo"],
      ["first_access_check", "Verificar primeiro acesso"],
    ],
  ],
] as const;
const labels: Record<string, string> = {
  login: "Entrar",
  recover: "Solicitar código",
  reset: "Redefinir senha",
  change: "Alterar senha",
  refresh: "Renovar sessão",
  logout: "Encerrar sessões",
  context: "Verificar vínculo",
  identity: "Executar decisão",
};
const statusNames: Record<string, string> = {
  pre_registered: "pré-cadastro",
  active: "ativa",
  suspended: "suspensa",
  inactivated: "inativa",
  revalidation_required: "aguarda revalidação",
  pending: "pendente",
  accepted: "aceito",
  refused: "recusado",
  expired: "expirado",
  cancelled: "cancelado",
};
const input =
  "mt-1.5 block w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base font-normal focus:ring-2 focus:ring-primary";
type Challenge = {
  render: (node: HTMLElement, options: { sitekey: string }) => string;
  remove: (id: string) => void;
};

function Captcha() {
  const node = useRef<HTMLDivElement>(null);
  const key = import.meta.env["VITE_TURNSTILE_SITE_KEY"];
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!key) return;
    const host = window as Window & { turnstile?: Challenge };
    let widget: string | undefined;
    const render = () => {
      if (host.turnstile && node.current)
        widget = host.turnstile.render(node.current, { sitekey: key });
    };
    const unavailable = () => setFailed(true);
    let script = document.querySelector<HTMLScriptElement>("script[data-access-challenge]");
    if (!script) {
      script = document.createElement("script");
      script.dataset["accessChallenge"] = "true";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      document.head.appendChild(script);
    }
    if (host.turnstile) render();
    else script.addEventListener("load", render);
    script.addEventListener("error", unavailable);
    return () => {
      script.removeEventListener("load", render);
      script.removeEventListener("error", unavailable);
      if (widget) host.turnstile?.remove(widget);
    };
  }, [key]);
  return !key || failed ? (
    <p role="alert" className="text-sm text-destructive">
      Verificação de segurança indisponível. O envio está bloqueado.
    </p>
  ) : (
    <div ref={node} />
  );
}

function readSession(value: unknown): Session {
  if (
    !value ||
    typeof value !== "object" ||
    !("access_token" in value) ||
    !("refresh_token" in value) ||
    typeof value.access_token !== "string" ||
    !value.access_token ||
    typeof value.refresh_token !== "string" ||
    !value.refresh_token
  )
    throw new Error();
  return { access_token: value.access_token, refresh_token: value.refresh_token };
}

export function AccessPanel() {
  const [receipt, setReceipt] = useState<{ action: string; reference: string } | null>(null);
  useEffect(() => {
    const match = /^#decision=([a-zA-Z0-9_-]+):([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/.exec(
      window.location.hash,
    );
    if (
      !match?.[1] ||
      !match[2] ||
      !groups.some(([, items]) => items.some(([code]) => code === match[1]))
    )
      return;
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
    setReceipt({ action: match[1], reference: match[2] });
  }, []);
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState("login"),
    [operation, setOperation] = useState("M1-001");
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [generation, setGeneration] = useState(0);
  const challenge = ["login", "recover", "reset", "change"].includes(mode);
  const nav = session
    ? ([
        ["identity", "Identidades e vínculos", Users],
        ["context", "Contexto Tenant", Building2],
        ["change", "Alterar senha", KeyRound],
        ["refresh", "Renovar sessão", ShieldCheck],
        ["logout", "Encerrar sessões", LogOut],
      ] as const)
    : ([
        ["login", "Entrar", KeyRound],
        ["recover", "Recuperar acesso", ShieldCheck],
        ["reset", "Já tenho um código", Users],
      ] as const);
  function go(next: string) {
    setMode(next);
    setMessage("");
    setOperation("M1-001");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget,
      fields = new FormData(form);
    const field = (key: string) => String(fields.get(key) ?? "");
    const scope = field("scope"),
      captcha = field("cf-turnstile-response");
    if (challenge && !captcha) {
      setMessage("Conclua a verificação de segurança.");
      return;
    }
    let url = "/api/credentials";
    let body: Record<string, string> = { action: mode };
    if (challenge) {
      body = { action: mode, email: field("email").trim(), captcha };
      if (mode !== "recover") body["password"] = field("password");
      if (mode === "change") body["currentPassword"] = field("currentPassword");
      if (mode === "reset") body["otp"] = field("otp").trim();
    } else if (mode === "identity") {
      url = "/api/identity";
      body = { action: operation, reference: field("reference").trim() };
      if (operation === "M1-025") {
        body["decision"] = field("decision");
        body["secret"] = field("secret").trim();
      }
    } else if (mode === "context") {
      url = "/api/tenant-context";
      body = { tenantId: field("tenantId").trim() };
    } else if (mode === "refresh" && session) body["refreshToken"] = session.refresh_token;
    else if (mode === "logout") body["scope"] = scope;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(url, {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        credentials: "omit",
        headers: {
          "content-type": "application/json",
          ...(session ? { authorization: "Bearer " + session.access_token } : {}),
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      const result = res.status === 204 ? {} : await res.json();
      let notice = "Operação registrada.";
      if (mode === "login" || mode === "refresh" || mode === "change") {
        setSession(readSession(mode === "change" ? result.session : result));
        go("identity");
        if (mode === "login" && receipt) setOperation(receipt.action);
        notice =
          mode === "login"
            ? "Identidade autenticada. Cada operação exige autorização própria."
            : mode === "change"
              ? "Senha alterada e sessão renovada."
              : "Sessão renovada.";
      } else if (mode === "recover") {
        go("reset");
        notice = "Se o endereço estiver habilitado, você receberá o código por e-mail.";
      } else if (mode === "reset") {
        go("login");
        notice = "Senha redefinida. Entre novamente.";
      } else if (mode === "logout") {
        if (scope !== "others") {
          setSession(null);
          go("login");
        }
        notice = "Encerramento confirmado.";
      } else if (mode === "context") notice = "Vínculo confirmado para o Tenant solicitado.";
      else if (
        mode === "identity" &&
        ["M1-012", "M1-016"].includes(operation) &&
        Array.isArray(result.assignments)
      )
        notice =
          result.assignments
            .map((item: Record<string, string | null>) =>
              [
                item["profile"],
                item["operation"],
                item["organization"],
                item["data"],
                item["until"],
                item["id"],
              ]
                .filter(Boolean)
                .join(" · "),
            )
            .join("\n") || "Nenhuma atribuição vigente.";
      else if (result.deliveryConfirmed === false)
        notice =
          "Convite registrado. Entrega não confirmada. Verifique o histórico antes de solicitar novo envio.";
      else if (result.invitation)
        notice =
          "Convite: " +
          (statusNames[result.invitation.status] ?? "consultado") +
          " · " +
          result.invitation.purpose;
      else if (result.status)
        notice = "Identidade: " + (statusNames[result.status] ?? "consultada") + ".";
      else if (result.deliveryConfirmed === true)
        notice = "Convite registrado e entrega confirmada.";
      if (mode === "identity" || mode === "logout") setReceipt(null);
      setMessage(notice);
    } catch {
      if (mode === "logout" && scope !== "others") {
        setSession(null);
        go("login");
        setMessage("Sessão removida deste painel. O servidor não confirmou o encerramento.");
      } else
        setMessage(
          "Operação não confirmada. Verifique os dados e a autorização antes de tentar novamente.",
        );
    } finally {
      form.reset();
      setGeneration((n) => n + 1);
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-7 flex items-center gap-3">
          <Compass className="size-8 text-primary" />
          <strong className="text-xl tracking-tight">GESTOQUE</strong>
          <span className="ml-auto text-sm text-muted-foreground">Acesso institucional</span>
        </header>
        <div className="grid overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-[16rem_1fr]">
          <nav
            className="flex flex-wrap content-start gap-2 bg-sidebar p-4 text-sidebar-foreground md:flex-col md:p-6"
            aria-label="Acesso institucional"
          >
            {nav.map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                disabled={busy}
                aria-pressed={mode === value}
                onClick={() => go(value)}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm hover:bg-sidebar-accent aria-pressed:bg-sidebar-accent aria-pressed:font-bold"
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </nav>
          <section className="min-w-0 p-5 sm:p-9">
            <h1 className="mb-2 text-2xl font-semibold tracking-tight">
              {mode === "identity" ? "Identidades e vínculos" : labels[mode]}
            </h1>
            <p className="mb-6 text-sm text-muted-foreground">
              {mode === "identity"
                ? "Use a referência individual da decisão institucional. O servidor verifica o destinatário e o Tenant."
                : session
                  ? "A sessão fica somente na memória desta página."
                  : "Use o endereço verificado da sua conta institucional."}
            </p>
            <form key={mode} onSubmit={submit}>
              <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-medium">
                {challenge && (
                  <label>
                    E-mail
                    <input
                      className={input}
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                    />
                  </label>
                )}
                {mode === "reset" && (
                  <label>
                    Código recebido
                    <input className={input} name="otp" autoComplete="one-time-code" required />
                  </label>
                )}
                {mode === "change" && (
                  <label>
                    Senha atual
                    <input
                      className={input}
                      name="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                )}
                {challenge && mode !== "recover" && (
                  <label>
                    {mode === "login" ? "Senha" : "Nova senha"}
                    <input
                      className={input}
                      name="password"
                      type="password"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      required
                    />
                  </label>
                )}
                {mode === "identity" && (
                  <>
                    <label>
                      Operação
                      <select
                        className={input}
                        value={operation}
                        onChange={(e) => {
                          setOperation(e.target.value);
                          setMessage("");
                        }}
                      >
                        {groups.map(([name, items]) => (
                          <optgroup key={name} label={name}>
                            {items.map(([id, title]) => (
                              <option value={id} key={id}>
                                {title}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </label>
                    <label>
                      Referência da decisão
                      <input
                        key={operation}
                        className={input}
                        name="reference"
                        defaultValue={receipt?.action === operation ? receipt.reference : ""}
                        autoComplete="off"
                        required
                      />
                    </label>
                    {operation === "M1-025" && (
                      <>
                        <label>
                          Código individual do convite
                          <input
                            className={input}
                            name="secret"
                            type="password"
                            autoComplete="off"
                            required
                          />
                        </label>
                        <label>
                          Resposta
                          <select className={input} name="decision" defaultValue="" required>
                            <option value="" disabled>
                              Escolha uma resposta
                            </option>
                            <option value="accept">Aceitar</option>
                            <option value="refuse">Recusar</option>
                          </select>
                        </label>
                      </>
                    )}
                  </>
                )}
                {mode === "context" && (
                  <label>
                    Identificador do Tenant
                    <input className={input} name="tenantId" required />
                  </label>
                )}
                {mode === "logout" && (
                  <label>
                    Sessões
                    <select className={input} name="scope">
                      <option value="local">Somente esta</option>
                      <option value="others">Todas as outras</option>
                      <option value="global">Todas, inclusive esta</option>
                    </select>
                  </label>
                )}
                {challenge && <Captcha key={generation} />}
                <button
                  disabled={busy || (challenge && !import.meta.env["VITE_TURNSTILE_SITE_KEY"])}
                  className="rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {busy ? "Aguarde…" : labels[mode]}
                </button>
              </fieldset>
            </form>
            <p role="status" className="mt-4 text-sm">
              <span className="whitespace-pre-line break-all">{message}</span>
            </p>
          </section>
        </div>
        {!session && (
          <a className="mt-6 inline-block text-sm underline" href="/">
            Voltar à demonstração
          </a>
        )}
      </div>
    </main>
  );
}
