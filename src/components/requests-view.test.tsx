import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { createRequest, listRequests, type WorkRequest } from "@/lib/requests";

import { RequestsFilter } from "./requests-filter";
import { RequestsTable, RequestsView } from "./requests-view";
import { SiteHeader } from "./site-header";

/** The body rows of the rendered table, one HTML string per row. */
function bodyRows(html: string) {
  const body = html.match(/<tbody[^>]*>(.*)<\/tbody>/)?.[1] ?? "";
  return body.match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
}

function badges(row: string) {
  return [...row.matchAll(/<span[^>]*data-slot="badge"[^>]*>([^<]*)<\/span>/g)].map(
    (match) => match[1],
  );
}

const sample: WorkRequest[] = [
  {
    id: "3",
    title: "Third request",
    details: "",
    team: "design",
    priority: "high",
    status: "open",
    createdAt: "2026-12-03T10:00:00.000Z",
  },
  {
    id: "2",
    title: "Second request",
    details: "",
    team: "engineering",
    priority: "medium",
    status: "in_progress",
    createdAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "1",
    title: "First request",
    details: "",
    team: "operations",
    priority: "low",
    status: "done",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
];

describe("requests list", () => {
  it("GET /requests renders a Table with one row per request, newest first", () => {
    // The page passes listRequests() straight to the table, so use the real list here.
    const before = listRequests().length;
    for (const title of ["Oldest", "Middle", "Newest"]) {
      createRequest({ title, details: "", team: "marketing" });
    }
    const requests = listRequests().slice(0, listRequests().length - before);

    const html = renderToStaticMarkup(<RequestsTable requests={requests} />);

    expect(html).toContain('data-slot="table"');
    const rows = bodyRows(html);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain("Newest");
    expect(rows[1]).toContain("Middle");
    expect(rows[2]).toContain("Oldest");
  });

  it("each row shows a badge for priority and a badge for status", () => {
    const rows = bodyRows(renderToStaticMarkup(<RequestsTable requests={sample} />));

    expect(rows.map(badges)).toEqual([
      ["High", "Open"],
      ["Medium", "In progress"],
      ["Low", "Done"],
    ]);
  });

  it("with no requests, the page shows an empty-state message instead of the table", () => {
    const html = renderToStaticMarkup(<RequestsTable requests={[]} />);

    expect(html).toContain("No requests yet.");
    expect(html).not.toContain("<table");
  });

  it("the page has a button that links to /requests/new, and the site header has a link to /requests", () => {
    const page = renderToStaticMarkup(
      <RequestsView>
        <RequestsTable requests={[]} />
      </RequestsView>,
    );
    expect(page).toMatch(/<a[^>]*data-slot="button"[^>]*href="\/requests\/new"/);

    const header = renderToStaticMarkup(<SiteHeader />);
    expect(header).toContain('href="/requests"');
  });

  it('a filter that matches nothing shows a "no matching requests" message and a link that clears the filters', () => {
    const html = renderToStaticMarkup(<RequestsTable requests={[]} filtered />);

    expect(html).toContain("No matching requests");
    expect(html).toMatch(/<a[^>]*href="\/requests"[^>]*>Clear filters<\/a>/);
    expect(html).not.toContain("<table");
  });

  it("the filter form has a team select and a priority select showing the current filters", () => {
    const html = renderToStaticMarkup(
      <RequestsFilter filters={{ team: "design", priority: "high" }} />,
    );

    expect(html).toMatch(/<select[^>]*name="team"/);
    expect(html).toMatch(/<select[^>]*name="priority"/);
    expect(html).toMatch(/<option[^>]*value="design"[^>]*selected/);
    expect(html).toMatch(/<option[^>]*value="high"[^>]*selected/);
  });
});
