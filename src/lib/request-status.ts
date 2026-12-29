import { z } from "zod";

import { setRequestStatus, statuses, type WorkRequest } from "@/lib/requests";

/** What a caller sends to change a request's status. */
export const statusUpdateSchema = z.object({
  status: z.enum(statuses, "Choose a status"),
});

/**
 * Validates the input and changes the request's status.
 * Returns the updated request, or undefined when the id is unknown.
 * Throws a ZodError, and changes nothing, when the input is invalid.
 */
export function updateRequestStatus(id: string, input: unknown): WorkRequest | undefined {
  const { status } = statusUpdateSchema.parse(input);
  return setRequestStatus(id, status);
}
