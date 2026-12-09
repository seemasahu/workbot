import { z } from "zod";

import { newRequestSchema, requestSchema } from "@/lib/requests";

// Requests: one schema per method. GET takes no input.
/** The same schema `createRequest` validates with, so the route and the store cannot disagree. */
export const postRequestSchema = newRequestSchema;

// Responses.
export const requestResponseSchema = requestSchema;
export const listResponseSchema = z.object({
  /** Newest first. */
  requests: z.array(requestSchema),
});
export const errorResponseSchema = z.object({
  error: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});

export type PostRequest = z.input<typeof postRequestSchema>;
export type RequestResponse = z.infer<typeof requestResponseSchema>;
export type ListResponse = z.infer<typeof listResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
