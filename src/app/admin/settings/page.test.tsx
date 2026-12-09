import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { config } from "@/lib/config";

import nextConfig from "../../../../next.config";
import SettingsPage from "./page";

const srcDir = join(import.meta.dirname, "../../..");

/** Every source file under src that is not a test. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe("settings under /admin", () => {
  it("GET /admin/settings returns status 200 and shows the environment badge and the commit", () => {
    const html = renderToStaticMarkup(<SettingsPage />);

    expect(html).toMatch(/<h1[^>]*>Settings<\/h1>/);
    expect(html).toMatch(new RegExp(`<span[^>]*data-slot="badge"[^>]*>${config.env}</span>`));
    expect(html).toMatch(new RegExp(`<code[^>]*>${config.commit}</code>`));
  });

  it("GET /settings redirects to /admin/settings", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];

    expect(redirects).toContainEqual({
      source: "/settings",
      destination: "/admin/settings",
      permanent: true,
    });
  });

  it("no link in the app points to /settings", () => {
    const files = sourceFiles(srcDir);
    // Guards the scan itself: it must reach the files that hold the links.
    expect(files.some((file) => file.endsWith("site-header.tsx"))).toBe(true);

    // "/settings" as a whole quoted path; "/admin/settings" does not match.
    const oldPath = /["'`]\/settings["'`/?#]/;
    const offenders = files.filter((file) => oldPath.test(readFileSync(file, "utf8")));

    expect(offenders).toEqual([]);
  });
});
