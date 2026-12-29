import { z } from "zod";

export const teams = ["engineering", "design", "marketing", "operations"] as const;
export const priorities = ["low", "medium", "high"] as const;
export const statuses = ["open", "in_progress", "done"] as const;

export const defaultPriority = "medium" satisfies (typeof priorities)[number];
export const defaultStatus = "open" satisfies (typeof statuses)[number];

/** What a caller sends to create a request. Trims text and fills in defaults. */
export const newRequestSchema = z.object({
  // The limits keep one request small: the store holds every request in memory.
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  details: z.string().trim().max(5000, "Details must be 5,000 characters or fewer"),
  team: z.enum(teams, "Choose a team"),
  priority: z.enum(priorities, "Choose a priority").default(defaultPriority),
  status: z.enum(statuses).default(defaultStatus),
});

/** A request as it is stored. */
export const requestSchema = newRequestSchema.extend({
  id: z.string().min(1),
  /** ISO 8601 timestamp. */
  createdAt: z.string().min(1),
});

/** Input of `createRequest`: `priority` and `status` are optional. */
export type NewRequest = z.input<typeof newRequestSchema>;
/** Named WorkRequest because `Request` is the Web API type. */
export type WorkRequest = z.infer<typeof requestSchema>;

// The list lives on globalThis so it survives module reloads in `pnpm dev`.
const globalStore = globalThis as typeof globalThis & {
  workbotRequests?: WorkRequest[];
};
const requests = (globalStore.workbotRequests ??= []);

/**
 * Validates the input and stores a new request.
 * Throws a ZodError, and stores nothing, when the input is invalid.
 */
export function createRequest(input: unknown): WorkRequest {
  const request: WorkRequest = {
    ...newRequestSchema.parse(input),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  requests.push(request);
  return { ...request };
}

/** All requests, newest first. Returns copies, so callers cannot change the store. */
export function listRequests(): WorkRequest[] {
  return requests.map((request) => ({ ...request })).reverse();
}

/** The filters the list page supports. A missing field means "any". */
export type RequestFilters = {
  team?: (typeof teams)[number];
  priority?: (typeof priorities)[number];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `team` and `priority` from search params. Unknown values are ignored; the first of repeated values wins. */
export function parseFilters(
  params: Record<string, string | string[] | undefined>,
): RequestFilters {
  const team = teams.find((value) => value === firstValue(params.team));
  const priority = priorities.find((value) => value === firstValue(params.priority));
  return { team, priority };
}

/** The requests that match every filter that is set, in the order given. */
export function filterRequests(
  requests: readonly WorkRequest[],
  filters: RequestFilters,
): WorkRequest[] {
  return requests.filter(
    (request) =>
      (!filters.team || request.team === filters.team) &&
      (!filters.priority || request.priority === filters.priority),
  );
}

/** The stored requests, oldest first, without copying. For lookup modules: do not change them. */
export function storedRequests(): readonly WorkRequest[] {
  return requests;
}

/** Changes the status of a stored request. Returns a copy, or undefined for an unknown id. */
export function setRequestStatus(
  id: string,
  status: WorkRequest["status"],
): WorkRequest | undefined {
  const request = requests.find((item) => item.id === id);
  if (!request) return undefined;

  request.status = status;
  return { ...request };
}
