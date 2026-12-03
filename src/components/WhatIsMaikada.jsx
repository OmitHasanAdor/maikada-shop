"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

const WhatIsMaikada = () => {
  const { lang } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-[#F7F3EE] py-14 sm:py-20">
      <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-[#5C0A0A]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-0 h-64 w-64 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="relative mx-auto mb-5 h-14 w-14 overflow-hidden rounded-2xl shadow-lg shadow-[#5C0A0A]/25"
        >
          <Image
            src="/logo.png"
            alt="Maikada"
            fill
            className="object-cover"
            sizes="56px"
          />
        </motion.div>

        <h2 className="text-2xl font-bold text-[#1C1412] sm:text-3xl">
          {lang === "bn" ? "মাইকাদা কী?" : "What is Maikada?"}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#6B5E58] sm:text-base">
          {lang === "bn"
            ? "মাইকাদা একটি মডেস্ট ফ্যাশন বুটিক — যারা কভারেজের সাথে এলিগ্যান্স ভালোবাসেন তাদের জন্য। নরম হিজাব, মার্জিত বোরখা থেকে সম্পূর্ণ ইসলামিক আউটফিট — প্রতিটি পিস আরাম, কোয়ালিটি ফ্যাব্রিক ও শান্ত নারীত্বের জন্য বেছে নেওয়া।"
            : "Maikada is a modest fashion boutique for women who love elegance with coverage. From soft hijabs and refined burkhas to complete Islamic outfits — every piece is chosen for comfort, quality fabric, and a calm, feminine look."}
        </p>
      </div>
    </section>
  );
};

export default WhatIsMaikada;