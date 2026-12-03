"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { FiAlertTriangle, FiRefreshCw, FiHome } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function Error({ error, reset }) {
  const { lang } = useLanguage();

  useEffect(() => {
    console.error("Maikada error:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F3EE] px-4 py-12">
      <div className="pointer-events-none absolute -left-16 top-16 h-64 w-64 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-12 h-72 w-72 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        <motion.div
          initial={{ rotate: -12, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 160 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] shadow-xl shadow-[#5C0A0A]/30"
        >
          <FiAlertTriangle className="h-9 w-9 text-[#FAF7F2]" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight text-[#1C1412] sm:text-4xl">
          {lang === "bn" ? "কিছু একটা ভুল হয়েছে" : "Something went wrong"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6B5E58] sm:text-base">
          {lang === "bn"
            ? "আমাদের দিকে একটু সমস্যা হয়েছে। আবার চেষ্টা করুন, অথবা বুটিকে ফিরে যান — আমরা ঠিক করে নিচ্ছি।"
            : "A small stitch came loose on our side. You can try again, or return to the boutique while we fix it."}
        </p>

        {error?.digest && (
          <p className="mt-3 font-mono text-xs text-[#C9B896]">
            Error ID: {error.digest}
          </p>
        )}

        <div className="mx-auto my-8 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-[#E8DFD8]" />
          <span className="relative h-6 w-6 overflow-hidden rounded-md">
            <Image
              src="/logo.png"
              alt=""
              fill
              className="object-cover"
              sizes="24px"
            />
          </span>
          <span className="h-px w-10 bg-[#E8DFD8]" />
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/25"
          >
            <FiRefreshCw className="h-4 w-4" />
            {lang === "bn" ? "আবার চেষ্টা" : "Try Again"}
          </motion.button>

          <Link href="/">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8DFD8] bg-white/90 px-6 py-3 text-sm font-semibold text-[#5C0A0A] shadow-sm backdrop-blur-sm"
            >
              <FiHome className="h-4 w-4" />
              {lang === "bn" ? "শপে ফিরুন" : "Back to Shop"}
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}