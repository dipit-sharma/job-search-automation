import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Remote Job Agent",
  description: "Your AI-ranked remote job shortlist"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
