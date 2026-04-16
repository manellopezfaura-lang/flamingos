import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "Flamingos — Grace in Motion",
  description:
    "An experiment in digital beauty. Where natural elegance meets digital craft.",
  openGraph: {
    title: "Flamingos — Grace in Motion",
    description:
      "An experiment in digital beauty. Where natural elegance meets digital craft.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Flamingos — Grace in Motion",
    description:
      "An experiment in digital beauty. Where natural elegance meets digital craft.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link
          rel="preload"
          href="/models/Flamingo.glb"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
