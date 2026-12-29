# WorkBot

WorkBot is an enterprise workflow platform. People submit work requests (title,
details, team, priority), and admins track them in a list and an overview
dashboard.

## Aim

- Give teams one place to raise and track internal work requests.
- Give admins a clear view of what is open, by status and by how recent it is.
- Expose the same data through a typed JSON API, and later through an MCP
  server, so tools and AI agents can read it too.
- Learn by building: each day adds a real, verified slice of the product.

## Tech stack

| Tool                     | What it is for                                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js 16 (App Router)  | One framework for pages, API routes and server actions, so frontend and backend live in one app.                                         |
| React 19                 | Builds the UI from components. Server Components by default, client components only where needed.                                        |
| TypeScript               | Static types catch mistakes before the code runs.                                                                                        |
| Zod                      | Validates data at runtime (form input, API bodies) and infers the TypeScript type from the same schema, so there is one source of truth. |
| Tailwind CSS 4           | Utility classes for styling, with no separate CSS files to maintain.                                                                     |
| shadcn/ui                | Copy-in UI components (button, table, card...) that we own and can edit.                                                                 |
| Radix UI (`radix-ui`)    | Unstyled, accessible primitives (focus, keyboard, ARIA) that shadcn/ui components are built on.                                          |
| class-variance-authority | Defines component variants (e.g. button sizes and colors) in a typed way.                                                                |
| `cn`                     | Joins and merges Tailwind class names without conflicts.                                                                                 |
| lucide-react             | Icon set used across the UI.                                                                                                             |
| tw-animate-css           | Animation utilities for Tailwind, used by shadcn/ui components.                                                                          |
| Vitest                   | Fast unit and render tests, run with `pnpm test`.                                                                                        |
| ESLint                   | Finds bugs and bad patterns. CI fails on any warning.                                                                                    |
| Prettier                 | One code format for everyone. A hook formats files after each edit.                                                                      |
| pnpm                     | Fast, disk-efficient package manager.                                                                                                    |
| GitHub Actions           | Runs `pnpm check` on every pull request and every push to `main`.                                                                        |

## Links

| What               | Where                                       |
| ------------------ | ------------------------------------------- |
| Production site    | https://workbot-ten.vercel.app              |
| Health check       | https://workbot-ten.vercel.app/api/health   |
| Vercel dashboard   | https://vercel.com/workbot1/workbot         |
| Linear (team `WB`) | https://linear.app/simsimbot/team/WB/active |
| GitHub repository  | https://github.com/seemasahu/workbot        |
| Backlog            | [`docs/backlog.md`](docs/backlog.md)        |

## Run it

```
pnpm install
pnpm dev:app    # frontend and backend together at http://localhost:3000
pnpm dev:site   # the public site at http://localhost:3001
```

| Command                        | What it does                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `pnpm dev:app`                 | Start the app.                                                                   |
| `pnpm dev:site`                | Start the public site.                                                           |
| `pnpm test`                    | Run the Vitest tests of every app.                                               |
| `pnpm check`                   | ESLint, Prettier check, typecheck, then build, for both apps. Must pass to ship. |
| `pnpm format`                  | Rewrite files with Prettier.                                                     |
| `pnpm --filter <app> <script>` | Run one script in one app, for example `pnpm --filter site build`.               |

## How routing works

Next.js routes by folder under `apps/app/src/app`. The file name decides what a folder does:

- `page.tsx` makes a URL a page (frontend).
- `route.ts` makes a URL an API endpoint (backend). It exports a function per
  HTTP method, such as `GET` and `POST`.
- `layout.tsx` wraps every page below it.

| URL               | File                                       | Kind            |
| ----------------- | ------------------------------------------ | --------------- |
| `/`               | `apps/app/src/app/page.tsx`                | Page            |
| `/requests`       | `apps/app/src/app/requests/page.tsx`       | Page            |
| `/requests/new`   | `apps/app/src/app/requests/new/page.tsx`   | Page            |
| `/admin`          | `apps/app/src/app/admin/page.tsx`          | Page            |
| `/admin/settings` | `apps/app/src/app/admin/settings/page.tsx` | Page            |
| `/api/health`     | `apps/app/src/app/api/health/route.ts`     | API             |
| `/api/requests`   | `apps/app/src/app/api/requests/route.ts`   | API (GET, POST) |

`/settings` redirects to `/admin/settings` (set in `next.config.ts`). The
intake form uses a Server Action (`apps/app/src/app/requests/new/actions.ts`) instead of
calling the API.

## Structure

The repo is a pnpm workspace with two Next.js apps. They share nothing yet;
shared packages come later. One `pnpm-lock.yaml` at the root covers both apps:
its `importers` section lists each app, and `pnpm install --frozen-lockfile`
fails if a `package.json` and the lockfile disagree.

```
apps/
  app/              The WorkBot app (what the rest of this README describes)
    src/
      app/          Routes: pages, layouts, API route handlers, server actions
        admin/      Admin area with its own side navigation
        api/        Backend endpoints (health, requests)
        requests/   Requests list and intake form
      components/   App components (header, footer, forms, admin views)
        ui/         shadcn/ui primitives (button, card, table, input...)
      lib/          Shared code: config (the only reader of process.env),
                    request model and storage, utilities
    content/        Sample policy files
  site/             The public site: tells visitors what WorkBot does
docs/               Backlog and planning notes
.claude/            Claude Code skills, reviewer agents and hooks
pnpm-workspace.yaml Lists the apps (apps/*)
```

Everything that touches requests goes through `apps/app/src/lib/requests.ts`, so
the pages, the Server Action and the API share one schema and one store.
Requests are kept in memory for now, so they reset when the server restarts.

## MCP servers

MCP (Model Context Protocol) lets Claude Code use other tools directly. The
project registers three remote servers in `.mcp.json` at the repo root. The file
is committed, so everyone gets the same list.

| Server | Used for                                                       |
| ------ | -------------------------------------------------------------- |
| Linear | Read tickets and set their status (`/ticket` steps 1 and 8).   |
| GitHub | Branches, pull requests, diffs and merges.                     |
| Figma  | Read design frames when a ticket links one (`/ticket` step 2). |

### Use them as a team member

1. Clone the repo and start Claude Code in it.
2. Claude Code asks whether to trust the servers in `.mcp.json`. Approve them.
   Your choice is saved in `.claude/settings.local.json`, which is personal and
   not committed.
3. Sign in to each server once. Run `/mcp`, pick the server and follow the
   browser login. The servers use your own account, so you see only what your
   Linear, GitHub and Figma accounts can see.
4. Check that `/mcp` lists all three as connected.

### Add a new server

1. Add it to `.mcp.json`, either by hand or with
   `claude mcp add --scope project --transport http <name> <url>`.
2. Start a new session, approve it, and sign in with `/mcp`.
3. If a skill or agent should use it, say so in that skill's instructions. An
   agent can use an MCP tool only if the tool is in its `tools:` line.
4. Update the table above, and the MCP line in `AGENTS.md`.
5. Commit `.mcp.json` and the docs in a pull request. Teammates then repeat
   steps 2 and 3 of "Use them as a team member" for the new server.

Never put tokens or API keys in `.mcp.json`, because it is committed. The
servers above sign in through the browser, so none are needed.

## Status

Updated 2026-12-28.

Done:

- Foundation: scaffold, check script and CI, health endpoint, settings page.
- Requests: data model, intake form, list, API, detail page (`/requests/<id>`),
  status change endpoint (`PATCH /api/requests/<id>`), filters by team and
  priority, CSV export (`/api/requests/export`).
- Admin: shell, overview, settings at `/admin/settings`.
- Repo: pnpm workspace with two apps (`apps/app`, `apps/site`), one lockfile,
  worktree-safe `/ticket` skill, folder-level `CLAUDE.md` for API routes.

Left:

- Link request titles to their detail pages, status buttons on the detail page,
  filters as links with a status filter.
- Policies: 7 more sample files, a reader module, `/policies` pages.
- Fix the 404 status for an unknown request id on production.
- A Vercel project for the public site.
- Later: Postgres and an MCP server. See `docs/backlog.md` for the full list.
