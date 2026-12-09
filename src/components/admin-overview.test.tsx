import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { WorkRequest } from "@/lib/requests";

import { AdminOverview } from "./admin-overview";

/** A request created `day` days into December, so a higher day is a newer request. */
function request(day: number, status: WorkRequest["status"]): WorkRequest {
  return {
    id: String(day),
    title: `Request ${day}`,
    details: "",
    team: "design",
    priority: "medium",
    status,
    createdAt: `2026-12-${String(day).padStart(2, "0")}T10:00:00.000Z`,
  };
}

/** The status cards as [label, count] pairs, in page order. */
function cards(html: string) {
  return [
    ...html.matchAll(
      /<div data-slot="card"[^>]*>.*?data-slot="card-description"[^>]*>([^<]*)<.*?data-slot="card-title"[^>]*>([^<]*)</g,
    ),
  ].map((match) => [match[1], match[2]]);
}

function rowTitles(html: string) {
  const body = html.match(/<tbody[^>]*>(.*)<\/tbody>/)?.[1] ?? "";
  return (body.match(/<tr[^>]*>.*?<\/tr>/g) ?? []).map((row) => row.match(/Request \d+/)?.[0]);
}

// Newest first, as listRequests returns them.
const mixed = [request(3, "open"), request(2, "done"), request(1, "open")];

describe("admin overview", () => {
  it("/admin shows one card per request status, each with the number of requests in that status", () => {
    const found = cards(renderToStaticMarkup(<AdminOverview requests={mixed} />));

    expect(found).toHaveLength(3);
    expect(found).toContainEqual(["Open", "2"]);
    expect(found).toContainEqual(["Done", "1"]);
  });

  it("a status with no requests shows a count of 0", () => {
    const found = cards(renderToStaticMarkup(<AdminOverview requests={mixed} />));
    expect(found).toContainEqual(["In progress", "0"]);

    const empty = cards(renderToStaticMarkup(<AdminOverview requests={[]} />));
    expect(empty).toEqual([
      ["Open", "0"],
      ["In progress", "0"],
      ["Done", "0"],
    ]);
  });

  it("/admin lists the 5 most recently created requests, newest first", () => {
    const seven = [7, 6, 5, 4, 3, 2, 1].map((day) => request(day, "open"));

    const html = renderToStaticMarkup(<AdminOverview requests={seven} />);

    expect(rowTitles(html)).toEqual([
      "Request 7",
      "Request 6",
      "Request 5",
      "Request 4",
      "Request 3",
    ]);
  });
});
