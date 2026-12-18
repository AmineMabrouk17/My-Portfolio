import type { Metadata } from "next";
import Script from "next/script";
import {
  IBM_Plex_Sans_Arabic,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import Preloader from "@/components/layout/Preloader";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
});

// The machine voice: section numbers, tags and metadata.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  // Annotative only (labels, tags, metadata). Preloading it competed with the
  // hero image and the face that carries the headline; it can swap in.
  preload: false,
  variable: "--font-jetbrains",
});

// Arabic is a first-class locale: a body face, not a display face. It is not
// preloaded because English and French never use it, and 140 KB of Arabic
// glyphs on the critical path was starving the hero image.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  preload: false,
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

const siteUrl = "https://my-portfolio-seven-chi-94.vercel.app";
const title = "Amine Mabrouk — Full Stack Developer Portfolio";
const description =
  "Amine Mabrouk — full-stack developer in Tunis building web apps, dashboards and AI-powered MVPs for SaaS founders and small product teams. Next.js, Angular, Laravel, Rust.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Amine Mabrouk",
  },
  description,
  keywords: [
    "Amine Mabrouk",
    "Amine Mabrouk Portfolio",
    "Full Stack Developer",
    "Angular Developer",
    "Next.js Developer",
    "Node.js Developer",
    "Laravel Developer",
    "Tunisia software engineer",
  ],
  authors: [{ name: "Amine Mabrouk", url: siteUrl }],
  creator: "Amine Mabrouk",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Amine Mabrouk — Full Stack Developer Portfolio",
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${jetbrains.variable} ${arabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint: arms the reveal enhancement and restores
            the stored locale so Arabic never flashes as English LTR. */}
        <Script id="prepaint" strategy="beforeInteractive">
          {`(function(){try{var d=document.documentElement;d.classList.add("js");var l=localStorage.getItem("preferred-lang");if(l==="ar"||l==="fr"){d.lang=l;d.dir=l==="ar"?"rtl":"ltr";}}catch(e){}})();`}
        </Script>
      </head>
      <body suppressHydrationWarning>
        <Preloader />
        <ScrollProgress className="bg-[var(--color-accent)]" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
