import type { Metadata } from "next";

import { RequestForm } from "@/components/request-form";
import type { RequestFormState } from "@/components/request-form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { defaultPriority, priorities, teams } from "@/lib/requests";

import { submitRequest } from "./actions";

export const metadata: Metadata = {
  title: "New request",
};

const initialState: RequestFormState = {
  values: { title: "", details: "", team: "", priority: defaultPriority },
  errors: {},
};

export default function NewRequestPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New request</h1>
      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>Tell the team what you need.</CardDescription>
        </CardHeader>
        <CardContent>
          <RequestForm
            action={submitRequest}
            initialState={initialState}
            teams={teams}
            priorities={priorities}
          />
        </CardContent>
      </Card>
    </main>
  );
}
