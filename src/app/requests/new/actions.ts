"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import {
  requestFormFields,
  type RequestFormField,
  type RequestFormState,
} from "@/components/request-form-fields";
import { createRequest, newRequestSchema } from "@/lib/requests";

/** A form field as text. A missing field or an uploaded file counts as empty. */
function text(formData: FormData, field: RequestFormField) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

/**
 * Creates a request from the intake form and redirects to the list.
 * On invalid input it stores nothing and returns the errors with the submitted values.
 */
export async function submitRequest(
  _previous: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  // Only the four form fields are read, so a caller cannot set the status.
  const values = {
    title: text(formData, "title"),
    details: text(formData, "details"),
    team: text(formData, "team"),
    priority: text(formData, "priority"),
  };

  const parsed = newRequestSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<string, string[]>> = z.flattenError(parsed.error).fieldErrors;
    const errors: RequestFormState["errors"] = {};
    for (const field of requestFormFields) {
      const message = fieldErrors[field]?.[0];
      if (message) errors[field] = message;
    }
    return { values, errors };
  }

  createRequest(parsed.data);
  redirect("/requests");
}
