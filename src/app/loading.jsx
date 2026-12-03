"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

export default function Loading() {
  const { lang } = useLanguage();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F3EE]">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-6">
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            boxShadow: [
              "0 0 0 0 rgba(92, 10, 10, 0.25)",
              "0 0 0 16px rgba(92, 10, 10, 0)",
              "0 0 0 0 rgba(92, 10, 10, 0)",
            ],
          }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-16 w-16 overflow-hidden rounded-2xl shadow-lg shadow-[#5C0A0A]/30"
        >
          <Image
            src="/logo.png"
            alt="Maikada"
            fill
            className="object-cover"
            sizes="64px"
            priority
          />
        </motion.div>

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
              className="w-1.5 rounded-full bg-gradient-to-t from-[#C9B896] to-[#5C0A0A]"
            />
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-sm font-medium tracking-wide text-[#5C0A0A]"
        >
          {lang === "bn"
            ? "এলিগ্যান্স সাজানো হচ্ছে..."
            : "Dressing up elegance..."}
        </motion.p>
      </div>
    </div>
  );
}