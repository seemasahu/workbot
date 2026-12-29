import { describe, expect, it } from "vitest";

import { parseCsv, toCsv } from "./csv";

describe("csv", () => {
  it("leaves plain fields unquoted and joins rows with CRLF", () => {
    expect(
      toCsv([
        ["a", "b"],
        ["c", "d"],
      ]),
    ).toBe("a,b\r\nc,d");
  });

  it("quotes fields with a comma, a double quote or a line break", () => {
    expect(toCsv([["a,b", 'say "hi"', "one\ntwo"]])).toBe('"a,b","say ""hi""","one\ntwo"');
  });

  it("parses what toCsv wrote, including empty fields", () => {
    const rows = [
      ["id", "title", "details"],
      ["1", 'A, "B"\r\nC', ""],
    ];

    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});
