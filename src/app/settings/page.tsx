import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: "Settings",
};

const envVariant = {
  production: "default",
  preview: "secondary",
} as const;

export default function SettingsPage() {
  const variant = envVariant[config.env as keyof typeof envVariant] ?? "outline";

  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Deployment</CardTitle>
          <CardDescription>Where this build of WorkBot is running.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[max-content_1fr] items-center gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Environment</dt>
            <dd>
              <Badge variant={variant}>{config.env}</Badge>
            </dd>
            <dt className="text-muted-foreground">Commit</dt>
            <dd>
              <code className="font-mono">{config.commit}</code>
            </dd>
          </dl>
        </CardContent>
      </Card>
    </main>
  );
}
