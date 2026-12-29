# WorkBot backlog

Team key: `WB`. Size: **S** = under 1 hour, **M** = 2-4 hours.

Status: **Done** = merged to `main`, **Todo** = next up, **Backlog** = planned
for a later day.

| ID    | Title                                    | Size | Status  |
| ----- | ---------------------------------------- | ---- | ------- |
| WB-1  | App scaffold with shadcn/ui              | M    | Done    |
| WB-2  | Check script and CI                      | S    | Done    |
| WB-3  | Health endpoint and config module        | S    | Done    |
| WB-4  | Settings page                            | S    | Done    |
| WB-5  | Request data model                       | M    | Done    |
| WB-6  | Intake form                              | M    | Done    |
| WB-7  | Requests list                            | M    | Done    |
| WB-8  | Requests API                             | M    | Done    |
| WB-9  | Admin shell                              | S    | Done    |
| WB-10 | Admin overview                           | M    | Done    |
| WB-11 | Move settings to /admin/settings         | S    | Done    |
| WB-12 | Request detail page                      | S    | Done    |
| WB-13 | Status change endpoint                   | M    | Done    |
| WB-14 | Filter requests by team and priority     | M    | Done    |
| WB-15 | CSV export of requests                   | S    | Done    |
| WB-16 | Database client                          | M    | Backlog |
| WB-17 | Idempotent requests schema               | S    | Backlog |
| WB-18 | Move the request store to Postgres       | M    | Backlog |
| WB-19 | WorkBot MCP server with a list tool      | M    | Backlog |
| WB-20 | MCP single-request tool and registration | S    | Backlog |

## Day 1: foundation (Done)

## WB-1: App scaffold with shadcn/ui

- [x] `pnpm build` completes with exit code 0 on a fresh clone after `pnpm install`.
- [x] `GET /` returns status 200.
- [x] `components.json` exists and `src/components/ui/button.tsx` exports `Button`.

## WB-2: Check script and CI

- [x] `pnpm check` runs ESLint, the Prettier check, the typecheck and the build, in that order, and exits 0 on `main`.
- [x] `pnpm lint` exits non-zero when ESLint reports a single warning.
- [x] The CI workflow runs `pnpm check` on every pull request and on every push to `main`.

## WB-3: Health endpoint and config module

- [x] `GET /api/health` returns status 200 with a JSON body whose `status` is `"ok"`.
- [x] The response `commit` is `"local"` when `VERCEL_GIT_COMMIT_SHA` is not set.
- [x] A search of `src` finds `process.env` only in `src/lib/config.ts`.
- [x] The build output lists `/api/health` as dynamic (`ƒ`).

## WB-4: Settings page

- [x] `GET /settings` returns status 200 and renders the heading "Settings".
- [x] The page shows the value of `config.env` in a badge.
- [x] The page shows the value of `config.commit`.

## Day 3: requests and admin (Done)

## WB-5: Request data model

- [x] The Zod schema accepts an object with `title`, `details`, `team` and `priority`, and the module exports the type inferred from it.
- [x] `createRequest` trims leading and trailing whitespace from `title` and `details` before storing them.
- [x] `createRequest` fills in the default priority and the default status when they are not given.
- [x] `createRequest` rejects an empty `title` and an unknown `priority` with a validation error, and `listRequests` then returns the list unchanged.

The list lives in memory on `globalThis`, so it survives hot reloads in `pnpm dev`.

## WB-6: Intake form

- [x] `GET /requests/new` renders a form with an `Input` for title, a `Textarea` for details and a `NativeSelect` each for team and priority.
- [x] Submitting a valid form adds exactly one request and redirects to `/requests`.
- [x] Submitting an invalid form adds no request and shows an error message next to each invalid field.
- [x] After a failed submit, the fields still hold the values the user typed.

## WB-7: Requests list

- [x] `GET /requests` renders a `Table` with one row per request, newest first.
- [x] Each row shows a badge for priority and a badge for status.
- [x] With no requests, the page shows an empty-state message instead of the table.
- [x] The page has a button that links to `/requests/new`, and the site header has a link to `/requests`.

## WB-8: Requests API

- [x] `GET /api/requests` returns status 200 and a body that parses through the list response schema.
- [x] `POST /api/requests` with a valid body returns status 201 and a body that parses through the request response schema.
- [x] `POST /api/requests` with an invalid body returns status 400 and a body that parses through the error response schema, and adds no request.
- [x] The route validates input with the same schema that `createRequest` uses, imported and not copied.

## WB-9: Admin shell

- [x] `GET /admin` returns status 200 inside a layout that has a side navigation.
- [x] The side navigation has links to `/admin` and `/admin/settings`.
- [x] The link for the current page is marked with `aria-current="page"`.

## WB-10: Admin overview

- [x] `/admin` shows one card per request status, each with the number of requests in that status.
- [x] A status with no requests shows a count of 0.
- [x] `/admin` lists the 5 most recently created requests, newest first.

## WB-11: Move settings to /admin/settings

- [x] `GET /admin/settings` returns status 200 and shows the environment badge and the commit.
- [x] `GET /settings` redirects to `/admin/settings`.
- [x] No link in the app points to `/settings`.

## Day 4: parallel features (Done, with follow-ups below)

These four tickets can be built at the same time. Each one adds its own new
files and edits no file that another one touches; only WB-14 edits the
requests list page.

## WB-12: Request detail page

Owns: a new `/requests/[id]` route and a new lookup-by-id module.

- [x] `GET /requests/<id>` for an existing request returns status 200 and shows its title, details, team, priority and status.
- [ ] `GET /requests/<id>` for an unknown id returns status 404. (Production answers 200 with the not-found page. Found 2026-12-28, not fixed yet.)
- [x] The page has a link back to `/requests`.

## WB-13: Status change endpoint

Owns: a new `PATCH /api/requests/[id]` route and a new status-update module.

- [x] `PATCH /api/requests/<id>` with a valid `status` returns status 200 and the updated request.
- [x] `PATCH /api/requests/<id>` with an unknown `status` returns status 400 and leaves the request unchanged.
- [x] `PATCH /api/requests/<id>` for an unknown id returns status 404.

## WB-14: Filter requests by team and priority

Owns: the requests list page and a new filter component.

- [x] `GET /requests?team=<team>` shows only the requests for that team.
- [x] `GET /requests?priority=<priority>` shows only the requests with that priority.
- [x] With both parameters set, the list shows only the requests that match both.
- [x] A filter that matches nothing shows a "no matching requests" message and a link that clears the filters.

## WB-15: CSV export of requests

Owns: a new `GET /api/requests/export` route and a new CSV module.

- [x] `GET /api/requests/export` returns status 200 with content type `text/csv`.
- [x] The first line is a header row, followed by one line per request.
- [x] A title that contains a comma, a double quote or a line break comes back unchanged when the CSV is parsed.

## Day 5: Postgres and MCP (Backlog)

## WB-16: Database client

- [ ] `src/lib/db.ts` exports one query function that the rest of the app uses for all SQL.
- [ ] With `DATABASE_URL` set, the query function runs against that database through postgres.js.
- [ ] With `DATABASE_URL` not set, the query function runs against an in-process PGlite database, so `pnpm dev` and `pnpm test` need no database server.
- [ ] `DATABASE_URL` is read in `src/lib/config.ts` only and is listed by name in `.env.example`.

## WB-17: Idempotent requests schema

- [ ] Running the schema setup on an empty database creates a `requests` table with a column for every field of the request type.
- [ ] Running the schema setup a second time succeeds and leaves existing rows unchanged.
- [ ] Inserting a row with a priority or status outside the allowed values fails with a database error.

## WB-18: Move the request store to Postgres

- [ ] `createRequest` inserts one row and returns the stored request, including its id and creation time.
- [ ] `listRequests` returns the rows newest first.
- [ ] A request created before the database connection is closed is still listed after it is reopened.
- [ ] A search of `src` finds no use of `globalThis` for requests, and the existing request tests pass against PGlite.

## WB-19: WorkBot MCP server with a list tool

- [ ] The server starts over stdio and its tool list includes `list_requests`.
- [ ] `list_requests` returns the same requests as `listRequests`, newest first.
- [ ] `list_requests` accepts an optional `status` and then returns only the requests in that status.
- [ ] The server exposes no tool that creates, changes or deletes a request.

## WB-20: MCP single-request tool and registration

- [ ] `get_request` returns the request for an existing id.
- [ ] `get_request` returns a tool error, not a crash, for an unknown id.
- [ ] `.mcp.json` registers the server, so a new Claude Code session lists the WorkBot tools.
- [ ] `AGENTS.md` names the server, its two tools and the command that starts it.

## Follow-ups (what is left from Days 3 and 4)

Updated 2026-12-28.

- [x] Repo is a pnpm workspace: `apps/app` (WorkBot) and `apps/site` (public site), one lockfile.
- [x] Four Day 4 worktrees removed and pruned.
- [x] Home page no longer draws two headers.
- [ ] Link each request title in the list to `/requests/<id>`, and add a Requests button on the home page.
- [ ] Status buttons on the detail page, using a Server Action that calls `refresh()` (the API exists, the UI does not).
- [ ] Filters as rows of links, with a status filter (today: select boxes for team and priority).
- [ ] Policies: 8 Markdown files with front matter (1 sample exists: `expenses`), one reader module, `/policies`, `/policies/<slug>`, then `content/policies/CLAUDE.md`.
- [ ] Proxy: `decodeURIComponent` throws on a bad id such as `/requests/%`, and an unknown id returns 200 on production.
- [ ] Create a Vercel project for `apps/site` (Root Directory `apps/site`).
