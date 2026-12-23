import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import Providers from "@/components/Providers";
import WelcomePopup from "@/components/WelcomePopup";
import FloatingContact from "@/components/FloatingContact";
import CartCODPopup from "@/components/CartCODPopup";
import Analytics from "@/components/Analytics";
import MobileBottomNav from "@/components/MobileBottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://www.maikada.shop"),
  title: {
    default: "Maikada | Modest Fashion",
    template: "%s | Maikada",
  },
  description:
    "Elegant burkhas, hijabs, niqabs and complete Islamic outfits. Modest fashion for the modern woman — Cash on Delivery across Bangladesh.",
  keywords: [
    "Maikada",
    "modest fashion",
    "burkha",
    "hijab",
    "niqab",
    "Islamic clothing",
    "Bangladesh",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Maikada | Modest Fashion",
    description: "Modesty meets elegance — premium modest wear for women.",
    type: "website",
    locale: "en_US",
    url: "https://www.maikada.shop",
    siteName: "Maikada",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Maikada | Modest Fashion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maikada | Modest Fashion",
    description: "Modesty meets elegance — premium modest wear for women.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-full flex-col bg-[#F7F3EE] text-[#1C1412]">
        <Providers>
          <Suspense
            fallback={
              <div className="h-16 border-b border-[#E8DFD8] bg-[#F7F3EE]" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <WelcomePopup />
          <FloatingContact />
          <Suspense fallback={null}>
            <Analytics />
          </Suspense>
          <CartCODPopup />
          <MobileBottomNav />
        </Providers>
      </body>
    </html>
  );
}