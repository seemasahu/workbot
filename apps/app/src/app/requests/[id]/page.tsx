import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { RequestDetail } from "@/components/request-detail";
import { getRequest } from "@/lib/request-lookup";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Request",
};

// The page reads the request store at request time, so it cannot be part of the prerendered
// shell. The proxy answers unknown ids with a 404 status before this page renders;
// notFound() below is the fallback that still shows the not-found page.
export const instant = false;

export default async function RequestPage({ params }: Props) {
  // Requests are created at runtime, so read the store per request, not at build time.
  await connection();
  const { id } = await params;
  const request = getRequest(id);
  if (!request) notFound();
  return <RequestDetail request={request} />;
}
