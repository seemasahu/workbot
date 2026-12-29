import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  createRequest,
  defaultPriority,
  defaultStatus,
  filterRequests,
  listRequests,
  parseFilters,
  newRequestSchema,
  type NewRequest,
} from "@/lib/requests";

describe("request data model", () => {
  it("the Zod schema accepts an object with title, details, team and priority, and the module exports the type inferred from it", () => {
    // Typed with the exported type: this line fails the typecheck if the type is wrong.
    const input: NewRequest = {
      title: "New laptop",
      details: "For the new hire",
      team: "engineering",
      priority: "high",
    };

    const parsed = newRequestSchema.safeParse(input);

    expect(parsed.success).toBe(true);
    expect(parsed.data).toMatchObject(input);
  });

  it("createRequest trims leading and trailing whitespace from title and details before storing them", () => {
    const created = createRequest({
      title: "  Fix the printer \n",
      details: "\t It jams on every page.  ",
      team: "operations",
    });

    expect(created.title).toBe("Fix the printer");
    expect(created.details).toBe("It jams on every page.");

    const stored = listRequests().find((request) => request.id === created.id);
    expect(stored?.title).toBe("Fix the printer");
    expect(stored?.details).toBe("It jams on every page.");
  });

  it("createRequest fills in the default priority and the default status when they are not given", () => {
    const created = createRequest({
      title: "Update the logo",
      details: "",
      team: "design",
    });

    expect(created.priority).toBe(defaultPriority);
    expect(created.status).toBe(defaultStatus);
  });

  it("createRequest rejects an empty title and an unknown priority with a validation error, and listRequests then returns the list unchanged", () => {
    createRequest({ title: "Already here", details: "", team: "marketing" });
    const before = listRequests();

    expect(() => createRequest({ title: "", details: "", team: "marketing" })).toThrow(ZodError);
    expect(listRequests()).toEqual(before);

    expect(() =>
      createRequest({
        title: "Valid title",
        details: "",
        team: "marketing",
        priority: "urgent",
      }),
    ).toThrow(ZodError);
    expect(listRequests()).toEqual(before);
  });
});

describe("request filters", () => {
  const make = (team: NewRequest["team"], priority: NewRequest["priority"]) =>
    createRequest({ title: `${team} ${priority}`, details: "", team, priority });
  const requests = [
    make("design", "high"),
    make("design", "low"),
    make("engineering", "high"),
    make("operations", "medium"),
  ];

  it("GET /requests?team=<team> shows only the requests for that team", () => {
    const filters = parseFilters({ team: "design" });

    expect(filters).toEqual({ team: "design", priority: undefined });
    expect(filterRequests(requests, filters).map((request) => request.title)).toEqual([
      "design high",
      "design low",
    ]);
  });

  it("GET /requests?priority=<priority> shows only the requests with that priority", () => {
    const filters = parseFilters({ priority: "high" });

    expect(filterRequests(requests, filters).map((request) => request.title)).toEqual([
      "design high",
      "engineering high",
    ]);
  });

  it("with both parameters set, the list shows only the requests that match both", () => {
    const filters = parseFilters({ team: "design", priority: "high" });

    expect(filterRequests(requests, filters).map((request) => request.title)).toEqual([
      "design high",
    ]);
  });

  it("ignores unknown values and uses the first of repeated values", () => {
    expect(parseFilters({ team: "nope", priority: ["low", "high"] })).toEqual({
      team: undefined,
      priority: "low",
    });
    expect(filterRequests(requests, {})).toHaveLength(requests.length);
  });
});
