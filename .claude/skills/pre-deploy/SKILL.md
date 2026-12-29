---
name: pre-deploy
description: Run the WorkBot pre-deploy checks (typecheck, tests, leftover console.log calls, missing environment variables) and report a pass or fail table with a READY or NOT READY verdict.
disable-model-invocation: true
---

# Pre-deploy check

The four checks below have already run. Each block holds the command's output, and its last line is `exit code: <n>`.

## 1. Typecheck

```
!`pnpm typecheck 2>&1; echo "exit code: $?"`
```

## 2. Tests

```
!`pnpm test 2>&1; echo "exit code: $?"`
```

## 3. console.log

```
!`grep -rn "console.log" apps/app/src/ 2>&1; echo "exit code: $?"`
```

## 4. Environment variables

```
!`node -e 'const fs=require("fs");if(fs.existsSync("apps/app/.env.local"))process.loadEnvFile("apps/app/.env.local");const names=fs.readFileSync("apps/app/.env.example","utf8").split(/\r?\n/).map(l=>l.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)/)).filter(Boolean).map(m=>m[1]);const missing=names.filter(n=>process.env[n]===undefined||process.env[n]==="");console.log(missing.length?"Missing: "+missing.join(", "):"All "+names.length+" variables in .env.example are set");process.exit(missing.length?1:0)' 2>&1; echo "exit code: $?"`
```

## How to judge each check

| Check       | Pass                                | Fail                                                    |
| ----------- | ----------------------------------- | ------------------------------------------------------- |
| Typecheck   | exit code 0                         | any other exit code                                     |
| Tests       | exit code 0                         | any other exit code                                     |
| console.log | exit code 1 (grep found no matches) | exit code 0 (matches found), or 2 or more (grep failed) |
| Env vars    | exit code 0                         | any other exit code                                     |

A check whose block is empty, has no `exit code:` line, or still shows the command itself did not run. Count it as a fail with the reason "did not run".

## What to output

Output only this, and nothing else: no heading, no introduction, no advice, no offer to fix anything.

1. A table with exactly four rows, in the order above:

   | Check | Result | Reason |
   | ----- | ------ | ------ |
   - **Result** is `PASS` or `FAIL`.
   - **Reason** is short, at most about ten words, and taken from the output: for example `12 tests passed`, `2 type errors in apps/app/src/lib/config.ts`, `3 calls, first at apps/app/src/app/page.tsx:14`, `Missing: DATABASE_URL`.

2. One line with the verdict: `READY` if all four checks pass, otherwise `NOT READY`.

Do not run any command and do not edit any file.
