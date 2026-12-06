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
      className="min-h-full antialiased"
    >
      <body className="min-h-screen font-sans text-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
