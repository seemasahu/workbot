---
name: api-route
description: Create a new WorkBot API route in apps/app/src/app/api/<name> with Zod request and response schemas (types.ts), a validated route handler per HTTP method (route.ts) and Vitest tests (route.test.ts). Use when asked to add, create or scaffold an API route, endpoint or route handler.
argument-hint: <name> [methods]
---

# Create an API route

Create the route handler `apps/app/src/app/api/$0/route.ts`, its Zod schemas and its tests.

- **Route name**: `$0`
- **All arguments**: `$ARGUMENTS`

## 1. Work out the name and the methods

- The route name is the first argument, `$0`. If it is empty, ask for a name and stop.
- The name must be one lowercase kebab-case path segment, e.g. `widgets` or `audit-logs`. Convert `AuditLogs`, `audit_logs` or `audit logs` to `audit-logs`. Below, `<name>` means this converted name.
- Every argument after the name is an HTTP method, in any case and separated by spaces or commas: `widgets get,post` and `widgets GET POST` mean the same. With no methods, create `GET` only.
- Supported methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. For any other method, stop and say so.
- If `apps/app/src/app/api/<name>/` already exists, stop and say so. Do not overwrite it.

## 2. Read the pattern first

- `apps/app/src/app/api/health/route.ts`: the style example. Named `export async function <METHOD>`, Web `Request` and `Response.json`, no default export, short comments that explain why.
- `AGENTS.md`: the project rules. It tells you to read the Route Handlers guide in `node_modules/next/dist/docs/` before writing code. Do that, because this Next.js version differs from older ones.

## 3. Create `apps/app/src/app/api/<name>/types.ts`

Zod schemas for every request and response, and the types inferred from them with `z.infer`. Never write a type by hand that a schema can give you.

```ts
import { z } from "zod";

/** The resource this route serves. Replace the fields with the real ones. */
export const resourceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

// Requests: one schema per method.
export const getRequestSchema = resourceSchema.pick({ id: true });
export const postRequestSchema = resourceSchema;
export const putRequestSchema = resourceSchema;
export const patchRequestSchema = resourceSchema.partial().required({ id: true });
export const deleteRequestSchema = resourceSchema.pick({ id: true });

// Responses.
export const responseSchema = resourceSchema;
export const errorResponseSchema = z.object({
  error: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});

export type Resource = z.infer<typeof resourceSchema>;
export type GetRequest = z.infer<typeof getRequestSchema>;
export type PostRequest = z.infer<typeof postRequestSchema>;
export type PutRequest = z.infer<typeof putRequestSchema>;
export type PatchRequest = z.infer<typeof patchRequestSchema>;
export type DeleteRequest = z.infer<typeof deleteRequestSchema>;
export type ResourceResponse = z.infer<typeof responseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
```

- Keep only the request schemas and types of the methods you are creating.
- If the user described the resource, use its real fields in `resourceSchema`. Otherwise keep `id` and `name`.

## 4. Create `apps/app/src/app/api/<name>/route.ts`

One exported function per method, and nothing else exported: Next.js rejects other exports from a route file. This is the file with all five methods. Keep the helpers, and delete the handlers and imports of methods you are not creating.

```ts
import type { ZodError } from "zod";

import {
  deleteRequestSchema,
  getRequestSchema,
  patchRequestSchema,
  postRequestSchema,
  putRequestSchema,
  type ErrorResponse,
  type Resource,
  type ResourceResponse,
} from "./types";

// Placeholder data so the route works end to end. Replace with the real data source.
const store = new Map<string, Resource>([["1", { id: "1", name: "Example" }]]);

function ok(body: ResourceResponse, status = 200) {
  return Response.json(body, { status });
}

function fail(status: number, body: ErrorResponse) {
  return Response.json(body, { status });
}

function invalid(error: ZodError) {
  return fail(400, {
    error: "Invalid request",
    issues: error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  });
}

/** Query string as a plain object. Reading the URL also keeps GET out of prerendering. */
function query(request: Request) {
  return Object.fromEntries(new URL(request.url).searchParams);
}

/** JSON body, or undefined when it is missing or malformed, so safeParse answers 400. */
function body(request: Request): Promise<unknown> {
  return request.json().catch(() => undefined);
}

/** Turns anything a handler throws into a 500. */
async function handle(run: () => Response | Promise<Response>) {
  try {
    return await run();
  } catch (error) {
    console.error(error);
    return fail(500, { error: "Internal server error" });
  }
}

export async function GET(request: Request) {
  return handle(() => {
    const parsed = getRequestSchema.safeParse(query(request));
    if (!parsed.success) return invalid(parsed.error);

    const found = store.get(parsed.data.id);
    if (!found) return fail(404, { error: "Not found" });

    return ok(found);
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const parsed = postRequestSchema.safeParse(await body(request));
    if (!parsed.success) return invalid(parsed.error);

    if (store.has(parsed.data.id)) {
      return fail(409, { error: "Already exists" });
    }

    store.set(parsed.data.id, parsed.data);
    return ok(parsed.data, 201);
  });
}

export async function PUT(request: Request) {
  return handle(async () => {
    const parsed = putRequestSchema.safeParse(await body(request));
    if (!parsed.success) return invalid(parsed.error);

    if (!store.has(parsed.data.id)) return fail(404, { error: "Not found" });

    store.set(parsed.data.id, parsed.data);
    return ok(parsed.data);
  });
}

export async function PATCH(request: Request) {
  return handle(async () => {
    const parsed = patchRequestSchema.safeParse(await body(request));
    if (!parsed.success) return invalid(parsed.error);

    const found = store.get(parsed.data.id);
    if (!found) return fail(404, { error: "Not found" });

    const updated = { ...found, ...parsed.data };
    store.set(updated.id, updated);
    return ok(updated);
  });
}

export async function DELETE(request: Request) {
  return handle(() => {
    const parsed = deleteRequestSchema.safeParse(query(request));
    if (!parsed.success) return invalid(parsed.error);

    if (!store.delete(parsed.data.id)) return fail(404, { error: "Not found" });

    return new Response(null, { status: 204 });
  });
}
```

Rules that must hold for every handler:

- **Validate with `safeParse`**, never `parse`. `GET` and `DELETE` validate the query string, `POST`, `PUT` and `PATCH` validate the JSON body.
- **400** with the validation `issues` when `safeParse` fails. A missing or malformed JSON body is also a 400, not a 500.
- **404** when the resource does not exist.
- **409** on a conflict, such as `POST` for an `id` that already exists.
- **500** for anything unexpected, through `handle`. Never let a handler throw.
- Success: 200 with the resource, 201 for `POST`, 204 with no body for `DELETE`.
- Do not call `connection()` as the health route does. These handlers read the request, which already keeps them out of prerendering, and `connection()` fails in a unit test.
- Do not read `process.env`. Import values from `@/lib/config`.
- Do not use `any`. Leave the body as `unknown` until `safeParse` has narrowed it.
- The `store` map is placeholder data. If the user named a real data source, use it instead. If not, keep the map and say in your report that it is a placeholder.

## 5. Create `apps/app/src/app/api/<name>/route.test.ts`

Call the handlers directly with a `Request`. One test per method, plus one test with invalid input that expects 400.

```ts
import { describe, expect, it } from "vitest";

import { DELETE, GET, PATCH, POST, PUT } from "./route";

const url = "http://localhost/api/<name>";

function json(method: string, body: unknown) {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

// The tests share the route's placeholder data and run in order. Keep DELETE last.
describe("/api/<name>", () => {
  it("GET returns the resource", async () => {
    const response = await GET(new Request(`${url}?id=1`));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "1", name: "Example" });
  });

  it("POST creates the resource", async () => {
    const response = await POST(json("POST", { id: "2", name: "Second" }));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "2", name: "Second" });
  });

  it("PUT replaces the resource", async () => {
    const response = await PUT(json("PUT", { id: "1", name: "Replaced" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "1", name: "Replaced" });
  });

  it("PATCH updates the resource", async () => {
    const response = await PATCH(json("PATCH", { id: "1", name: "Patched" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "1", name: "Patched" });
  });

  it("DELETE removes the resource", async () => {
    const response = await DELETE(new Request(`${url}?id=1`, { method: "DELETE" }));

    expect(response.status).toBe(204);
  });

  it("GET answers 400 with the validation issues on invalid input", async () => {
    const response = await GET(new Request(url));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "Invalid request",
      issues: [{ path: "id" }],
    });
  });
});
```

- Keep only the tests and the imports of the methods you are creating. Delete the `json` helper if no remaining test uses it.
- Write the invalid-input test for the first method you are creating. For a body method, send a body that breaks the schema, e.g. `json("POST", { id: "" })`.
- The tests share the placeholder data and run in order, so keep the `DELETE` test after the tests that read record `1`.

## 6. Verify

1. Run `pnpm test`. All tests must pass.
2. Run `pnpm check`, as `AGENTS.md` requires before calling a task done. Fix anything that fails. Never disable lint rules, use `any`, or add `@ts-ignore` / `@ts-expect-error` to make it pass.
3. Report the three file paths, the methods created, and the `pnpm test` and `pnpm check` results.
