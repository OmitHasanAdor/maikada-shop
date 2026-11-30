"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";

const fallback = [
  {
    slug: "burkha",
    name: { en: "Burkha" },
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSj9Gggk6Ft0uhGLgNwTxz1j692swXwHTLt4Kizu_AitQ&s=10",
  },
  {
    slug: "hijab",
    name: { en: "Hijab" },
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEaLcY7w46StlDc_zOaZQTbGO6Ge8kv9dr2g5WAdW_MA&s=10",
  },
  {
    slug: "niqab",
    name: { en: "Niqab" },
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKaiRtUqOdObOgy5ouOiOQFji0XBQO70I6SluoqNO-yw&s",
  },
  {
    slug: "outfits",
    name: { en: "Outfits" },
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQ8Wx7JbXZSLSvqQV1lLK-FBb8XUzxdVilAxGFWmhzyA&s=10",
  },
  {
    slug: "accessories",
    name: { en: "Accessories" },
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSc-8bDE4Na77o3Q7eZNfb1B-r9hBdHCMLpnCpn3_lkmg&s=10",
  },
];

const ShopByCategory = ({ categories = [] }) => {
  const list = categories.length ? categories : fallback;

  return (
    <section className="bg-[#FBF8F1] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
            Explore
          </p>
          <h2 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
            Shop by Category
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
          {list.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                href={`/products?category=${cat.slug}`}
                className="group block overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-rose-50">
                  <Image
                    src={cat.image}
                    alt={cat.name?.en || cat.slug}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-110"
                    sizes="20vw"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
                  <p className="absolute bottom-3 left-0 right-0 text-center text-sm font-semibold text-white">
                    {cat.name?.en || cat.slug}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByCategory;