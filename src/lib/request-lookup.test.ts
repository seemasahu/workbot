import { describe, expect, it } from "vitest";

import { getRequest } from "@/lib/request-lookup";
import { createRequest } from "@/lib/requests";

describe("getRequest", () => {
  it("returns the stored request for its id", () => {
    const created = createRequest({ title: "Lookup me", details: "", team: "design" });

    expect(getRequest(created.id)).toEqual(created);
  });

  it("returns undefined for an unknown id", () => {
    expect(getRequest("no-such-id")).toBeUndefined();
  });

  it("returns a copy, so callers cannot change the store", () => {
    const created = createRequest({ title: "Original", details: "", team: "design" });

    const found = getRequest(created.id);
    if (found) found.title = "Changed";

    expect(getRequest(created.id)?.title).toBe("Original");
  });
});
