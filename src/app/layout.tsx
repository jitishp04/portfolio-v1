import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Pointer } from "@/components/motion";
import { SiteHeader } from "@/components/site-header";
import { profile, siteUrl } from "@/data/profile";
import { motionInitScript } from "@/lib/motion-script";
import { themeInitScript } from "@/lib/theme-script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const description = `${profile.name}: ${profile.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} | ${profile.role}`,
    template: `%s | ${profile.shortName}`,
  },
  description,
  authors: [{ name: profile.name, url: profile.links.github }],
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} | ${profile.role}`,
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} | ${profile.role}`,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Dark by default; the head scripts remove the class for visitors who chose light, and add .js.
    // data-scroll-behavior lets Next turn smooth scrolling off during route changes.
    <html lang="en" className="dark" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeInitScript};${motionInitScript}` }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} flex flex-col bg-surface text-ink`}>
        <a
          href="#main"
          className="label sr-only z-50 bg-ink px-4 py-3 text-surface! focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <Pointer />
      </body>
    </html>
  );
}
