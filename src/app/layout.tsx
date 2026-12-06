import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cadence | Project Kanban Board",
  description:
    "Focused five-column Kanban board for managing project tasks and owners.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
