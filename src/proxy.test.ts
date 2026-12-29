import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { createRequest } from "@/lib/requests";

import { config, proxy } from "./proxy";

function get(path: string) {
  return proxy(new NextRequest(`http://localhost${path}`));
}

describe("proxy for /requests/<id>", () => {
  it("GET /requests/<id> for an unknown id is rewritten to the not-found page, which answers 404", () => {
    const response = get("/requests/no-such-id");

    expect(response.headers.get("x-middleware-rewrite")).toBe("http://localhost/_not-found");
  });

  it("GET /requests/<id> for an existing request is passed on to the page", () => {
    const { id } = createRequest({ title: "Known", details: "", team: "design" });

    const response = get(`/requests/${id}`);

    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("the matcher covers request ids but not /requests/new, /requests or deeper paths", () => {
    const matcher = new RegExp(`^${config.matcher}$`);

    expect(matcher.test("/requests/abc-123")).toBe(true);
    expect(matcher.test("/requests/new")).toBe(false);
    expect(matcher.test("/requests")).toBe(false);
    expect(matcher.test("/requests/abc/extra")).toBe(false);
  });
});
