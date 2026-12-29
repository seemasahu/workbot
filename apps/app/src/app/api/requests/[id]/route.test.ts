import { describe, expect, it } from "vitest";

import { createRequest, listRequests } from "@/lib/requests";

import { PATCH } from "./route";
import { errorResponseSchema, requestResponseSchema } from "./types";

function patch(id: string, body: unknown) {
  return PATCH(
    new Request(`http://localhost/api/requests/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) } as RouteContext<"/api/requests/[id]">,
  );
}

describe("PATCH /api/requests/[id]", () => {
  it("PATCH /api/requests/<id> with a valid status returns status 200 and the updated request", async () => {
    const created = createRequest({ title: "Move me", details: "", team: "design" });

    const response = await patch(created.id, { status: "done" });

    expect(response.status).toBe(200);
    const parsed = requestResponseSchema.safeParse(await response.json());
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({ ...created, status: "done" });
    expect(listRequests().find((item) => item.id === created.id)?.status).toBe("done");
  });

  it("PATCH /api/requests/<id> with an unknown status returns status 400 and leaves the request unchanged", async () => {
    const created = createRequest({ title: "Stay put", details: "", team: "design" });

    const response = await patch(created.id, { status: "archived" });

    expect(response.status).toBe(400);
    const parsed = errorResponseSchema.safeParse(await response.json());
    expect(parsed.success).toBe(true);
    expect(parsed.data?.issues?.map((issue) => issue.path)).toEqual(["status"]);
    expect(listRequests().find((item) => item.id === created.id)).toEqual(created);
  });

  it("PATCH /api/requests/<id> for an unknown id returns status 404", async () => {
    const response = await patch("does-not-exist", { status: "done" });

    expect(response.status).toBe(404);
    expect(errorResponseSchema.safeParse(await response.json()).success).toBe(true);
  });
});
