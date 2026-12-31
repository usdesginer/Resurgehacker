import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { QuoteProvider } from "@/components/QuoteContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RealtimeMarketplaceSync } from "@/components/RealtimeMarketplaceSync";
import { getPlatformSettings } from "@/lib/data/store";

async function DynamicNavbar() {
  const settings = await getPlatformSettings();
  return <Navbar logoUrl={settings.logoUrl} />;
}

async function DynamicFooter() {
  const settings = await getPlatformSettings();
  return <Footer logoUrl={settings.logoUrl} />;
}

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ResurgeHacker | Verified Cybersecurity Experts & Authorised Security Services",
    template: "%s | ResurgeHacker",
  },
  description:
    "Connect with vetted, identity-verified cybersecurity professionals for penetration testing, network audits, mobile security, database assessments, and blockchain forensics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F5F4EE] text-[#0B1918]">
        <QuoteProvider>
          <RealtimeMarketplaceSync />
          <Suspense fallback={<div className="h-16 border-b border-white/10 bg-[#0B1918]" />}>
            <DynamicNavbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={<div className="h-64 bg-[#0B1918]" />}>
            <DynamicFooter />
          </Suspense>
        </QuoteProvider>
      </body>
    </html>
  );
}
