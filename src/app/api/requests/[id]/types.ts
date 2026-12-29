import { statusUpdateSchema } from "@/lib/request-status";

export { errorResponseSchema, requestResponseSchema } from "../types";
export type { ErrorResponse, RequestResponse } from "../types";

/** The same schema `updateRequestStatus` validates with, so the route and the module cannot disagree. */
export const patchRequestSchema = statusUpdateSchema;
