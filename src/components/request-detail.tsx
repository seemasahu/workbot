import Link from "next/link";

import { label, priorityVariant, statusVariant } from "@/components/requests-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { WorkRequest } from "@/lib/requests";

/** One request in full: its fields, and a link back to the list. */
export function RequestDetail({ request }: { request: WorkRequest }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <Button asChild variant="link" className="mb-4 px-0">
        <Link href="/requests">Back to requests</Link>
      </Button>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold tracking-tight">{request.title}</h1>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm whitespace-pre-wrap">
            {request.details || <span className="text-muted-foreground">No details provided.</span>}
          </p>
          <dl className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Team</dt>
              <dd className="font-medium">{label(request.team)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Priority</dt>
              <dd>
                <Badge variant={priorityVariant[request.priority]}>{label(request.priority)}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <Badge variant={statusVariant[request.status]}>{label(request.status)}</Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </main>
  );
}
