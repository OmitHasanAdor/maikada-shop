import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import Providers from "@/components/Providers";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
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
  openGraph: {
    title: "Maikada | Modest Fashion",
    description: "Modesty meets elegance — premium modest wear for women.",
    type: "website",
    locale: "en_US",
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
          <Toaster
  position="top-center"
  toastOptions={{
    duration: 2500,
    style: {
      background: "#FFFCFA",
      color: "#1C1412",
      border: "1px solid #E8DFD8",
    },
    success: {
      iconTheme: { primary: "#5C0A0A", secondary: "#FAF7F2" },
    },
    error: {
      iconTheme: { primary: "#b54a4a", secondary: "#FAF7F2" },
    },
  }}
/>
        </Providers>
      </body>
    </html>
  );
}