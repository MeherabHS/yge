import type { Metadata } from "next";
import { headers } from "next/headers";
import {
  Syne,
  Manrope,
  Noto_Sans_Bengali,
  Barlow_Condensed,
} from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/content/site";
import { media } from "@/content/media";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { serializeTrustedJsonLd } from "@/lib/security/json-ld";
import { BrandReveal } from "@/components/global/BrandReveal";
import { LeafFillButtons } from "@/components/global/LeafFillButtons";

// ── Font Loading ─────────────────────────────────────────────
const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

// ── Default Metadata ──────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.defaultMeta.title,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.defaultMeta.description,
  keywords: [
    "Youth for a Green Earth",
    "YGE",
    "Bangladesh environment",
    "climate action Bangladesh",
    "youth environmentalism",
    "climate education",
    "Green Genesis",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.defaultMeta.title,
    description: siteConfig.defaultMeta.description,
    images: [
      {
        url: siteConfig.defaultMeta.ogImage,
        width: 1774,
        height: 887,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.defaultMeta.title,
    description: siteConfig.defaultMeta.description,
    images: [siteConfig.defaultMeta.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: siteConfig.url,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: siteConfig.url,
    email: siteConfig.email,
    logo: `${siteConfig.url}${media.brand.officialLogoSource}`,
    sameAs: Object.values(siteConfig.social),
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${manrope.variable} ${notoBengali.variable} ${barlowCondensed.variable}`}
    >
      <body className="font-body antialiased">
        <script
          nonce={nonce}
          type="application/ld+json"
          // This sink contains repository-owned structured data and escapes tag starts.
          dangerouslySetInnerHTML={{
            __html: serializeTrustedJsonLd(organizationJsonLd),
          }}
        />
        <BrandReveal nonce={nonce} />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <LeafFillButtons />
      </body>
    </html>
  );
}
