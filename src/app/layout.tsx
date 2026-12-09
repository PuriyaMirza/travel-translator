import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { ChromeGate } from "@/components/ChromeGate";
import { Header } from "@/components/Header";
import { OfflineBanner } from "@/components/OfflineBanner";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { SyncProvider } from "@/components/SyncProvider";
import { brand } from "@/lib/brand";
import "./globals.css";

// Cormorant Garamond carries the page titles (Medium, upright). A variable
// font, so one file covers every weight the titles use.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: brand.name,
  description: brand.tagline,
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Mirrors --bg-main in globals.css so the browser chrome blends into the
  // cream header. Duplicated because Next needs a static value at build
  // time; keep the two in step (also manifest.ts).
  themeColor: "#FDF9ED",
  // Required for env(safe-area-inset-*) to resolve on iOS, or the header
  // bleeds into the Dynamic Island (SPEC.md §9).
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="font-sans text-body flex min-h-full flex-col">
        <ChromeGate>
          <Header />
          <OfflineBanner />
        </ChromeGate>
        {children}
        <SyncProvider />
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
