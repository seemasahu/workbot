import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { createRequest } from "@/lib/requests";

import RequestPage from "./page";

// connection() only works inside a Next request, so replace it here.
vi.mock("next/server", () => ({ connection: async () => undefined }));

async function render(id: string) {
  return renderToStaticMarkup(await RequestPage({ params: Promise.resolve({ id }) }));
}

describe("request detail page", () => {
  it("GET /requests/<id> for an existing request returns status 200 and shows its title, details, team, priority and status", async () => {
    const { id } = createRequest({
      title: "New laptop",
      details: "For the new hire",
      team: "operations",
      priority: "high",
      status: "in_progress",
    });

    const html = await render(id);

    expect(html).toMatch(/<h1[^>]*>New laptop<\/h1>/);
    expect(html).toContain("For the new hire");
    expect(html).toMatch(/<dd[^>]*>Operations<\/dd>/);
    expect(html).toMatch(/data-slot="badge"[^>]*>High<\/span>/);
    expect(html).toMatch(/data-slot="badge"[^>]*>In progress<\/span>/);
  });

  it("GET /requests/<id> for an unknown id returns status 404", async () => {
    // notFound() throws an error whose digest carries the 404 status.
    await expect(render("no-such-id")).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });

  it("the page has a link back to /requests", async () => {
    const { id } = createRequest({ title: "Any", details: "", team: "design" });

    const html = await render(id);

    expect(html).toMatch(/<a[^>]*href="\/requests"[^>]*>Back to requests<\/a>/);
  });
});
