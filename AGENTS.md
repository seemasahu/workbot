<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# WorkBot

WorkBot is an enterprise workflow platform. It is a Next.js (App Router) app
using TypeScript, Tailwind CSS and shadcn/ui, managed with pnpm.

## Commands

| Command                        | What it does                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| `pnpm dev:app`                 | Start the app at http://localhost:3000.                                                             |
| `pnpm dev:site`                | Start the public site at http://localhost:3001.                                                     |
| `pnpm check`                   | ESLint (zero warnings), Prettier check, `next typegen` + `tsc --noEmit`, then build, for both apps. |
| `pnpm test`                    | Run the Vitest tests of every app.                                                                  |
| `pnpm --filter <app> <script>` | Run one script in one app, for example `pnpm --filter site build`.                                  |

The repo is a pnpm workspace with two Next.js apps that share nothing yet:
`apps/app` (the WorkBot app) and `apps/site` (the public site). One
`pnpm-lock.yaml` at the root covers both. All paths below are inside `apps/app`
unless they say otherwise. The Next.js docs for the app are in
`apps/app/node_modules/next/dist/docs/`.

`pnpm format` rewrites files with Prettier. CI runs `pnpm check` on every push
to `main` and on every pull request.

## Rules for every change

- **Where code goes**
  - Pages, layouts and route handlers: `src/app`.
  - UI components: `src/components/ui`.
  - Shared code (utilities, clients, types): `src/lib`.
- **Server Components by default.** Add `"use client"` only to the smallest
  component that needs state, effects, event handlers or browser APIs.
- **Environment variables.** Only `src/lib/config.ts` reads `process.env`.
  Everything else imports typed values from that file.
- **Done means `pnpm check` passes.** Before saying a task is done, run
  `pnpm check` and fix everything that fails. Never disable lint rules
  (`eslint-disable`, config changes), use `any`, or add `@ts-ignore` /
  `@ts-expect-error` to make it pass. Fix the code instead.

## Claude Code setup

Everything below lives in `.claude/`.

- **Skills** (`.claude/skills`)
  - `/component`: scaffold a React component with a render test.
  - `/api-route`: scaffold an API route with Zod schemas and tests.
  - `/pre-deploy`: run the checks to pass before a deploy.
  - `/pr-review`: review a pull request or the current branch with the 3
    reviewer agents and merge their findings into one review.
  - `/ticket`: run one Linear ticket through the full loop, from spec to
    deploy. Run tickets with `/ticket <WB-id>`.
- **Reviewer agents** (`.claude/agents`): `bug-hunter`,
  `performance-reviewer` and `security-reviewer`. Each reviews a diff from its
  own angle only.
- **Format hook** (`.claude/settings.json`): after every `Edit` or `Write`, a
  `PostToolUse` hook runs `pnpm exec prettier --write --ignore-unknown` on the
  edited file. Do not format by hand after an edit.

The project uses the Linear, GitHub and Figma MCP servers from `.mcp.json` at the repo root.

## Folder-level instructions

A `CLAUDE.md` inside a folder holds the rules for that folder only. Claude Code
loads it the first time it reads or edits a file there, so read the nearest one
before changing code in that folder. Today: `apps/app/src/app/api/CLAUDE.md` (API routes).
