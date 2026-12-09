"use client";

import Link from "next/link";
import { motion } from "motion/react";
import ProductCard from "./ProductCard";
import { useLanguage } from "@/context/LanguageContext";

const OurProducts = ({ products = [] }) => {
  const { lang } = useLanguage();

  if (!products.length) return null;

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9B896]">
              {lang === "bn" ? "কালেকশন" : "Collection"}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#1C1412] sm:text-3xl">
              {lang === "bn" ? "আমাদের পণ্য" : "Our Products"}
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#5C0A0A] hover:underline"
          >
            {lang === "bn" ? "সব দেখুন" : "View all"}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 8).map((p, i) => (
            <motion.div
              key={p._id || p.slug}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurProducts;