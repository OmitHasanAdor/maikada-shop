"use client";

import Link from "next/link";
import { motion } from "motion/react";
import ProductCard from "./ProductCard";

const FeaturedProducts = ({ products = [] }) => {
  if (!products.length) return null;

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
              Handpicked
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
              Featured
            </h2>
          </div>
          <Link
            href="/products?featured=true"
            className="text-sm font-medium text-rose-500 hover:underline"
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

export default FeaturedProducts;