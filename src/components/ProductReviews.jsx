"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { FiStar, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { getReviews } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

export default function ProductReviews({ productSlug }) {
  const { lang } = useLanguage();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => {
    if (!productSlug) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getReviews(productSlug);
        if (!cancelled) {
          setList(Array.isArray(data) ? data : []);
          setIndex(0);
        }
      } catch (e) {
        if (!cancelled) {
          setList([]);
          setError(e?.message || "Failed");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productSlug]);

  const useSlider = list.length > 3;

  const scrollTo = (i) => {
    const next = Math.max(0, Math.min(i, list.length - 1));
    setIndex(next);
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[next];
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
    }
  };

  if (!productSlug) return null;

  if (loading) {
    return (
      <div className="mt-12 border-t border-[#E8DFD8] pt-10">
        <div className="h-6 w-40 animate-pulse rounded bg-[#E8DFD8]" />
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[3/4] animate-pulse rounded-xl bg-[#E8DFD8]/70"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || list.length === 0) {
    return (
      <div className="mt-12 border-t border-[#E8DFD8] pt-10">
        <h2 className="text-lg font-bold text-[#1C1412]">
          {lang === "bn" ? "কাস্টমার রিভিউ" : "Customer Reviews"}
        </h2>
        <p className="mt-2 text-sm text-[#6B5E58]">
          {error
            ? error
            : lang === "bn"
              ? "এখনো কোনো রিভিউ নেই।"
              : "No reviews yet."}
        </p>
      </div>
    );
  }

  return (
    <section className="mt-12 border-t border-[#E8DFD8] pt-10">
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 className="text-lg font-bold text-[#1C1412] sm:text-xl">
          {lang === "bn" ? "কাস্টমার রিভিউ" : "Customer Reviews"}{" "}
          <span className="text-sm font-normal text-[#6B5E58]">
            ({list.length})
          </span>
        </h2>

        {useSlider && (
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={() => scrollTo(index - 1)}
              disabled={index <= 0}
              aria-label="Previous"
              className="rounded-full border border-[#E8DFD8] bg-white p-1.5 text-[#5C0A0A] disabled:opacity-40"
            >
              <FiChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo(index + 1)}
              disabled={index >= list.length - 1}
              aria-label="Next"
              className="rounded-full border border-[#E8DFD8] bg-white p-1.5 text-[#5C0A0A] disabled:opacity-40"
            >
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {useSlider ? (
        <>
          <div
            ref={trackRef}
            className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1 sm:gap-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {list.map((r) => (
              <div
                key={r._id || `${r.customerName}-${r.createdAt}`}
                className="w-[30%] min-w-[30%] shrink-0 snap-start sm:w-[calc(50%-0.4rem)] sm:min-w-[calc(50%-0.4rem)] lg:w-[calc(33.333%-0.5rem)] lg:min-w-0"
              >
                <ReviewCard r={r} lang={lang} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-center gap-1">
            {list.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Review ${i + 1}`}
                onClick={() => scrollTo(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-4 bg-[#5C0A0A]" : "w-1.5 bg-[#C9B896]/70"
                }`}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4">
          {list.map((r) => (
            <ReviewCard
              key={r._id || `${r.customerName}-${r.createdAt}`}
              r={r}
              lang={lang}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ReviewCard({ r, lang }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E8DFD8] bg-white shadow-sm">
      <div className="flex items-center justify-center gap-0.5 border-b border-[#E8DFD8] bg-[#5C0A0A] px-1 py-1 sm:justify-start sm:gap-1.5 sm:px-2 sm:py-1.5">
        <div className="flex text-[#C9B896]">
          {Array.from({ length: 5 }).map((_, i) => (
            <FiStar
              key={i}
              className={`h-2 w-2 sm:h-3 sm:w-3 ${
                i < (Number(r.rating) || 5) ? "fill-current" : "opacity-30"
              }`}
            />
          ))}
        </div>
        <span className="hidden text-[10px] font-semibold text-[#FAF7F2] sm:inline">
          {lang === "bn" ? "রিভিউ" : "Review"}
        </span>
      </div>

      {r.images?.[0] ? (
        <div className="relative aspect-[3/4] bg-[#F0E6E4]">
          <Image
            src={r.images[0]}
            alt=""
            fill
            className="object-contain"
            sizes="30vw"
            unoptimized
          />
        </div>
      ) : null}

      <div className="p-1.5 sm:p-2.5">
        <p className="truncate text-[10px] font-semibold text-[#1C1412] sm:text-xs">
          {r.customerName || "Customer"}
        </p>
        {r.text ? (
          <p className="mt-0.5 line-clamp-3 text-[9px] leading-snug text-[#6B5E58] sm:text-[11px]">
            {r.text}
          </p>
        ) : null}
      </div>
    </article>
  );
}