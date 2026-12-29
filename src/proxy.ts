import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getRequest } from "@/lib/request-lookup";

/**
 * With cache components the page cannot set a 404 status itself: its shell is sent
 * first, with status 200. So an unknown request id is answered here, before rendering.
 */
export function proxy(request: NextRequest) {
  const id = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (getRequest(id)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_not-found", request.url));
}

export const config = {
  // /requests/new is its own page, not a request id.
  matcher: "/requests/((?!new$)[^/]+)",
};
