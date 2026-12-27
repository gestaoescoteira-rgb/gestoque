import { createHash } from "node:crypto";
import { authenticate, lifetime, mailbox, uuid } from "./protocol";

type Env = {
  INVITATION_DELIVERY_KEY?: string;
  RESEND_API_KEY: string;
  INVITATION_FROM: string;
  EVENTS: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(request: Request): Promise<Response> };
  };
};
type Receipt = { digest: string; accepted: boolean };
type State = {
  blockConcurrencyWhile<T>(fn: () => Promise<T>): Promise<T>;
  storage: {
    get(key: string): Promise<Receipt | undefined>;
    put(key: string, value: Receipt): Promise<void>;
    setAlarm(at: number): Promise<void>;
    deleteAll(): Promise<void>;
  };
};
const reply = (status: number) =>
  new Response(null, { status, headers: { "cache-control": "no-store" } });

export default {
  async fetch(req: Request, env: Env) {
    try {
      const input = await authenticate(req, env.INVITATION_DELIVERY_KEY);
      if (!input) return reply(403);
      const id = env.EVENTS.idFromName(input.data.eventId);
      return await env.EVENTS.get(id).fetch(
        new Request(req.url, { method: "POST", headers: req.headers, body: input.body }),
      );
    } catch {
      return reply(503);
    }
  },
};

export class InvitationEvent {
  constructor(
    private state: State,
    private env: Env,
  ) {}
  async alarm() {
    await this.state.storage.deleteAll();
  }
  async fetch(req: Request) {
    try {
      const input = await authenticate(req, this.env.INVITATION_DELIVERY_KEY);
      if (!input) return reply(403);
      const { data, deadline, body } = input;
      const { RESEND_API_KEY, INVITATION_FROM } = this.env;
      if (!RESEND_API_KEY || !mailbox(INVITATION_FROM)) return reply(503);
      const digest = createHash("sha256").update(body).digest("hex");
      // Persist before external I/O. Even after eviction or a lost response,
      // only an institutionally authorized new event can trigger another send.
      const prior = await this.state.blockConcurrencyWhile(async () => {
        const stored = await this.state.storage.get("receipt");
        if (!stored) {
          await this.state.storage.setAlarm(Date.now() + lifetime + 60000);
          await this.state.storage.put("receipt", { digest, accepted: false });
        }
        return stored;
      });
      const remaining = deadline - Date.now();
      if (remaining <= 0) return reply(408);
      if (prior) return reply(prior.digest !== digest ? 409 : prior.accepted ? 204 : 503);
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(remaining),
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + RESEND_API_KEY,
          "idempotency-key": data.eventId,
        },
        body: JSON.stringify({
          from: INVITATION_FROM,
          to: [data.address],
          subject: "GESTOQUE — Convite institucional (desenvolvimento)",
          text: [
            "Você recebeu um convite institucional no ambiente de desenvolvimento do GESTOQUE.",
            "Convite: " + data.invitationId,
            "Validade (UTC): " + data.expiresAt,
            "Código confidencial: " + data.secret,
            "Use o código somente no GESTOQUE após se autenticar. Não o compartilhe. Se desconhece este convite, ignore a mensagem.",
          ].join("\n\n"),
        }),
      });
      if (response.status !== 200) return reply(502);
      const result = (await response.json()) as { id?: unknown };
      if (typeof result?.id !== "string" || !uuid.test(result.id) || Date.now() >= deadline)
        return reply(502);
      await this.state.storage.put("receipt", { digest, accepted: true });
      return reply(204);
    } catch {
      return reply(503);
    }
  }
}
