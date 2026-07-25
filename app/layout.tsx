import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Display: a grotesque with real character rather than the editorial serif
// this palette would normally attract — it keeps Ceia from reading as a
// recipe magazine.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Every time, quantity and date in the app is set in this face, tabular.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    template: "%s · Ceia",
    default: "Ceia — a diary for the six-meal day",
  },
  description:
    "Log breakfast, mid-morning, lunch, afternoon snack, dinner and supper. What you ate, when, and whether you were home or out. No calorie counting.",
  applicationName: "Ceia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="font-sans min-h-full flex flex-col bg-ground text-ink">
        {children}
      </body>
    </html>
  );
}
