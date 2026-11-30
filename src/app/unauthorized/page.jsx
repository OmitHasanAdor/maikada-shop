"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { FiShield, FiHome, FiArrowLeft } from "react-icons/fi";
import { GiClothes } from "react-icons/gi";

export default function UnauthorizedPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF8F1] px-4 py-12">
      {/* Glow */}
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-rose-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-pink-300/30 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0.7, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 14 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-rose-400 to-pink-500 shadow-xl shadow-rose-200/60"
        >
          <FiShield className="h-9 w-9 text-white" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight text-gray-800 sm:text-4xl">
          Access Restricted
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500 sm:text-base">
          This area is only for Maikada admins. You don&apos;t have permission to
          view this page — but the collection is still open for you.
        </p>

        {/* Soft decorative line */}
        <div className="mx-auto my-8 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-rose-200" />
          <GiClothes className="text-rose-300" />
          <span className="h-px w-12 bg-rose-200" />
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200/50"
            >
              <FiHome className="h-4 w-4" />
              Back to Shop
            </motion.span>
          </Link>
          <Link href="/signin">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white/80 px-6 py-3 text-sm font-semibold text-rose-500 shadow-sm backdrop-blur-sm"
            >
              <FiArrowLeft className="h-4 w-4" />
              Sign In
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}