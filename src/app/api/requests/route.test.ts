import { describe, expect, it } from "vitest";

import { createRequest, listRequests, newRequestSchema } from "@/lib/requests";

import { GET, POST } from "./route";
import {
  errorResponseSchema,
  listResponseSchema,
  postRequestSchema,
  requestResponseSchema,
} from "./types";

const url = "http://localhost/api/requests";

function json(method: string, body: unknown) {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("/api/requests", () => {
  it("GET /api/requests returns status 200 and a body that parses through the list response schema", async () => {
    const created = createRequest({ title: "Listed", details: "", team: "design" });

    const response = await GET(new Request(url));

    expect(response.status).toBe(200);
    const parsed = listResponseSchema.safeParse(await response.json());
    expect(parsed.success).toBe(true);
    expect(parsed.data?.requests[0]).toEqual(created);
  });

  it("POST /api/requests with a valid body returns status 201 and a body that parses through the request response schema", async () => {
    const response = await POST(
      json("POST", {
        title: "New laptop",
        details: "For the new hire",
        team: "engineering",
        priority: "high",
      }),
    );

    expect(response.status).toBe(201);
    const parsed = requestResponseSchema.safeParse(await response.json());
    expect(parsed.success).toBe(true);
    expect(parsed.data).toMatchObject({
      title: "New laptop",
      team: "engineering",
      priority: "high",
    });
    expect(listRequests()[0]).toEqual(parsed.data);
  });

  it("POST /api/requests with an invalid body returns status 400 and a body that parses through the error response schema, and adds no request", async () => {
    const before = listRequests();

    const response = await POST(
      json("POST", { title: "", details: "", team: "engineering", priority: "urgent" }),
    );

    expect(response.status).toBe(400);
    const parsed = errorResponseSchema.safeParse(await response.json());
    expect(parsed.success).toBe(true);
    expect(parsed.data?.issues?.map((issue) => issue.path)).toEqual(["title", "priority"]);
    expect(listRequests()).toEqual(before);

    // A body that is not JSON is also a 400, not a 500.
    const malformed = await POST(new Request(url, { method: "POST", body: "not json" }));
    expect(malformed.status).toBe(400);
    expect(errorResponseSchema.safeParse(await malformed.json()).success).toBe(true);
    expect(listRequests()).toEqual(before);
  });

  it("the route validates input with the same schema that createRequest uses, imported and not copied", () => {
    // Same object, not an equal copy.
    expect(postRequestSchema).toBe(newRequestSchema);
  });
});
