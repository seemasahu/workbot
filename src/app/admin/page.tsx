import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return (
    <main>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Admin</h1>
      <p className="text-sm text-muted-foreground">Manage WorkBot from here.</p>
    </main>
  );
}
