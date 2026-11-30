"use client";

import { motion } from "motion/react";
import { GiClothes } from "react-icons/gi";

export default function Loading() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF8F1]">
      {/* Glow orbs */}
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-rose-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-pink-300/30 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Soft pulsing logo */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            boxShadow: [
              "0 0 0 0 rgba(251, 113, 133, 0.3)",
              "0 0 0 16px rgba(251, 113, 133, 0)",
              "0 0 0 0 rgba(251, 113, 133, 0)",
            ],
          }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-rose-400 to-pink-500 shadow-lg shadow-rose-300/50"
        >
          <GiClothes className="text-2xl text-white" />
        </motion.div>

        {/* Elegant fabric-like loader bars */}
        <div className="flex items-end gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              animate={{ height: ["12px", "28px", "12px"] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: i * 0.12,
                ease: "easeInOut",
              }}
              className="w-1.5 rounded-full bg-linear-to-t from-rose-300 to-pink-500"
            />
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-sm font-medium tracking-wide text-rose-400"
        >
          Dressing up elegance...
        </motion.p>
      </div>
    </div>
  );
}