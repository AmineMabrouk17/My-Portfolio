import type { Metadata } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import {
  IBM_Plex_Sans_Arabic,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import SmoothScroll from "@/components/SmoothScroll";
import { ScrollProgress } from "@/components/motion/scroll-progress";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
});

// The machine voice: section numbers, tags and metadata.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

// Arabic is a first-class locale: a body face, not a display face.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

const siteUrl = "https://my-portfolio-seven-chi-94.vercel.app";
const title = "Amine Mabrouk — Full Stack Developer Portfolio";
const description =
  "Amine Mabrouk's portfolio — Full Stack Developer specializing in Angular, Next.js, Node.js and Laravel. Based in Tunis, Tunisia.";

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

const LOCALES = ["en", "fr", "ar"] as const;

/** The stored language, read on the server so the first byte is already in the
 *  visitor's language and direction. Without it the page rendered English in an
 *  RTL shell and swapped a beat later. */
async function readLocale(): Promise<(typeof LOCALES)[number]> {
  const stored = (await cookies()).get("preferred-lang")?.value;
  return stored && (LOCALES as readonly string[]).includes(stored)
    ? (stored as (typeof LOCALES)[number])
    : "en";
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await readLocale();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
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
        <ScrollProgress className="bg-[var(--color-accent)]" />
        <Providers initialLocale={locale}>
          <SmoothScroll>{children}</SmoothScroll>
        </Providers>
      </body>
    </html>
  );
}
