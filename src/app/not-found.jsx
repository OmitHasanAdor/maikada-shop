"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { FiHome, FiSearch } from "react-icons/fi";
import { GiClothes } from "react-icons/gi";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF8F1] px-4 py-12">
      {/* Glow */}
      <div className="pointer-events-none absolute left-1/4 top-10 h-56 w-56 rounded-full bg-rose-300/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-64 w-64 rounded-full bg-pink-300/30 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        {/* Floating dress icon */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto mb-2 flex h-24 w-24 items-center justify-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-rose-100 to-pink-100 shadow-inner">
            <GiClothes className="text-4xl text-rose-400" />
          </div>
        </motion.div>

        <motion.p
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-linear-to-r from-rose-400 to-pink-500 bg-clip-text text-7xl font-bold tracking-tighter text-transparent sm:text-8xl"
        >
          404
        </motion.p>

        <h1 className="mt-2 text-2xl font-bold text-gray-800 sm:text-3xl">
          Page not in the collection
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
          This page seems to have walked off the rack. Let&apos;s get you back
          to the latest hijabs, burkhas & modest outfits.
        </p>

        {/* Soft tags */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {["Hijab", "Burkha", "Niqab", "Outfits"].map((tag, i) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className="rounded-full border border-rose-100 bg-white/70 px-3 py-1 text-xs font-medium text-rose-400 shadow-sm backdrop-blur-sm"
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
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200/50"
            >
              <FiHome className="h-4 w-4" />
              Go Home
            </motion.span>
          </Link>
          <Link href="/products">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white/80 px-6 py-3 text-sm font-semibold text-rose-500 shadow-sm backdrop-blur-sm"
            >
              <FiSearch className="h-4 w-4" />
              Browse Collection
            </motion.span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}