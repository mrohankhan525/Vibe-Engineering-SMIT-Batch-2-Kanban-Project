import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vortex OS | Executive AI Command Center",
  description: "Executive AI Command Center for projects, delivery, and focused work.",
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
