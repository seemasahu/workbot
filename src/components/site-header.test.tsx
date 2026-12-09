import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  const html = renderToStaticMarkup(<SiteHeader />);

  it("shows the product name", () => {
    expect(html).toContain("WorkBot");
  });

  it("links the product name to the home page", () => {
    expect(html).toContain('href="/"');
  });

  it("links to the settings page", () => {
    expect(html).toContain('href="/admin/settings"');
  });
});
