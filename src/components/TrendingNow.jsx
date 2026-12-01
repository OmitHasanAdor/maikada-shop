"use client";

import Link from "next/link";
import { motion } from "motion/react";
import ProductCard from "./ProductCard";

const TrendingNow = ({ products = [] }) => {
  if (!products.length) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-rose-400 to-pink-500 py-12 sm:py-16">
      {/* soft glow */}
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Handpicked
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Trending Now
            </h2>
          </div>
          <Link
            href="/products?new=true"
            className="text-sm font-medium text-white/90 underline-offset-2 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 4).map((p, i) => (
            <motion.div
              key={p._id || p.slug}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingNow;