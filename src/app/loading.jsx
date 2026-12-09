
"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

export default function Loading() {
  const { lang } = useLanguage();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F3EE]">

      {/* Background Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.55, 0.3],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-[#5C0A0A]/10 blur-[100px]"
      />

      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-[#C9B896]/30 blur-[100px]"
      />

      {/* Decorative Rings */}
      <div className="absolute h-72 w-72 rounded-full border border-[#C9B896]/30" />
      <div className="absolute h-60 w-60 rounded-full border border-[#5C0A0A]/10" />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center">

        {/* Logo Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative flex h-28 w-28 items-center justify-center"
        >
          {/* Rotating Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-dashed border-[#C9B896]"
          />

          {/* Outer Ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-2 rounded-full border border-[#5C0A0A]/20"
          />

          {/* Logo */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative h-16 w-16 overflow-hidden rounded-2xl shadow-xl shadow-[#5C0A0A]/20"
          >
            <Image
              src="/logo.png"
              alt="Maikada"
              fill
              priority
              sizes="64px"
              className="object-cover"
            />
          </motion.div>

          {/* Decorative Dots */}
          <motion.span
            animate={{ rotate: 360 }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -right-1 top-5 h-2.5 w-2.5 rounded-full bg-[#C9B896] shadow-md"
          />

          <motion.span
            animate={{ rotate: -360 }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -bottom-1 left-8 h-2 w-2 rounded-full bg-[#5C0A0A]/50"
          />
        </motion.div>

        {/* Brand Name */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="mt-8 text-center"
        >
          <h1 className="font-serif text-3xl tracking-[0.22em] text-[#5C0A0A]">
            MAIKADA
          </h1>

          <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.35em] text-[#A18B69]">
            Elegance in Every Detail
          </p>
        </motion.div>

        {/* Animated Progress */}
        <div className="mt-9 h-[2px] w-36 overflow-hidden rounded-full bg-[#C9B896]/30">
          <motion.div
            animate={{ x: ["-100%", "250%"] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#C9B896] via-[#5C0A0A] to-[#C9B896]"
          />
        </div>

        {/* Loading Text */}
        <motion.p
          key={lang}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-5 text-xs font-medium tracking-wide text-[#5C0A0A]/70"
        >
          {lang === "bn"
            ? "আপনার জন্য সৌন্দর্য প্রস্তুত হচ্ছে..."
            : "Preparing something beautiful for you..."}
        </motion.p>

      </div>
    </div>
  );
}
