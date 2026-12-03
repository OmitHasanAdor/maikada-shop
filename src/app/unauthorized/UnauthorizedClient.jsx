"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { FiShield, FiHome, FiArrowLeft } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function UnauthorizedClient() {
  const { lang } = useLanguage();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F3EE] px-4 py-12">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        <motion.div
          initial={{ scale: 0.7, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 14 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] shadow-xl shadow-[#5C0A0A]/30"
        >
          <FiShield className="h-9 w-9 text-[#FAF7F2]" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight text-[#1C1412] sm:text-4xl">
          {lang === "bn" ? "অ্যাক্সেস সীমিত" : "Access Restricted"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6B5E58] sm:text-base">
          {lang === "bn"
            ? "এই এলাকা শুধু মাইকাদা অ্যাডমিনদের জন্য। আপনার এই পেজ দেখার অনুমতি নেই — তবে কালেকশন এখনও আপনার জন্য খোলা।"
            : "This area is only for Maikada admins. You don't have permission to view this page — but the collection is still open for you."}
        </p>

        <div className="mx-auto my-8 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-[#E8DFD8]" />
          <span className="relative h-6 w-6 overflow-hidden rounded-md">
            <Image
              src="/logo.png"
              alt=""
              fill
              className="object-cover"
              sizes="24px"
            />
          </span>
          <span className="h-px w-12 bg-[#E8DFD8]" />
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/25"
            >
              <FiHome className="h-4 w-4" />
              {lang === "bn" ? "শপে ফিরুন" : "Back to Shop"}
            </motion.span>
          </Link>
          <Link href="/signin">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8DFD8] bg-white/90 px-6 py-3 text-sm font-semibold text-[#5C0A0A] shadow-sm backdrop-blur-sm"
            >
              <FiArrowLeft className="h-4 w-4" />
              {lang === "bn" ? "সাইন ইন" : "Sign In"}
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}