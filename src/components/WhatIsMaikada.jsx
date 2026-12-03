
"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

const WhatIsMaikada = () => {
  const { lang } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-14 sm:py-20">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-[#D8BC8C]/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-12 bottom-0 h-64 w-64 rounded-full bg-[#F5F0E8]/10 blur-3xl" />

      {/* Content */}
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative mx-auto mb-5 h-14 w-14 overflow-hidden rounded-2xl border border-white/20 shadow-lg shadow-black/20"
        >
          <Image
            src="/logo.png"
            alt="Maikada"
            fill
            className="object-cover"
            sizes="56px"
          />
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ y: 15, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-2xl font-bold text-[#FAF7F2] sm:text-3xl"
        >
          {lang === "bn" ? "মাইকাদা কী?" : "What is Maikada?"}
        </motion.h2>

        {/* Decorative Divider */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          whileInView={{ width: 56, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-4 h-1 rounded-full bg-[#D8BC8C]"
        />

        {/* Description */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-5 text-sm leading-relaxed text-[#F0E6E4]/90 sm:text-base sm:leading-8"
        >
          {lang === "bn"
            ? "মাইকাদা একটি মডেস্ট ফ্যাশন বুটিক — যারা কভারেজের সাথে এলিগ্যান্স ভালোবাসেন তাদের জন্য। নরম হিজাব, মার্জিত বোরখা থেকে সম্পূর্ণ ইসলামিক আউটফিট — প্রতিটি পিস আরাম, কোয়ালিটি ফ্যাব্রিক ও শান্ত নারীত্বের জন্য বেছে নেওয়া।"
            : "Maikada is a modest fashion boutique for women who love elegance with coverage. From soft hijabs and refined burkhas to complete Islamic outfits — every piece is chosen for comfort, quality fabric, and a calm, feminine look."}
        </motion.p>

      </div>
    </section>
  );
};

export default WhatIsMaikada;
