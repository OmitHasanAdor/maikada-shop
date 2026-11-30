"use client";

import { useState, useEffect } from "react";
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
    gradient: "from-rose-400/90 via-pink-400/80 to-rose-300/70",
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
    gradient: "from-pink-500/90 via-rose-400/80 to-fuchsia-300/70",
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
    gradient: "from-rose-500/90 via-pink-400/75 to-orange-200/60",
  },
];

const Banner = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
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
      {/* Soft ambient glow */}
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-pink-300/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white/60 shadow-xl shadow-rose-100/40 backdrop-blur-sm">
          <div className="grid min-h-[420px] grid-cols-1 lg:min-h-[480px] lg:grid-cols-2">
            {/* Text content */}
            <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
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

              {/* Dots */}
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
            <div className="relative hidden min-h-[280px] lg:block">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5 }}
                  className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`}
                />
              </AnimatePresence>

              {/* Decorative soft shapes (outfit vibe) */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ y: [0, -12, 0], rotate: [0, 2, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="h-48 w-36 rounded-[40%] border border-white/40 bg-white/20 shadow-2xl backdrop-blur-sm"
                />
                <motion.div
                  animate={{ y: [0, 10, 0], rotate: [0, -3, 0] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.4,
                  }}
                  className="absolute h-40 w-28 translate-x-16 rounded-[45%] border border-white/30 bg-white/15 backdrop-blur-sm"
                />
              </div>

              {/* Soft label */}
              <div className="absolute bottom-6 right-6 rounded-2xl border border-white/30 bg-white/20 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
                Maikada Collection
              </div>
            </div>
          </div>

          {/* Arrows */}
          <button
            type="button"
            onClick={() => go("prev")}
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-rose-100 bg-white/90 p-2.5 text-rose-400 shadow-md transition hover:bg-white hover:text-rose-500 sm:left-4"
            aria-label="Previous slide"
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go("next")}
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-rose-100 bg-white/90 p-2.5 text-rose-400 shadow-md transition hover:bg-white hover:text-rose-500 sm:right-4"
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