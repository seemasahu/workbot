import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-semibold tracking-tight">
          WorkBot
        </Link>
        <nav aria-label="Main" className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/requests" className="hover:text-foreground">
            Requests
          </Link>
          <Link href="/admin/settings" className="hover:text-foreground">
            Settings
          </Link>
        </nav>
      </div>
    </header>
  );
}
