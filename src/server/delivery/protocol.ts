import { createHmac, timingSafeEqual } from "node:crypto";
import type { Delivery } from "../data/identity-decisions.server";

const endpoint = "https://delivery.internal/invitation";
export const validKey = (key?: string): key is string =>
  typeof key === "string" && /^[a-f0-9]{64}$/.test(key);

function sign(key: string, time: string, body: string) {
  return createHmac("sha256", key)
    .update("invitation-dev:" + time + ":" + body)
    .digest();
}

export function deliveryRequest(data: Delivery, key: string) {
  const time = String(Date.now());
  const body = JSON.stringify(data);
  return new Request(endpoint, {
    method: "POST",
    redirect: "error",
    body,
    signal: AbortSignal.timeout(5000),
    headers: {
      "content-type": "application/json",
      "idempotency-key": data.eventId,
      "x-issued-at": time,
      "x-signature": sign(key, time, body).toString("hex"),
    },
  });
}

export const uuid = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
export const mailbox = (s: string) =>
  typeof s === "string" &&
  s.length <= 254 &&
  /^[a-zA-Z0-9._%+'-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(s);
export const lifetime = 72 * 3600000;

export async function authenticate(req: Request, key?: string) {
  const time = req.headers.get("x-issued-at");
  const mac = req.headers.get("x-signature");
  if (
    !validKey(key) ||
    req.method !== "POST" ||
    req.url !== endpoint ||
    req.headers.get("content-type") !== "application/json" ||
    !time ||
    !/^\d{13}$/.test(time) ||
    !mac ||
    !validKey(mac)
  )
    return;
  const body = await req.text();
  if (body.length > 2048 || !timingSafeEqual(sign(key, time, body), Buffer.from(mac, "hex")))
    return;
  const d: Delivery = JSON.parse(body);
  if (
    !d ||
    Object.keys(d).length !== 5 ||
    !mailbox(d.address) ||
    !validKey(d.secret) ||
    typeof d.invitationId !== "string" ||
    !uuid.test(d.invitationId) ||
    d.eventId !== req.headers.get("idempotency-key") ||
    !uuid.test(d.eventId) ||
    typeof d.expiresAt !== "string"
  )
    return;
  const expires = Date.parse(d.expiresAt);
  const now = Date.now();
  if (
    !Number.isFinite(expires) ||
    new Date(expires).toISOString() !== d.expiresAt ||
    expires <= now ||
    expires > now + lifetime ||
    Number(time) > now + 1000 ||
    now - Number(time) >= 4000
  )
    return;
  return { data: d, deadline: Math.min(expires, Number(time) + 4000), body };
}
