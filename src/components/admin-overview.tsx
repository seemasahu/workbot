import { label, RequestsTable } from "@/components/requests-view";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { statuses, type WorkRequest } from "@/lib/requests";

const recentLimit = 5;

/** How many requests are in each status. Every status is present, with 0 when it has none. */
function countByStatus(requests: readonly WorkRequest[]) {
  const counts = Object.fromEntries(statuses.map((status) => [status, 0])) as Record<
    WorkRequest["status"],
    number
  >;
  for (const request of requests) counts[request.status] += 1;
  return counts;
}

/** Status counts and the most recent requests. Expects the requests newest first. */
export function AdminOverview({ requests }: { requests: readonly WorkRequest[] }) {
  const counts = countByStatus(requests);

  return (
    <div className="grid gap-8">
      <section aria-label="Requests by status" className="grid gap-4 sm:grid-cols-3">
        {statuses.map((status) => (
          <Card key={status}>
            <CardHeader>
              <CardDescription>{label(status)}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{counts[status]}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section aria-labelledby="recent-requests" className="grid gap-3">
        <h2 id="recent-requests" className="text-lg font-semibold tracking-tight">
          Recent requests
        </h2>
        <RequestsTable requests={requests.slice(0, recentLimit)} />
      </section>
    </div>
  );
}
