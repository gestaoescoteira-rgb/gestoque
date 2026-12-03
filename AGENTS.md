<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Documentation lives in `docs/`, indexed in `docs/README.md`.** `docs/mestre/` holds the four official master documents (requirements, master roadmap, implementation matrix, profiles matrix) in PDF format. `docs/especificacao/` holds the official conceptual architecture, decisions, rules, and related specifications in PDF format. Markdown (`.md`) extractions of master documents and text (`.txt`) extractions of specifications are disregarded: they are not publication requirements or part of the documentary baseline. The PDFs are the authoritative published files. They are the source of truth: read the relevant ones before building or changing a feature, and store new documents the user sends the same way. Why: the user defines the system through these documents, not through chat.
- **Work follows the phases and gates in `roadmap.md`**, which mirrors the master roadmap. Why: each phase depends on the previous one being approved by the user.
