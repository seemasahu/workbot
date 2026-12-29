import type { ZodError } from "zod";

import { updateRequestStatus } from "@/lib/request-status";

import { patchRequestSchema, type ErrorResponse, type RequestResponse } from "./types";

function ok(body: RequestResponse) {
  return Response.json(body, { status: 200 });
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

export async function PATCH(request: Request, ctx: RouteContext<"/api/requests/[id]">) {
  return handle(async () => {
    const parsed = patchRequestSchema.safeParse(await body(request));
    if (!parsed.success) return invalid(parsed.error);

    const { id } = await ctx.params;
    const updated = updateRequestStatus(id, parsed.data);
    if (!updated) return fail(404, { error: "Not found" });

    return ok(updated);
  });
}
