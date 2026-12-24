import { Suspense } from "react";
import type { Metadata } from "next";
import { Syne, Manrope, Cormorant_Garamond } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Chatbot from "@/components/chatbot/Chatbot";
import JsonLd from "@/components/seo/JsonLd";
import GoogleAnalytics from "@/components/seo/GoogleAnalytics";
import { getBusinessProfile, getSeoSettings } from "@/lib/cms/store";
import { normalizeSiteUrl } from "@/lib/seo/config";
import {
  buildTravelAgencyJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo/structured-data";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
  weight: ["700", "800"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSeoSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Joshy Tours & Travels LLP | Travel Agency in Kozhikode (Calicut)",
      template: "%s",
    },
    description:
      "Based in Kozhikode (Calicut) with a branch in Thamarassery, Joshy Tours & Travels LLP crafts Kerala tour packages, family vacations, honeymoon holidays, group tours, vehicle rentals, and flight bookings.",
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png" }],
      shortcut: "/favicon.png",
      apple: "/favicon.png",
    },
    ...(settings.googleSiteVerification
      ? {
          verification: {
            google: settings.googleSiteVerification,
          },
        }
      : {}),
  };
}

async function GlobalSeoRuntime() {
  const [settings, profile] = await Promise.all([
    getSeoSettings(),
    getBusinessProfile(),
  ]);

  const agencySchema = buildTravelAgencyJsonLd(profile, settings.siteUrl);
  const webSiteSchema = buildWebSiteJsonLd(profile, settings.siteUrl);

  return (
    <>
      <JsonLd data={[agencySchema, webSiteSchema]} />
      <GoogleAnalytics measurementId={settings.gaMeasurementId} />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${manrope.variable} ${cormorant.variable} bg-black text-white antialiased`}
    >
      <body className="min-h-screen bg-black text-white selection:bg-[#FFD700] selection:text-black font-body">
        <SmoothScroll>{children}</SmoothScroll>
        {/* Global FAQ Chatbot */}
        <Chatbot />
        <Suspense fallback={null}>
          <GlobalSeoRuntime />
        </Suspense>
      </body>
    </html>
  );
}
