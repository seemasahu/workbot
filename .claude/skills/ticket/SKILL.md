---
name: ticket
description: Run one Linear ticket through the full AI SDLC loop
argument-hint: <WB-id>
disable-model-invocation: true
---

# Run ticket $0

Take Linear ticket `$0` from Todo to production in the 8 steps below. Do them in order and do not skip one.

There are two stops: after the spec (step 3) and before the merge (step 7). At a stop, end your turn and wait for the user's reply. Do not go past a stop on your own.

If `$0` is empty or is not a ticket id such as `WB-5`, ask for the id and do nothing else.

## Worktree mode

Before step 1, check whether you are in a linked git worktree: `git rev-parse --git-dir` and `git rev-parse --git-common-dir` print different paths.

In a linked worktree, **never run `git switch main` or `git checkout main`**, in any step, unless the orchestrator (the user, from the main folder) tells you to. `main` is checked out in the main folder, so git refuses, and the branch of this worktree is the one to work on until the end. Where a step below differs for a worktree, it says "In a worktree". The main folder's session, the orchestrator, pulls `main` and removes the worktree after the merge.

## 1. Pick the ticket

1. Read `$0` through the Linear MCP server: title, description, acceptance criteria, links and attachments.
2. Set the issue to **In Progress**.
3. Run `git switch main && git pull`.
4. Create a branch named `<lowercase id>-<short-slug>`, for example `wb-5-request-model`. The slug is 2 to 4 words from the title.

If the working tree has uncommitted changes to tracked files, stop and say so before switching branches.

In a worktree, replace steps 3 and 4 with `git fetch origin`. The worktree already has its branch, so keep it and do not create another. Say which branch you are on.

## 2. Design

- If the ticket has a Figma link or an attached frame, read it through the Figma MCP server. Note the layout, the components and the states (empty, loading, error, filled).
- If there is no Figma link, say "No design, skipping" and go on.

## 3. Spec

Write a short spec in the chat, not in a file:

- **What it does**: 2 or 3 sentences.
- **Files**: each file to create or change, with one line on why.
- **Tests**: one sentence per acceptance criterion that says what its test checks. Keep the criteria in the ticket's order.
- **Unclear**: anything in the ticket that is ambiguous, missing or in conflict with the code. Write "Nothing" if there is nothing.

**STOP.** Wait for the user's OK or changes. If the user changes the spec, show the updated spec and wait again.

## 4. Implement

Build what the agreed spec says, and nothing more.

- Follow `AGENTS.md` and the patterns already in the code.
- Components: follow `apps/app/src/components/site-header.tsx` and its test.
- API routes: follow the `/api-route` skill (`types.ts` with Zod schemas, `route.ts`, `route.test.ts`).
- UI: use the shadcn components in `apps/app/src/components/ui`. Add a missing one with the shadcn CLI and do not write it by hand.

## 5. Review

1. Show a summary of the diff: each file with one line on what changed.
2. Run `/pr-review` on the branch.
3. Fix every **High** finding. List the Medium and Low findings with what you did about each: fixed, or left with the reason.
4. If the user asks for changes, make them, then show the diff summary again.

## 6. Test

1. Write one Vitest test per acceptance criterion, each named after its criterion. Every test sentence from the spec has a test.
2. Run `pnpm test`. `pnpm check` does not run the tests.
3. Run `pnpm check` (lint, format, types, build).

Both must pass. Fix the code, not the checks: the rules in `AGENTS.md` under "Done means `pnpm check` passes" apply. If the tests led to code changes after the review, say what changed.

## 7. Pull request

1. Commit with the subject `<summary> ($0)`. The ticket id goes in commit subjects and the PR title only, never in code, comments or test names.
2. Push the branch and open a PR titled `<summary> ($0)`. Its body has:
   - **Acceptance criteria**: each criterion with the test that covers it, as `file` and test name.
   - **Review findings**: each finding from step 5 with how it was handled.
3. Wait for CI with `gh pr checks --watch`. If a check fails, fix it, push and wait again.

In a worktree, before you push, run `git fetch origin && git merge origin/main` so the branch includes tickets merged meanwhile. Fix any conflict, then run `pnpm test` and `pnpm check` again. Do not edit `README.md` or `docs/backlog.md` in a ticket PR: the orchestrator updates them once, after all tickets are merged.

**STOP.** When CI is green, give the PR link and ask "Merge?". Do not merge without a yes.

## 8. Deploy

Only after the user says yes:

1. Run `gh pr merge --merge`. In a worktree, do not add `--delete-branch`: it makes `gh` switch the local checkout to `main`.
2. Run `git switch main && git pull`. In a worktree, skip this and run `git fetch origin` instead. Stay on your branch.
3. Wait for the Vercel production deploy. Take the production URL from `gh repo view --json homepageUrl`. The deploy is live when `<production URL>/api/health` returns a `commit` that `git rev-parse HEAD` starts with (the endpoint returns a short SHA). In a worktree, use `git rev-parse origin/main` instead of `HEAD`. Check every 30 seconds for up to 10 minutes. If it is still not live, say so and stop without setting the issue to Done.
4. Print the production URL of the feature, for example `<production URL>/requests/new`, so the user can try it once. For a ticket with no page or endpoint of its own, print the production URL and say what to look at.
5. Set the Linear issue to **Done**.
6. In a worktree, finish by saying "Merged and deployed, ready for cleanup". Do not remove the worktree or the branch yourself.
