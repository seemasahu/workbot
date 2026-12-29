import { connection } from "next/server";

import { config } from "@/lib/config";

export async function GET() {
  // Opt out of prerendering so a 200 proves the running app served the request.
  await connection();
  return Response.json({ status: "ok", commit: config.commit });
}
