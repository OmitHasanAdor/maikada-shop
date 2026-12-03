"use client";

import { motion } from "motion/react";
import { FiTruck, FiShield, FiHeart, FiPackage } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const points = [
  {
    icon: FiHeart,
    title: { en: "Modest by design", bn: "মডেস্ট ডিজাইন" },
    text: {
      en: "Every piece respects coverage without losing style.",
      bn: "প্রতিটি পিসে কভারেজের সাথে স্টাইল বজায় থাকে।",
    },
  },
  {
    icon: FiPackage,
    title: { en: "Quality fabrics", bn: "কোয়ালিটি ফ্যাব্রিক" },
    text: {
      en: "Soft nida, chiffon, crepe & jersey selected for daily comfort.",
      bn: "দৈনন্দিন আরামের জন্য নরম নিদা, শিফন, ক্রেপ ও জার্সি।",
    },
  },
  {
    icon: FiTruck,
    title: { en: "Cash on Delivery", bn: "ক্যাশ অন ডেলিভারি" },
    text: {
      en: "Order easily — pay when your parcel arrives.",
      bn: "সহজে অর্ডার করুন — পার্সেল পেয়ে টাকা দিন।",
    },
  },
  {
    icon: FiShield,
    title: { en: "Careful packing", bn: "যত্নসহ প্যাকিং" },
    text: {
      en: "Neat packing so your outfit reaches you ready to wear.",
      bn: "পরিচ্ছন্ন প্যাকিং — পোশাক পরার উপযোগী অবস্থায় পৌঁছায়।",
    },
  },
];

const WhyMaikada = () => {
  const { lang, t } = useLanguage();

  return (
    <section className="bg-[#FFFCFA] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9B896]">
            {lang === "bn" ? "কেন আমরা" : "Why us"}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#1C1412] sm:text-3xl">
            {lang === "bn" ? "কেন মাইকাদা?" : "Why Maikada?"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((item, i) => (
            <motion.div
              key={item.title.en}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-[#E8DFD8] bg-[#F7F3EE]/80 p-5 text-center shadow-sm"
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/25">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#1C1412]">
                {t(item.title)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B5E58]">
                {t(item.text)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyMaikada;