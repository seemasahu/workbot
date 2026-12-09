import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            WorkBot
          </Link>
          <nav aria-label="Main">
            <Link
              href="/admin/settings"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Settings
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-24">
        <h1 className="text-4xl font-bold tracking-tight">WorkBot</h1>
        <p className="max-w-xl text-lg leading-8 text-muted-foreground">
          WorkBot is an enterprise workflow platform. It brings your team&apos;s recurring processes
          into one place, so requests, approvals and hand-offs run the same way every time and
          nothing waits on someone remembering the next step.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/admin/settings">Settings</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            {/* Plain <a>: /api/health is a route handler, not a page. */}
            <a href="/api/health">Health check</a>
          </Button>
        </div>
      </main>
    </div>
  );
}
