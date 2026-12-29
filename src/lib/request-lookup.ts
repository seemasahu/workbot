import { storedRequests, type WorkRequest } from "@/lib/requests";

/** The request with this id, as a copy, or undefined when there is none. */
export function getRequest(id: string): WorkRequest | undefined {
  const request = storedRequests().find((candidate) => candidate.id === id);
  return request && { ...request };
}
