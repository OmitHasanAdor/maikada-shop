
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FiMail,
  FiPhone,
  FiInstagram,
  FiFacebook,
  FiMapPin,
} from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const Footer = () => {
  const { lang, t } = useLanguage();
  const year = 2026;

  const shopLinks = [
    {
      name: { en: "All Products", bn: "সব প্রোডাক্ট" },
      href: "/products",
    },
    {
      name: { en: "Burkha", bn: "বোরখা" },
      href: "/products?category=burkha",
    },
    {
      name: { en: "Hijab", bn: "হিজাব" },
      href: "/products?category=hijab",
    },
    {
      name: { en: "Niqab", bn: "নিকাব" },
      href: "/products?category=niqab",
    },
    {
      name: { en: "Outfits", bn: "আউটফিট" },
      href: "/products?category=outfits",
    },
  ];

  const helpLinks = [
    {
      name: { en: "Track Order", bn: "অর্ডার ট্র্যাক" },
      href: "/track-order",
    },
    {
      name: { en: "Wishlist", bn: "উইশলিস্ট" },
      href: "/wishlist",
    },
    {
      name: { en: "Cart", bn: "কার্ট" },
      href: "/cart",
    },
    {
      name: { en: "Sign In", bn: "সাইন ইন" },
      href: "/signin",
    },
  ];

  const tagline = {
    en: "Modest fashion for the modern woman — elegant burkhas, hijabs, niqabs and complete Islamic outfits.",
    bn: "আধুনিক নারীর জন্য মডেস্ট ফ্যাশন — এলিগ্যান্ট বোরখা, হিজাব, নিকাব ও সম্পূর্ণ ইসলামিক আউটফিট।",
  };

  const location = {
    en: "Bangladesh · Cash on Delivery available",
    bn: "বাংলাদেশ · ক্যাশ অন ডেলিভারি উপলব্ধ",
  };

  const rights = {
    en: `© ${year} Maikada. All rights reserved.`,
    bn: `© ${year} মাইকাদা। সর্বস্বত্ব সংরক্ষিত।`,
  };

  const slogan = {
    en: "Modest fashion · Soft elegance · Made for you",
    bn: "মডেস্ট ফ্যাশন · নরম এলিগ্যান্স · আপনার জন্য",
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-gradient-to-r from-[#5C0A0A] to-[#7A1212]">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-[#C9B896]/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-[#F5F0E8]/10 blur-3xl" />

      {/* Footer Content */}
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">

            <Link href="/" className="inline-flex items-center gap-2.5">

              <span className="relative h-10 w-10 overflow-hidden rounded-xl border border-white/20 shadow-md shadow-black/20">
                <Image
                  src="/logo.png"
                  alt="Maikada"
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </span>

              <span className="text-xl font-bold text-[#FAF7F2]">
                Maikada
              </span>

            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#F0E6E4]/80">
              {t(tagline)}
            </p>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-3">

              <motion.a
                whileHover={{ y: -3 }}
                href="https://www.instagram.com/maikadaclothing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#F5F0E8] shadow-sm backdrop-blur-sm transition hover:border-[#D8BC8C] hover:bg-[#F5F0E8] hover:text-[#5C0A0A]"
                aria-label="Instagram"
              >
                <FiInstagram className="h-4 w-4" />
              </motion.a>

              <motion.a
                whileHover={{ y: -3 }}
                href="https://www.facebook.com/maikadabd"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#F5F0E8] shadow-sm backdrop-blur-sm transition hover:border-[#D8BC8C] hover:bg-[#F5F0E8] hover:text-[#5C0A0A]"
                aria-label="Facebook"
              >
                <FiFacebook className="h-4 w-4" />
              </motion.a>

            </div>
          </div>

          {/* Shop */}
          <div>

            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D8BC8C]">
              {lang === "bn" ? "শপ" : "Shop"}
            </h3>

            <ul className="mt-4 space-y-2.5">

              {shopLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#F0E6E4]/80 transition duration-200 hover:translate-x-1 hover:text-[#D8BC8C]"
                  >
                    {t(item.name)}
                  </Link>
                </li>
              ))}

            </ul>
          </div>

          {/* Help */}
          <div>

            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D8BC8C]">
              {lang === "bn" ? "সহায়তা" : "Help"}
            </h3>

            <ul className="mt-4 space-y-2.5">

              {helpLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#F0E6E4]/80 transition duration-200 hover:translate-x-1 hover:text-[#D8BC8C]"
                  >
                    {t(item.name)}
                  </Link>
                </li>
              ))}

            </ul>
          </div>

          {/* Contact */}
          <div>

            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D8BC8C]">
              {lang === "bn" ? "যোগাযোগ" : "Contact"}
            </h3>

            <ul className="mt-4 space-y-3">

              <li>
                <a
                  href="tel:01880800580"
                  className="flex items-center gap-2.5 text-sm text-[#F0E6E4]/80 transition hover:text-[#D8BC8C]"
                >
                  <FiPhone className="h-4 w-4 shrink-0 text-[#D8BC8C]" />
                  01880-800580
                </a>
              </li>

              <li>
                <a
                  href="mailto:maikada.shop@gmail.com"
                  className="flex items-center gap-2.5 text-sm text-[#F0E6E4]/80 transition hover:text-[#D8BC8C]"
                >
                  <FiMail className="h-4 w-4 shrink-0 text-[#D8BC8C]" />
                  maikada.shop@gmail.com
                </a>
              </li>

              <li className="flex items-start gap-2.5 text-sm text-[#F0E6E4]/80">
                <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D8BC8C]" />
                <span>{t(location)}</span>
              </li>

            </ul>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 sm:flex-row">

          <p className="text-xs text-[#F0E6E4]/60">
            {t(rights)}
          </p>

          <p className="text-xs text-[#D8BC8C]/90">
            {t(slogan)}
          </p>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
