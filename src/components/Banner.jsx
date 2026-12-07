"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
} from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const slides = [
  {
    id: 1,
    title: { en: "Elegant Burkhas", bn: "এলিগ্যান্ট বোরখা" },
    subtitle: {
      en: "Soft layers, modest grace",
      bn: "নরম লেয়ার, মডেস্ট সৌন্দর্য",
    },
    description: {
      en: "Discover premium burkhas crafted for comfort and timeless elegance — perfect for every day and special occasions.",
      bn: "আরাম ও কালজয়ী এলিগ্যান্সের জন্য তৈরি প্রিমিয়াম বোরখা — দৈনন্দিন ও বিশেষ মুহূর্তের জন্য।",
    },
    cta: { en: "Shop Burkha", bn: "বোরখা দেখুন" },
    href: "/products?category=burkha",
    badge: { en: "New Arrival", bn: "নিউ অ্যারাইভাল" },
    productImg: "/white-burkha.png",
    rose: "/white-rose.png",
  },
  {
    id: 2,
    title: {
      en: "Premium Hijab Collection",
      bn: "প্রিমিয়াম হিজাব কালেকশন",
    },
    subtitle: {
      en: "Flow, color & confidence",
      bn: "নরম ফ্যাব্রিক, রঙ ও কমফোর্ট",
    },
    description: {
      en: "Lightweight fabrics in soft ivory and warm tones — style your look with Maikada hijabs.",
      bn: "হালকা ফ্যাব্রিক ও নরম টোন — মাইকাদার হিজাব দিয়ে নিজের লুক সাজান।",
    },
    cta: { en: "Shop Hijab", bn: "হিজাব দেখুন" },
    href: "/products?category=hijab",
    badge: { en: "Best Seller", bn: "বেস্ট সেলার" },
    productImg: "/pink-hijab.png",
    rose: "/pink-rose.png",
  },
  {
    id: 3,
    title: {
      en: "Complete Islamic Outfits",
      bn: "সম্পূর্ণ ইসলামিক আউটফিট",
    },
    subtitle: {
      en: "One set, full elegance",
      bn: "এক সেটে পূর্ণ এলিগ্যান্স",
    },
    description: {
      en: "Coordinated modest outfits designed for modern women who love refined, covered style.",
      bn: "আধুনিক নারীদের জন্য মার্জিত ও মডেস্ট কো-অর্ডিনেটেড আউটফিট।",
    },
    cta: { en: "Shop Outfits", bn: "আউটফিট দেখুন" },
    href: "/products?category=outfits",
    badge: { en: "Featured", bn: "ফিচার্ড" },
    productImg: "/black-outfit.png",
    rose: "/black-rose.png",
  },
];

const roseLayout = [
  {
    className: "left-[8%] top-[12%] h-28 w-28 sm:h-32 sm:w-32",
    z: 20,
    rotate: -18,
    float: { y: [0, -10, 0], duration: 4.2 },
  },
  {
    className: "right-[6%] top-[22%] h-20 w-20 sm:h-24 sm:w-24 opacity-90",
    z: 5,
    rotate: 22,
    float: { y: [0, 8, 0], duration: 3.6 },
  },
  {
    className: "left-[4%] bottom-[18%] h-24 w-24 sm:h-28 sm:w-28 opacity-85",
    z: 5,
    rotate: 12,
    float: { y: [0, -7, 0], duration: 5 },
  },
  {
    className: "right-[10%] bottom-[12%] h-32 w-32 sm:h-36 sm:w-36",
    z: 25,
    rotate: -8,
    float: { y: [0, 9, 0], duration: 4.5 },
  },
  {
    className:
      "left-[28%] top-[6%] h-16 w-16 opacity-70 sm:h-[4.5rem] sm:w-[4.5rem]",
    z: 6,
    rotate: 30,
    float: { y: [0, -6, 0], duration: 3.8 },
  },
  {
    className: "right-[22%] bottom-[28%] h-14 w-14 opacity-60",
    z: 4,
    rotate: -25,
    float: { y: [0, 5, 0], duration: 4.8 },
  },
];

const mobileRoses = [
  { className: "absolute -left-1 top-6 z-0 h-14 w-14 opacity-80", rotate: -12 },
  { className: "absolute -right-2 bottom-10 z-0 h-16 w-16 opacity-75", rotate: 18 },
  { className: "absolute right-8 top-2 z-0 h-10 w-10 opacity-60", rotate: 8 },
];

const Banner = () => {
  const [index, setIndex] = useState(0);
  const { t, lang } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const go = (dir) => {
    setIndex((prev) =>
      dir === "next"
        ? (prev + 1) % slides.length
        : (prev - 1 + slides.length) % slides.length
    );
  };

  const slide = slides[index];

  return (
    <section className="relative overflow-hidden bg-[#F7F3EE]">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-[#C9B896]/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-[#7A1212] bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] shadow-xl shadow-[#5C0A0A]/20">
          <div className="grid min-h-[420px] grid-cols-1 lg:min-h-[520px] lg:grid-cols-2">
            {/* Text */}
            <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${slide.id}-${lang}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                >
                  <span className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#FAF7F2] backdrop-blur-sm">
                    {t(slide.badge)}
                  </span>
                  <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[#D8BC8C]">
                    {t(slide.subtitle)}
                  </p>
                  <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#FAF7F2] sm:text-4xl lg:text-5xl">
                    {t(slide.title)}
                  </h1>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F0E6E4] sm:text-base">
                    {t(slide.description)}
                  </p>
                  <Link href={slide.href} className="mt-8 inline-flex">
                    <motion.span
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#F5F0E8] px-6 py-3 text-sm font-semibold text-[#5C0A0A] shadow-lg shadow-black/20 transition-colors hover:bg-white"
                    >
                      {t(slide.cta)}
                      <FiArrowRight className="h-4 w-4" />
                    </motion.span>
                  </Link>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex items-center gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === index
                        ? "w-8 bg-[#D8BC8C]"
                        : "w-2 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Desktop visual */}
            <div className="relative hidden min-h-[360px] overflow-hidden lg:block">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, scale: 0.96, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 1.03, x: -16 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 bg-gradient-to-br from-[#5C0A0A] via-[#6B1010] to-[#7A1212]"
                >
                  {roseLayout
                    .filter((r) => r.z < 15)
                    .map((r, i) => (
                      <motion.div
                        key={`back-${slide.id}-${i}`}
                        className={`absolute ${r.className}`}
                        style={{ zIndex: r.z }}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: r.float.y,
                          rotate: [r.rotate, r.rotate + 6, r.rotate],
                        }}
                        transition={{
                          opacity: { duration: 0.4 },
                          scale: { duration: 0.45 },
                          y: {
                            duration: r.float.duration,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                          rotate: {
                            duration: r.float.duration + 0.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }}
                      >
                        <Image
                          src={slide.rose}
                          alt=""
                          fill
                          className="object-contain drop-shadow-md"
                          sizes="140px"
                        />
                      </motion.div>
                    ))}

                  <motion.div
                    className="absolute inset-0 z-10 flex items-center justify-center px-6 py-8"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08, duration: 0.5 }}
                  >
                    <div className="relative h-[90%] w-full max-w-[340px]">
                      <Image
                        src={slide.productImg}
                        alt={t(slide.title)}
                        fill
                        priority
                        className="object-contain drop-shadow-2xl"
                        sizes="340px"
                      />
                    </div>
                  </motion.div>

                  {roseLayout
                    .filter((r) => r.z >= 15)
                    .map((r, i) => (
                      <motion.div
                        key={`front-${slide.id}-${i}`}
                        className={`absolute ${r.className}`}
                        style={{ zIndex: r.z }}
                        initial={{ opacity: 0, scale: 0.75 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: r.float.y,
                          rotate: [r.rotate, r.rotate - 5, r.rotate],
                        }}
                        transition={{
                          opacity: { duration: 0.45, delay: 0.12 },
                          scale: { duration: 0.45, delay: 0.12 },
                          y: {
                            duration: r.float.duration,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                          rotate: {
                            duration: r.float.duration + 1,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }}
                      >
                        <Image
                          src={slide.rose}
                          alt=""
                          fill
                          className="object-contain drop-shadow-lg"
                          sizes="160px"
                        />
                      </motion.div>
                    ))}

                  <div className="absolute bottom-5 right-5 z-30 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-[#FAF7F2] backdrop-blur-md">
                    {lang === "bn" ? "মাইকাদা কালেকশন" : "Maikada Collection"}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

          {/* Mobile visual + animated roses */}
<div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-gradient-to-b from-[#6B1010] to-[#7A1212] lg:hidden">
  <AnimatePresence mode="wait">
    <motion.div
      key={slide.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative h-64 w-full max-w-[280px]"
    >
      {/* Rose 1 — back, left */}
      <motion.div
        className="absolute -left-1 top-4 z-0 h-14 w-14"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: 0.85,
          scale: 1,
          y: [0, -8, 0],
          rotate: [-12, -6, -12],
        }}
        transition={{
          opacity: { duration: 0.4 },
          scale: { duration: 0.4 },
          y: { duration: 3.8, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Image
          src={slide.rose}
          alt=""
          fill
          className="object-contain drop-shadow-md"
          sizes="56px"
        />
      </motion.div>

      {/* Rose 2 — back, right */}
      <motion.div
        className="absolute -right-2 bottom-8 z-0 h-16 w-16"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: 0.8,
          scale: 1,
          y: [0, 7, 0],
          rotate: [16, 22, 16],
        }}
        transition={{
          opacity: { duration: 0.45, delay: 0.08 },
          scale: { duration: 0.45, delay: 0.08 },
          y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 4.6, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Image
          src={slide.rose}
          alt=""
          fill
          className="object-contain drop-shadow-md"
          sizes="64px"
        />
      </motion.div>

      {/* Rose 3 — small, top-right, behind product slightly */}
      <motion.div
        className="absolute right-8 top-1 z-[5] h-11 w-11"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{
          opacity: 0.7,
          scale: 1,
          y: [0, -5, 0],
          rotate: [8, 14, 8],
        }}
        transition={{
          opacity: { duration: 0.4, delay: 0.12 },
          scale: { duration: 0.4, delay: 0.12 },
          y: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Image
          src={slide.rose}
          alt=""
          fill
          className="object-contain drop-shadow-md"
          sizes="44px"
        />
      </motion.div>

      {/* Product */}
      <motion.div
        className="relative z-10 mx-auto h-64 w-52"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
      >
        <Image
          src={slide.productImg}
          alt={t(slide.title)}
          fill
          className="object-contain drop-shadow-2xl"
          sizes="208px"
          priority
        />
      </motion.div>
    </motion.div>
  </AnimatePresence>
</div>
          </div>

          <button
            type="button"
            onClick={() => go("prev")}
            className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-2.5 text-[#FAF7F2] shadow-md backdrop-blur-md transition hover:bg-white hover:text-[#5C0A0A] sm:left-4"
            aria-label="Previous slide"
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go("next")}
            className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-2.5 text-[#FAF7F2] shadow-md backdrop-blur-md transition hover:bg-white hover:text-[#5C0A0A] sm:right-4"
            aria-label="Next slide"
          >
            <FiChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Banner;