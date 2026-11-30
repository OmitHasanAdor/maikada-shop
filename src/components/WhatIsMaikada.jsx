"use client";

import { motion } from "motion/react";
import { GiClothes } from "react-icons/gi";

const WhatIsMaikada = () => {
  return (
    <section className="relative overflow-hidden bg-[#FBF8F1] py-14 sm:py-20">
      <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-rose-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-0 h-64 w-64 rounded-full bg-pink-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-pink-500 shadow-lg shadow-rose-200/50"
        >
          <GiClothes className="text-2xl text-white" />
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
          What is Maikada?
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-gray-500 sm:text-base">
          Maikada is a modest fashion boutique for women who love elegance with
          coverage. From soft hijabs and refined burkhas to complete Islamic
          outfits — every piece is chosen for comfort, quality fabric, and a
          calm, feminine look.
        </p>
      </div>
    </section>
  );
};

export default WhatIsMaikada;