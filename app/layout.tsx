import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Simple Fit CRM Pilot",
  description: "Frontend-first demo CRM for Simple Fit"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
