# Notion as the project tracker (MCP setup)

This repo is configured to talk to Notion through the **Notion MCP server**, so Claude Code
can create and update tasks directly in a Notion database. The connection is defined in
[`.mcp.json`](../.mcp.json) at the repo root.

> Heads up: adding/editing `.mcp.json` does **not** affect an already-running Claude Code
> session. Start a **new** session after completing the steps below.

## 1. Create a Notion integration & token

1. Go to https://www.notion.so/profile/integrations and create a **new internal integration**.
2. (Optional) Restrict its capabilities — read + insert + update content is enough for tasks.
3. Copy the **integration secret** — it looks like `ntn_********`.

## 2. Share your tasks database with the integration

Notion integrations only see pages explicitly shared with them:

1. Create (or open) the database you want to use as the project board.
2. Open the page's `•••` menu → **Connections** → **Connect to** → select your integration.

## 3. Provide the token as an environment variable

`.mcp.json` reads the token from `NOTION_TOKEN` (it is **not** committed — only the variable
reference is). Set it where your Claude Code session runs:

- **Local CLI:** export it in your shell profile, e.g. `export NOTION_TOKEN="ntn_..."`.
- **Claude Code on the web:** add `NOTION_TOKEN` as an environment variable in the
  environment's configuration. See
  https://code.claude.com/docs/en/claude-code-on-the-web.

## 4. Network access (web/remote environments only)

The MCP server calls `api.notion.com`. In a managed remote environment the outbound
**network policy** must allow that host, or the server can connect locally but every Notion
API call will fail. Pick/configure a policy that permits `api.notion.com` when creating the
environment (same docs link as above). On a local machine this just works.

## 5. Start a new session and verify

Open the project in a fresh Claude Code session. You should be prompted to approve the
`notion` MCP server, after which tools like creating/updating Notion pages become available.
A quick check: ask Claude to "list my Notion databases" or "create a task page in
<database name>".

---

### Alternative: Notion's hosted MCP server (OAuth)

Notion also offers a hosted server (`https://mcp.notion.com/mcp`, OAuth-based) documented at
https://developers.notion.com/docs/mcp. It avoids managing a token, but the OAuth flow needs
an interactive browser, which is awkward in headless/remote sessions — hence the token-based
local server above is the default here. To use it instead, replace the `notion` entry in
`.mcp.json` with:

```json
{
  "mcpServers": {
    "notion": { "type": "http", "url": "https://mcp.notion.com/mcp" }
  }
}
```
