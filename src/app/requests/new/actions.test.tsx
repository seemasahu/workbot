import { redirect } from "next/navigation";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RequestFormFields, type RequestFormState } from "@/components/request-form-fields";
import { listRequests, priorities, teams } from "@/lib/requests";

import { submitRequest } from "./actions";

// The real redirect only works inside a Next.js request.
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const initialState: RequestFormState = {
  values: { title: "", details: "", team: "", priority: "medium" },
  errors: {},
};

function formData(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

function render(state: RequestFormState) {
  return renderToStaticMarkup(
    <RequestFormFields state={state} teams={teams} priorities={priorities} />,
  );
}

const invalid = {
  title: "",
  details: "The projector in room 4 flickers.",
  team: "",
  priority: "high",
};

describe("submitRequest", () => {
  beforeEach(() => {
    vi.mocked(redirect).mockClear();
  });

  it("submitting a valid form adds exactly one request and redirects to /requests", async () => {
    const before = listRequests();

    await submitRequest(
      initialState,
      formData({
        title: "New laptop",
        details: "For the new hire",
        team: "engineering",
        priority: "high",
      }),
    );

    const after = listRequests();
    expect(after).toHaveLength(before.length + 1);
    expect(after[0]).toMatchObject({
      title: "New laptop",
      details: "For the new hire",
      team: "engineering",
      priority: "high",
    });
    expect(redirect).toHaveBeenCalledExactlyOnceWith("/requests");
  });

  it("submitting an invalid form adds no request and shows an error message next to each invalid field", async () => {
    const before = listRequests();

    const state = await submitRequest(initialState, formData(invalid));

    expect(listRequests()).toEqual(before);
    expect(redirect).not.toHaveBeenCalled();
    expect(Object.keys(state.errors).sort()).toEqual(["team", "title"]);

    // Each message comes straight after its own field, and the field points to it.
    const html = render(state);
    expect(html).toMatch(
      /<input[^>]*aria-describedby="title-error"[^>]*\/><p id="title-error"[^>]*>Title is required<\/p>/,
    );
    expect(html).toMatch(
      /<select[^>]*aria-describedby="team-error"[^>]*>.*?<\/select>.*?<\/div><p id="team-error"[^>]*>Choose a team<\/p>/,
    );
    expect(html).not.toContain('id="details-error"');
    expect(html).not.toContain('id="priority-error"');
  });

  it("after a failed submit, the fields still hold the values the user typed", async () => {
    const typed = { ...invalid, title: "   ", team: "design" };

    const state = await submitRequest(initialState, formData(typed));

    expect(state.errors.title).toBeDefined();
    expect(state.values).toEqual(typed);

    const html = render(state);
    expect(html).toMatch(/<input[^>]*name="title"[^>]*value="   "/);
    expect(html).toMatch(/<textarea[^>]*>The projector in room 4 flickers\.<\/textarea>/);
    expect(html).toMatch(/<option[^>]*value="design" selected="">/);
    expect(html).toMatch(/<option[^>]*value="high" selected="">/);
    expect(html.match(/selected=""/g)).toHaveLength(2);
  });
});
