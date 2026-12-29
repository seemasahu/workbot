import { describe, expect, it } from "vitest";

import { parseCsv } from "@/lib/csv";
import { createRequest } from "@/lib/requests";

import { GET } from "./route";
import { csvColumns } from "./types";

const url = "http://localhost/api/requests/export";

async function exported() {
  const response = await GET(new Request(url));
  return { response, rows: parseCsv(await response.clone().text()) };
}

describe("/api/requests/export", () => {
  it("GET /api/requests/export returns status 200 with content type text/csv", async () => {
    const { response } = await exported();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/^text\/csv/);
  });

  it("the first line is a header row, followed by one line per request", async () => {
    const before = (await exported()).rows.length;
    createRequest({ title: "First", details: "", team: "design" });
    createRequest({ title: "Second", details: "", team: "design" });

    const { response, rows } = await exported();

    expect((await response.text()).split("\r\n")[0]).toBe(csvColumns.join(","));
    expect(rows[0]).toEqual([...csvColumns]);
    expect(rows).toHaveLength(before + 2);
    expect(rows[1]?.[csvColumns.indexOf("title")]).toBe("Second");
  });

  it("a title that contains a comma, a double quote or a line break comes back unchanged when the CSV is parsed", async () => {
    const titles = ["a, b", 'say "hi"', "line one\nline two", 'all, "three"\r\nat once'];
    for (const title of titles) {
      createRequest({ title, details: "", team: "design" });
    }

    const { rows } = await exported();
    const parsed = rows.slice(1).map((row) => row[csvColumns.indexOf("title")]);

    for (const title of titles) {
      expect(parsed).toContain(title);
    }
  });
});
