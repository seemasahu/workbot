import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WorkRequest } from "@/lib/requests";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

export const priorityVariant: Record<WorkRequest["priority"], BadgeVariant> = {
  high: "destructive",
  medium: "secondary",
  low: "outline",
};

export const statusVariant: Record<WorkRequest["status"], BadgeVariant> = {
  open: "default",
  in_progress: "secondary",
  done: "outline",
};

// A fixed locale and time zone, so the server renders the same date everywhere.
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** "in_progress" becomes "In progress". */
export function label(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

/** The page frame: heading and the button to the intake form, around the list. */
export function RequestsView({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Requests</h1>
        <Button asChild>
          <Link href="/requests/new">New request</Link>
        </Button>
      </div>
      {children}
    </main>
  );
}

/** One row per request, in the order given, or the empty state when there are none. */
export function RequestsTable({
  requests,
  filtered = false,
}: {
  requests: readonly WorkRequest[];
  /** True when a filter is set, so an empty list means "no match", not "no requests". */
  filtered?: boolean;
}) {
  if (requests.length === 0 && filtered) {
    return (
      <div className="rounded-lg border border-dashed px-6 py-12 text-center text-sm text-muted-foreground">
        <p>No matching requests.</p>
        <Link
          href="/requests"
          className="mt-2 inline-block text-primary underline-offset-4 hover:underline"
        >
          Clear filters
        </Link>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-6 py-12 text-center text-sm text-muted-foreground">
        No requests yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Team</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((request) => (
          <TableRow key={request.id}>
            <TableCell className="font-medium whitespace-normal">{request.title}</TableCell>
            <TableCell>{label(request.team)}</TableCell>
            <TableCell>
              <Badge variant={priorityVariant[request.priority]}>{label(request.priority)}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={statusVariant[request.status]}>{label(request.status)}</Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              <time dateTime={request.createdAt}>
                {dateFormat.format(new Date(request.createdAt))}
              </time>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
