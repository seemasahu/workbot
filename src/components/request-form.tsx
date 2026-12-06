"use client";

import { useActionState } from "react";

import { RequestFormFields, type RequestFormState } from "@/components/request-form-fields";
import { Button } from "@/components/ui/button";

type RequestFormProps = {
  action: (state: RequestFormState, formData: FormData) => Promise<RequestFormState>;
  initialState: RequestFormState;
  teams: readonly string[];
  priorities: readonly string[];
};

export function RequestForm({ action, initialState, teams, priorities }: RequestFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    // noValidate: the server validates, so every field gets its own message.
    <form action={formAction} noValidate className="grid gap-6">
      <RequestFormFields state={state} teams={teams} priorities={priorities} />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Submitting…" : "Submit request"}
      </Button>
    </form>
  );
}
