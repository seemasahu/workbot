import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { RequestsTable, RequestsView } from "@/components/requests-view";
import { listRequests } from "@/lib/requests";

export const metadata: Metadata = {
  title: "Requests",
};

async function CurrentRequests() {
  // The list changes with every submit, so read it per request, not at build time.
  await connection();
  return <RequestsTable requests={listRequests()} />;
}

export default function RequestsPage() {
  return (
    <RequestsView>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading requests…</p>}>
        <CurrentRequests />
      </Suspense>
    </RequestsView>
  );
}
