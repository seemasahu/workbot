import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { updateRequestStatus } from "@/lib/request-status";
import { createRequest, listRequests } from "@/lib/requests";

describe("updateRequestStatus", () => {
  it("changes the status of a stored request and returns a copy", () => {
    const created = createRequest({ title: "Status", details: "", team: "design" });

    const updated = updateRequestStatus(created.id, { status: "in_progress" });

    expect(updated).toEqual({ ...created, status: "in_progress" });
    expect(listRequests().find((item) => item.id === created.id)?.status).toBe("in_progress");
  });

  it("returns undefined for an unknown id", () => {
    expect(updateRequestStatus("nope", { status: "done" })).toBeUndefined();
  });

  it("throws a ZodError and changes nothing for an unknown status", () => {
    const created = createRequest({ title: "Keep", details: "", team: "design" });

    expect(() => updateRequestStatus(created.id, { status: "archived" })).toThrow(ZodError);
    expect(listRequests().find((item) => item.id === created.id)).toEqual(created);
  });
});
