import { randomUUID, randomBytes } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { deliveryRequest, lifetime } from "./protocol";
import worker, { InvitationEvent } from "./worker";

afterEach(() => {
  vi.unstubAllGlobals();
});

function fixture() {
  const key = randomBytes(32).toString("hex");
  const data = {
    eventId: randomUUID(),
    invitationId: randomUUID(),
    secret: randomBytes(32).toString("hex"),
    address: "recipient@example.org",
    expiresAt: new Date(Date.now() + 60000).toISOString(),
  };
  const send = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ id: randomUUID() }),
  );
  vi.stubGlobal("fetch", send);
  let receipt: { digest: string; accepted: boolean } | undefined;
  let lock = Promise.resolve();
  const state = {
    blockConcurrencyWhile<T>(fn: () => Promise<T>) {
      const result = lock.then(fn);
      lock = result.then(() => {});
      return result;
    },
    storage: {
      get: async () => receipt,
      put: async (_: string, value: NonNullable<typeof receipt>) => {
        receipt = value;
      },
      setAlarm: async () => {},
      deleteAll: async () => {
        receipt = undefined;
      },
    },
  };
  const env = {
    INVITATION_DELIVERY_KEY: key,
    RESEND_API_KEY: "test",
    INVITATION_FROM: "sender@example.org",
    EVENTS: {
      idFromName: (id: string) => id,
      get: (): InvitationEvent => new InvitationEvent(state, env),
    },
  };
  const run = (req = deliveryRequest(data, key)) => worker.fetch(req, env);
  return { data, key, send, run, stored: () => JSON.stringify(receipt) };
}

it("rejects unsigned, altered, expired and overlong invitations before dispatch", async () => {
  const { data, key, send, run } = fixture();
  const req = deliveryRequest(data, key);
  req.headers.delete("x-signature");
  const altered = deliveryRequest(data, key);
  altered.headers.set("idempotency-key", randomUUID());
  for (const request of [
    req,
    altered,
    deliveryRequest(data, "0".repeat(64)),
    ...[-1, lifetime + 60000].map((ms) =>
      deliveryRequest({ ...data, expiresAt: new Date(Date.now() + ms).toISOString() }, key),
    ),
  ]) {
    expect((await run(request)).status).toBe(403);
  }
  expect(send).not.toHaveBeenCalled();
});

it("reserves once across concurrent calls and rejects conflicting reuse", async () => {
  const { data, key, send, run, stored } = fixture();
  await Promise.all([run(), run()]);
  const replay = await run();
  expect(replay.status).toBe(204);
  expect(await replay.text()).toBe("");
  expect((await run(deliveryRequest({ ...data, address: "other@example.org" }, key))).status).toBe(
    409,
  );
  expect(send).toHaveBeenCalledTimes(1);
  const [url, init] = send.mock.calls[0]!;
  expect(url).toBe("https://api.resend.com/emails");
  expect(init.headers).toMatchObject({ "idempotency-key": data.eventId });
  expect(JSON.parse(String(init.body))).toMatchObject({
    to: [data.address],
    text: expect.stringContaining(data.secret),
  });
  expect(stored()).not.toContain(data.secret);
  expect(stored()).not.toContain(data.address);
});

it.each(["lost", "invalid", "limited"])(
  "keeps %s provider responses unconfirmed without retry",
  async (mode) => {
    const { send, run, data } = fixture();
    send.mockImplementationOnce(async () => {
      if (mode === "lost") throw Error(data.secret);
      return Response.json({ error: data.secret }, { status: mode === "limited" ? 429 : 200 });
    });
    const result = await run();
    expect(result.ok).toBe(false);
    expect(await result.text()).toBe("");
    expect((await run()).ok).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
  },
);
