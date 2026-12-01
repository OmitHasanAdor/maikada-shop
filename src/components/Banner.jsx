"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { FiChevronLeft, FiChevronRight, FiArrowRight } from "react-icons/fi";

const slides = [
  {
    id: 1,
    title: "Elegant Burkhas",
    subtitle: "Soft layers, modest grace",
    description:
      "Discover premium burkhas crafted for comfort and timeless elegance — perfect for every day and special occasions.",
    cta: "Shop Burkha",
    href: "/products?category=burkha",
    badge: "New Arrival",
    productImg: "/white-burkha.png",
    rose: "/white-rose.png",
    bg: "from-rose-50 via-pink-50/80 to-white",
  },
  {
    id: 2,
    title: "Premium Hijab Collection",
    subtitle: "Flow, color & confidence",
    description:
      "Lightweight fabrics in soft blush, ivory and rose tones — style your look with Maikada hijabs.",
    cta: "Shop Hijab",
    href: "/products?category=hijab",
    badge: "Best Seller",
    productImg: "/pink-hijab.png",
    rose: "/pink-rose.png",
    bg: "from-pink-100 via-rose-50 to-pink-50",
  },
  {
    id: 3,
    title: "Complete Islamic Outfits",
    subtitle: "One set, full elegance",
    description:
      "Coordinated modest outfits designed for modern women who love refined, covered style.",
    cta: "Shop Outfits",
    href: "/products?category=outfits",
    badge: "Featured",
    productImg: "/black-outfit.png",
    rose: "/black-rose.png",
    bg: "from-stone-100 via-rose-50/50 to-neutral-50",
  },
];

/* Bigger roses, close to product — not corner-stuck */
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
    className: "left-[28%] top-[6%] h-16 w-16 sm:h-18 sm:w-18 opacity-70",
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

const Banner = () => {
  const [index, setIndex] = useState(0);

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
    <section className="relative overflow-hidden bg-[#FBF8F1]">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-pink-300/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white/70 shadow-xl shadow-rose-100/40 backdrop-blur-sm">
          <div className="grid min-h-[420px] grid-cols-1 lg:min-h-[520px] lg:grid-cols-2">
            {/* Text */}
            <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                >
                  <span className="mb-4 inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold tracking-wide text-rose-500">
                    {slide.badge}
                  </span>
                  <p className="mb-2 text-sm font-medium uppercase tracking-widest text-rose-400">
                    {slide.subtitle}
                  </p>
                  <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-800 sm:text-4xl lg:text-5xl">
                    {slide.title}
                  </h1>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-500 sm:text-base">
                    {slide.description}
                  </p>
                  <Link href={slide.href} className="mt-8 inline-flex">
                    <motion.span
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200/50"
                    >
                      {slide.cta}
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
                        ? "w-8 bg-gradient-to-r from-rose-400 to-pink-500"
                        : "w-2 bg-rose-200 hover:bg-rose-300"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Visual panel */}
            <div className="relative hidden min-h-[360px] overflow-hidden lg:block">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, scale: 0.96, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 1.03, x: -16 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute inset-0 bg-gradient-to-br ${slide.bg}`}
                >
                  {/* Roses behind product */}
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

                  {/* Product — larger, centered */}
                  <motion.div
                    className="absolute inset-0 z-10 flex items-center justify-center px-6 py-8"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08, duration: 0.5 }}
                  >
                    <div className="relative h-[90%] w-full max-w-[340px]">
                      <Image
                        src={slide.productImg}
                        alt={slide.title}
                        fill
                        priority
                        className="object-contain drop-shadow-2xl"
                        sizes="340px"
                      />
                    </div>
                  </motion.div>

                  {/* Roses in front */}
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

                  <div className="absolute bottom-5 right-5 z-30 rounded-2xl border border-white/50 bg-white/45 px-4 py-2 text-xs font-medium text-gray-700 backdrop-blur-md">
                    Maikada Collection
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Mobile */}
            <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-gradient-to-b from-rose-50 to-white lg:hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative h-64 w-52"
                >
                  <Image
                    src={slide.productImg}
                    alt={slide.title}
                    fill
                    className="object-contain drop-shadow-lg"
                    sizes="208px"
                    priority
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <button
            type="button"
            onClick={() => go("prev")}
            className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-rose-100 bg-white/90 p-2.5 text-rose-400 shadow-md transition hover:bg-white hover:text-rose-500 sm:left-4"
            aria-label="Previous slide"
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go("next")}
            className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-rose-100 bg-white/90 p-2.5 text-rose-400 shadow-md transition hover:bg-white hover:text-rose-500 sm:right-4"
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