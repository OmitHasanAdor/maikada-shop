"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { FiAlertTriangle, FiRefreshCw, FiHome } from "react-icons/fi";
import { GiClothes } from "react-icons/gi";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("Maikada error:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF8F1] px-4 py-12">
      {/* Glow */}
      <div className="pointer-events-none absolute -left-16 top-16 h-64 w-64 rounded-full bg-rose-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-12 h-72 w-72 rounded-full bg-pink-300/30 blur-3xl" />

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
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-rose-400 to-pink-500 shadow-xl shadow-rose-200/60"
        >
          <FiAlertTriangle className="h-9 w-9 text-white" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight text-gray-800 sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500 sm:text-base">
          A small stitch came loose on our side. You can try again, or return to
          the boutique while we fix it.
        </p>

        {error?.digest && (
          <p className="mt-3 font-mono text-xs text-rose-300">
            Error ID: {error.digest}
          </p>
        )}

        <div className="mx-auto my-8 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-rose-200" />
          <GiClothes className="text-rose-300" />
          <span className="h-px w-10 bg-rose-200" />
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200/50"
          >
            <FiRefreshCw className="h-4 w-4" />
            Try Again
          </motion.button>

          <Link href="/">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white/80 px-6 py-3 text-sm font-semibold text-rose-500 shadow-sm backdrop-blur-sm"
            >
              <FiHome className="h-4 w-4" />
              Back to Shop
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}