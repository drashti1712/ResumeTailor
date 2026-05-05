import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TailorIQ — AI resume tailoring for engineers",
    template: "%s · TailorIQ",
  },
  description:
    "Paste your resume and a job description. Get an ATS score, missing keywords, and recruiter-grade feedback in seconds. Built for software engineers.",
  applicationName: "TailorIQ",
  keywords: [
    "resume tailoring",
    "ATS score",
    "AI resume",
    "FAANG resume",
    "software engineer resume",
    "Claude",
    "job application",
  ],
  authors: [{ name: "TailorIQ" }],
  openGraph: {
    type: "website",
    title: "TailorIQ — AI resume tailoring for engineers",
    description:
      "Paste your resume and a JD. Get an ATS score, missing keywords, and recruiter-grade feedback streamed live.",
    url: SITE_URL,
    siteName: "TailorIQ",
  },
  twitter: {
    card: "summary_large_image",
    title: "TailorIQ — AI resume tailoring for engineers",
    description:
      "Paste your resume and a JD. Get an ATS score, missing keywords, and recruiter-grade feedback streamed live.",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#07070a" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full text-zinc-900 dark:text-zinc-100">{children}</body>
    </html>
  );
}
