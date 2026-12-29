import { toCsv } from "@/lib/csv";
import { listRequests } from "@/lib/requests";

import { csvColumns, type ErrorResponse } from "./types";

function fail(status: number, body: ErrorResponse) {
  return Response.json(body, { status });
}

export async function GET(request: Request) {
  try {
    // Reading the URL keeps GET out of prerendering. Without it the build would
    // export the empty list once and serve it to every caller.
    void request.url;

    const rows = listRequests().map((item) => csvColumns.map((column) => item[column]));
    return new Response(toCsv([csvColumns, ...rows]), {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="requests.csv"',
      },
    });
  } catch (error) {
    console.error(error);
    return fail(500, { error: "Internal server error" });
  }
}
