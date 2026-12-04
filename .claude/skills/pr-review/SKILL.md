---
name: pr-review
description: Review a pull request or the current branch with three parallel subagents (bug-hunter, performance-reviewer, security-reviewer) and merge their findings into one review with a verdict. Use when asked to review a PR, a branch or a set of changes.
argument-hint: [pr-number]
---

# Review a pull request

Review a diff from three angles in parallel, then merge the findings into one review.

## 1. Pick the diff command

Arguments: `$ARGUMENTS`

- If the arguments contain a PR number, the diff command is `gh pr diff $0`.
- Otherwise, the diff command is `git diff main...HEAD`.

Do not run the diff yourself. The subagents run it.

## 2. Start the 3 reviewers in parallel

In a single message, start the 3 subagents defined in `.claude/agents/`, so they run in parallel:

- `bug-hunter`
- `performance-reviewer`
- `security-reviewer`

Give each one the diff command from step 1. Tell it to run the command itself and to review only its own angle.

## 3. Merge the findings into one review

Wait until all 3 have replied. Then write one review:

- Group findings by severity, under the headings **High**, **Medium** and **Low**. Leave out a heading that has no findings.
- On each finding, name the reviewer that reported it and give the location as `file:line`.
- Merge duplicates. If more than one reviewer reported the same problem, list it once, name every reviewer that reported it and keep the highest severity.
- Report findings only. Do not add praise, summaries of the change or suggestions the reviewers did not make.
- If nothing is wrong, say so.
- End with exactly one of these lines:
  - `Verdict: approve`
  - `Verdict: request changes`
