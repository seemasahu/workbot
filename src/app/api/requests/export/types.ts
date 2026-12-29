import { z } from "zod";

import { requestSchema } from "@/lib/requests";

/** The CSV header row. Every field of a request, in this order. */
export const csvColumns = Object.keys(requestSchema.shape) as (keyof z.infer<
  typeof requestSchema
>)[];

export const errorResponseSchema = z.object({ error: z.string() });

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
