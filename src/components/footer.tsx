import { cacheLife } from "next/cache";
import Link from "next/link";

export async function Footer() {
  "use cache";
  // Cached so pages stay static; refreshed daily so the year rolls over.
  cacheLife("days");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-between gap-2 px-6 py-4 text-sm text-muted-foreground sm:flex-row">
        <p>&copy; {year} WorkBot</p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/admin/settings" className="hover:text-foreground">
            Settings
          </Link>
          {/* Plain <a>: /api/health is a route handler, not a page. */}
          <a href="/api/health" className="hover:text-foreground">
            Health check
          </a>
        </nav>
      </div>
    </footer>
  );
}
