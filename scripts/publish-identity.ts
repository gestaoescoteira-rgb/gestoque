import pg from "pg";
import { pathToFileURL } from "node:url";

// Run only in the independent publisher. The database identifies the issuer
// by session_user. The receipt contains no identity data or invitation secret.
export async function publishIdentity(
  client: pg.Client,
  category: string,
  document: Record<string, unknown>,
) {
  const management = ["management", "competence", "approval", "entitlement"].includes(category);
  const action =
    category === "link"
      ? "M1-009"
      : category === "act" || (category === "management" && !("revoke" in document))
        ? document["action"]
        : null;
  if (action !== null && (typeof action !== "string" || !/^[A-Za-z0-9_-]+$/.test(action)))
    throw new Error();
  const { rows } = await client.query<{ id: string }>(
    management
      ? "SELECT gestoque_stock.publish_access_instrument($1,$2) AS id"
      : "SELECT gestoque_stock.publish_identity_evidence($1,$2) AS id",
    [category, document],
  );
  const id = rows[0]?.id;
  if (!id) throw new Error();
  return action ? { id, path: "/?acesso=institucional#decision=" + action + ":" + id } : { id };
}

async function main() {
  const connectionString = process.env["IDENTITY_PUBLISHER_DATABASE_URL"];
  if (!connectionString) throw new Error();
  const url = new URL(connectionString);
  if (url.protocol !== "postgresql:" || url.search || url.hash || !url.username || !url.hostname)
    throw new Error();
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: true },
    connectionTimeoutMillis: 10000,
  });
  let input = "";
  for await (const chunk of process.stdin.setEncoding("utf8")) input += chunk;
  const { category, document } = JSON.parse(input);
  try {
    await client.connect();
    const receipt = await publishIdentity(client, category, document);
    process.stdout.write(JSON.stringify(receipt) + "\n");
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch(() => {
    console.error("Publicação não confirmada. Confira a base institucional antes de repetir.");
    process.exitCode = 1;
  });
