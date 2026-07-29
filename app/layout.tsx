import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

import { getLocale, getTheme } from "@/lib/preferences";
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

/**
 * Deliberately does NOT set maximumScale or userScalable: pinch-zoom is an
 * accessibility feature. The zoom-on-focus that iOS does is caused by controls
 * under 16px, and is fixed by sizing the inputs, not by banning zoom.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#141227" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read on the server so the correct palette is in the very first byte of
  // HTML. The usual alternative — an inline script reading localStorage —
  // would need a CSP exemption, and still flashes on slow connections.
  const [theme, locale] = await Promise.all([getTheme(), getLocale()]);

  return (
    <html
      lang={locale}
      {...(theme === "system" ? {} : { "data-theme": theme })}
      className={`${bricolage.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="font-sans min-h-full flex flex-col bg-ground text-ink">
        {children}
        <Analytics />
        <SpeedInsights/>
      </body>
    </html>
  );
}
