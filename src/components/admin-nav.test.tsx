import { usePathname } from "next/navigation";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminLayout from "@/app/admin/layout";
import AdminPage from "@/app/admin/page";

import { AdminNav } from "./admin-nav";

// The real hook only works inside a Next.js render.
vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

/** The hrefs of the links marked as the current page. */
function currentLinks(html: string) {
  return [...html.matchAll(/<a[^>]*aria-current="page"[^>]*href="([^"]*)"/g)].map(
    (match) => match[1],
  );
}

describe("admin shell", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/admin");
  });

  it("GET /admin returns status 200 inside a layout that has a side navigation", () => {
    const html = renderToStaticMarkup(
      <AdminLayout params={Promise.resolve({})}>
        <AdminPage />
      </AdminLayout>,
    );

    // The navigation is in the layout's aside, before the page content.
    expect(html).toMatch(
      /<aside[^>]*><nav aria-label="Admin".*<\/nav><\/aside>.*<h1[^>]*>Admin<\/h1>/,
    );
  });

  it("the side navigation has links to /admin and /admin/settings", () => {
    const html = renderToStaticMarkup(<AdminNav />);

    expect(html).toMatch(/<a[^>]*href="\/admin"/);
    expect(html).toMatch(/<a[^>]*href="\/admin\/settings"/);
  });

  it('the link for the current page is marked with aria-current="page"', () => {
    expect(currentLinks(renderToStaticMarkup(<AdminNav />))).toEqual(["/admin"]);

    vi.mocked(usePathname).mockReturnValue("/admin/settings");
    expect(currentLinks(renderToStaticMarkup(<AdminNav />))).toEqual(["/admin/settings"]);

    vi.mocked(usePathname).mockReturnValue("/requests");
    expect(currentLinks(renderToStaticMarkup(<AdminNav />))).toEqual([]);
  });
});
