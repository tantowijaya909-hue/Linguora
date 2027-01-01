import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINGUORA",
  description: "Personalized Language Acquisition & Internalization System",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
