// Disposable DEL-10 subprocess. No environment credentials or application routes.
// The controller supplies one pre-bound provider parent per immutable request.
import process from "node:process";
import { open, readFile } from "node:fs/promises";
import { join } from "node:path";

async function persist(path, record) {
  const file = await open(path, "wx", 0o600);
  try {
    await file.writeFile(JSON.stringify(record));
    await file.sync();
  } finally {
    await file.close();
  }
  if (process.platform !== "win32") {
    const dir = await open(".", "r");
    try {
      await dir.sync();
    } finally {
      await dir.close();
    }
  }
}

async function run({ id, accessor, port, token, action }) {
  if (!/^[a-f0-9-]{36}$/.test(id) || !accessor || !Number.isInteger(port) || !token) throw Error();
  const key = join(".", id);
  async function request(endpoint, body) {
    return fetch("http://127.0.0.1:" + port + "/v1/auth/token/" + endpoint, {
      method: body ? "POST" : "GET",
      headers: { "X-Vault-Token": token, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
  }
  if (action === "issue") {
    // Never unlink the claim, including on timeout, crash or closure.
    try {
      await persist(key, { id, accessor });
    } catch (e) {
      if (e.code === "EEXIST") return "BLOCKED";
      throw e;
    }
    process.send("CLAIMED");
    await new Promise((resolve) => process.once("message", resolve));
    const self = await request("lookup-self");
    if (!self.ok) throw Error();
    const { data } = await self.json();
    if (data?.accessor !== accessor || data.meta?.order !== id) throw Error();
    const response = await request("create/" + id, {
      policies: ["fixture"],
      ttl: "30s",
      renewable: false,
      no_default_policy: true,
      meta: { order: id },
    });
    if (!response.ok) throw Error();
    process.send("SENT");
    await new Promise((resolve) => process.once("message", resolve));
    const { auth } = await response.json();
    if (!auth?.accessor || auth.renewable || auth.lease_duration > 30 || auth.lease_duration <= 0)
      throw Error();
    // Retain no bearer material. Child accessor only for the lab's independent assertions.
    await persist(key + ".receipt", { accessor: auth.accessor });
    return "RECORDED";
  }
  if (action !== "close") throw Error();
  const claim = JSON.parse(await readFile(key, "utf8"));
  if (claim.id !== id || claim.accessor !== accessor) throw Error();
  async function status() {
    const r = await request("lookup-accessor", { accessor });
    const body = await r.json();
    // Pinned 2.7.4 response for the pre-bound parent. No other 4xx,
    // timeout or generic permission error is evidence of termination.
    if (
      r.status === 400 &&
      body.errors?.length === 1 &&
      body.errors[0] === "1 error occurred:\n\t* invalid accessor\n\n"
    )
      return "ABSENT";
    if (!r.ok || body.data?.accessor !== accessor || body.data.meta?.order !== id) throw Error();
    return "LIVE";
  }
  if ((await status()) === "LIVE") {
    if (!(await request("revoke-accessor", { accessor })).ok) throw Error();
    process.send("REVOKED");
    await new Promise((resolve) => process.once("message", resolve));
  }
  if ((await status()) !== "ABSENT") throw Error();
  return "CLOSED";
}

process.once("message", async (input) => {
  let state = "UNKNOWN";
  try {
    state = await run(input);
  } catch {
    /* No retry or release on uncertain outcomes. */
  }
  process.send({ state, accessGranted: false }, () => process.disconnect());
});
