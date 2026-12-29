import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { RequestsFilter } from "@/components/requests-filter";
import { RequestsTable, RequestsView } from "@/components/requests-view";
import { filterRequests, listRequests, parseFilters } from "@/lib/requests";

export const metadata: Metadata = {
  title: "Requests",
};

async function CurrentRequests({ searchParams }: Pick<PageProps<"/requests">, "searchParams">) {
  // The list changes with every submit, so read it per request, not at build time.
  await connection();
  const filters = parseFilters(await searchParams);
  const requests = filterRequests(listRequests(), filters);
  const filtered = Boolean(filters.team || filters.priority);

  return (
    <>
      <RequestsFilter filters={filters} />
      <RequestsTable requests={requests} filtered={filtered} />
    </>
  );
}

export default function RequestsPage({ searchParams }: PageProps<"/requests">) {
  return (
    <RequestsView>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading requests…</p>}>
        <CurrentRequests searchParams={searchParams} />
      </Suspense>
    </RequestsView>
  );
}
