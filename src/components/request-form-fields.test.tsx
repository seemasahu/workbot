import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { priorities, teams } from "@/lib/requests";

import { RequestFormFields, type RequestFormState } from "./request-form-fields";

const emptyState: RequestFormState = {
  values: { title: "", details: "", team: "", priority: "medium" },
  errors: {},
};

describe("RequestFormFields", () => {
  it("GET /requests/new renders a form with an Input for title, a Textarea for details and a NativeSelect each for team and priority", () => {
    const html = renderToStaticMarkup(
      <RequestFormFields state={emptyState} teams={teams} priorities={priorities} />,
    );

    // data-slot is how each shadcn component marks the element it renders.
    expect(html).toMatch(/<input[^>]*data-slot="input"[^>]*name="title"/);
    expect(html).toMatch(/<textarea[^>]*data-slot="textarea"[^>]*name="details"/);
    expect(html).toMatch(/<select[^>]*data-slot="native-select"[^>]*name="team"/);
    expect(html).toMatch(/<select[^>]*data-slot="native-select"[^>]*name="priority"/);

    for (const value of [...teams, ...priorities]) {
      expect(html).toContain(`value="${value}"`);
    }
  });
});
