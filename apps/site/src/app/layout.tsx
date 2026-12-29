import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "WorkBot",
    template: "%s | WorkBot",
  },
  description: "WorkBot is an enterprise workflow platform for requests, approvals and hand-offs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header>
          <div>
            <strong>WorkBot</strong>
          </div>
        </header>
        {children}
        <footer>
          <div>&copy; WorkBot</div>
        </footer>
      </body>
    </html>
  );
}
