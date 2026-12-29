import type { ZodError } from "zod";

import { createRequest, listRequests } from "@/lib/requests";

import {
  postRequestSchema,
  type ErrorResponse,
  type ListResponse,
  type RequestResponse,
} from "./types";

function ok(body: ListResponse | RequestResponse, status = 200) {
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
    // Reading the URL keeps GET out of prerendering. Without it the build would
    // answer once, with the empty list, and serve that to every caller.
    void request.url;

    return ok({ requests: listRequests() });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const parsed = postRequestSchema.safeParse(await body(request));
    if (!parsed.success) return invalid(parsed.error);

    return ok(createRequest(parsed.data), 201);
  });
}
