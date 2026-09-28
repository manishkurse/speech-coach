import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voice Coach — Your practice space",
  description: "Practice impromptu meeting answers, listen back, and understand your speaking habits.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
