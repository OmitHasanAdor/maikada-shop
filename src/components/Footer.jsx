"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  FiMail,
  FiPhone,
  FiInstagram,
  FiFacebook,
  FiMapPin,
} from "react-icons/fi";
import { GiClothes } from "react-icons/gi";

const Footer = () => {
  // Avoid new Date() during prerender — static year is fine for copyright
  const year = 2026;

  return (
    <footer className="relative overflow-hidden border-t border-rose-100 bg-[#FBF8F1]">
      <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-rose-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-pink-200/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-rose-400 to-pink-500 shadow-md shadow-rose-200/50">
                <GiClothes className="text-lg text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Maikada</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500">
              Modest fashion for the modern woman — elegant burkhas, hijabs,
              niqabs and complete Islamic outfits.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <motion.a
                whileHover={{ y: -2 }}
                href="https://www.instagram.com/maikadaclothing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-white text-rose-400 shadow-sm transition hover:border-rose-200 hover:text-rose-500"
                aria-label="Instagram"
              >
                <FiInstagram className="h-4 w-4" />
              </motion.a>
              <motion.a
                whileHover={{ y: -2 }}
                href="https://www.facebook.com/maikadabd"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-white text-rose-400 shadow-sm transition hover:border-rose-200 hover:text-rose-500"
                aria-label="Facebook"
              >
                <FiFacebook className="h-4 w-4" />
              </motion.a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-800">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5">
              {[
                { name: "All Products", href: "/products" },
                { name: "Burkha", href: "/products?category=burkha" },
                { name: "Hijab", href: "/products?category=hijab" },
                { name: "Niqab", href: "/products?category=niqab" },
                { name: "Outfits", href: "/products?category=outfits" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-gray-500 transition hover:text-rose-500"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-800">
              Help
            </h3>
            <ul className="mt-4 space-y-2.5">
              {[
                { name: "Track Order", href: "/track-order" },
                { name: "Wishlist", href: "/wishlist" },
                { name: "Cart", href: "/cart" },
                { name: "Sign In", href: "/signin" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-gray-500 transition hover:text-rose-500"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-800">
              Contact
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href="tel:01880800580"
                  className="flex items-center gap-2.5 text-sm text-gray-500 transition hover:text-rose-500"
                >
                  <FiPhone className="h-4 w-4 shrink-0 text-rose-400" />
                  01880-800580
                </a>
              </li>
              <li>
                <a
                  href="mailto:maikada.shop@gmail.com"
                  className="flex items-center gap-2.5 text-sm text-gray-500 transition hover:text-rose-500"
                >
                  <FiMail className="h-4 w-4 shrink-0 text-rose-400" />
                  maikada.shop@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-500">
                <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>Bangladesh · Cash on Delivery available</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-rose-100 pt-6 sm:flex-row">
          <p className="text-xs text-gray-400">
            © {year} Maikada. All rights reserved.
          </p>
          <p className="text-xs text-gray-400">
            Modest fashion · Soft elegance · Made for you
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;