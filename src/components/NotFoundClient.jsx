"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { FiHome, FiSearch } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function NotFoundClient() {
  const { lang } = useLanguage();

  const tags =
    lang === "bn"
      ? ["হিজাব", "বোরখা", "নিকাব", "আউটফিট"]
      : ["Hijab", "Burkha", "Niqab", "Outfits"];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F3EE] px-4 py-12">
      <div className="pointer-events-none absolute left-1/4 top-10 h-56 w-56 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-64 w-64 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="relative mx-auto mb-2 h-20 w-20 overflow-hidden rounded-full shadow-lg shadow-[#5C0A0A]/20"
        >
          <Image
            src="/logo.png"
            alt="Maikada"
            fill
            className="object-cover"
            sizes="80px"
          />
        </motion.div>

        <motion.p
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-[#5C0A0A] to-[#C9B896] bg-clip-text text-7xl font-bold tracking-tighter text-transparent sm:text-8xl"
        >
          404
        </motion.p>

        <h1 className="mt-2 text-2xl font-bold text-[#1C1412] sm:text-3xl">
          {lang === "bn"
            ? "পেজটি কালেকশনে নেই"
            : "Page not in the collection"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#6B5E58]">
          {lang === "bn"
            ? "এই পেজটি র‍্যাক থেকে হারিয়ে গেছে মনে হচ্ছে। চলুন আবার হিজাব, বোরখা ও মডেস্ট আউটফিটের দিকে ফিরে যাই।"
            : "This page seems to have walked off the rack. Let's get you back to the latest hijabs, burkhas & modest outfits."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {tags.map((tag, i) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className="rounded-full border border-[#E8DFD8] bg-white/80 px-3 py-1 text-xs font-medium text-[#5C0A0A] shadow-sm backdrop-blur-sm"
            >
              {tag}
            </motion.span>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/25"
            >
              <FiHome className="h-4 w-4" />
              {lang === "bn" ? "হোমে যান" : "Go Home"}
            </motion.span>
          </Link>
          <Link href="/products">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8DFD8] bg-white/90 px-6 py-3 text-sm font-semibold text-[#5C0A0A] shadow-sm backdrop-blur-sm"
            >
              <FiSearch className="h-4 w-4" />
              {lang === "bn" ? "কালেকশন দেখুন" : "Browse Collection"}
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}