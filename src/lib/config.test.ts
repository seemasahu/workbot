import { expect, it } from "vitest";

import { config } from "@/lib/config";
it("commit coming from my local", () => {
  expect(config.commit).toBe("local");
});
