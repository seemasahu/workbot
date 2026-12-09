import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { AdminOverview } from "@/components/admin-overview";
import { listRequests } from "@/lib/requests";

export const metadata: Metadata = {
  title: "Admin",
};

async function CurrentOverview() {
  // The counts change with every submit, so read the list per request, not at build time.
  await connection();
  return <AdminOverview requests={listRequests()} />;
}

export default function AdminPage() {
  return (
    <main>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Admin</h1>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading overview…</p>}>
        <CurrentOverview />
      </Suspense>
    </main>
  );
}
