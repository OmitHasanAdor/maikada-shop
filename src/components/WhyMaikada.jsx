"use client";

import { motion } from "motion/react";
import { FiTruck, FiShield, FiHeart, FiPackage } from "react-icons/fi";

const points = [
  {
    icon: FiHeart,
    title: "Modest by design",
    text: "Every piece respects coverage without losing style.",
  },
  {
    icon: FiPackage,
    title: "Quality fabrics",
    text: "Soft nida, chiffon, crepe & jersey selected for daily comfort.",
  },
  {
    icon: FiTruck,
    title: "Cash on Delivery",
    text: "Order easily — pay when your parcel arrives.",
  },
  {
    icon: FiShield,
    title: "Careful packing",
    text: "Neat packing so your outfit reaches you ready to wear.",
  },
];

const WhyMaikada = () => {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
            Why us
          </p>
          <h2 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
            Why Maikada?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-rose-100 bg-[#FBF8F1]/80 p-5 text-center shadow-sm"
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-rose-400 to-pink-500 text-white shadow-md shadow-rose-200/40">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyMaikada;