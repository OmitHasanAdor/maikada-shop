"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiStar } from "react-icons/fi";
import { getReviews } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

export default function ProductReviews({ productSlug }) {
  const { lang } = useLanguage();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productSlug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await getReviews(productSlug);
        if (!cancelled) setList(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setList([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productSlug]);

  if (loading) {
    return (
      <div className="mt-12 border-t border-[#E8DFD8] pt-10">
        <div className="h-6 w-40 animate-pulse rounded bg-[#E8DFD8]" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl bg-[#E8DFD8]/60"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!list.length) return null;

  return (
    <section className="mt-12 border-t border-[#E8DFD8] pt-10">
      <h2 className="text-lg font-bold text-[#1C1412] sm:text-xl">
        {lang === "bn" ? "কাস্টমার রিভিউ" : "Customer Reviews"}{" "}
        <span className="text-sm font-normal text-[#6B5E58]">
          ({list.length})
        </span>
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => (
          <article
            key={r._id}
            className="overflow-hidden rounded-2xl border border-[#E8DFD8] bg-white shadow-sm"
          >
            <div className="flex items-center gap-2 border-b border-[#E8DFD8] bg-[#5C0A0A] px-3 py-2">
              <div className="flex text-[#C9B896]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < (r.rating || 5) ? "fill-current" : "opacity-30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-[#FAF7F2]">
                {lang === "bn" ? "কাস্টমার রিভিউ" : "Customer Review"}
              </span>
            </div>

            {r.images?.[0] && (
              <div className="relative aspect-[3/4] bg-[#F0E6E4]">
                <Image
                  src={r.images[0]}
                  alt=""
                  fill
                  className="object-contain"
                  sizes="(max-width: 640px) 100vw, 33vw"
                  unoptimized
                />
              </div>
            )}

            <div className="p-3">
              <p className="text-xs font-semibold text-[#1C1412]">
                {r.customerName || "Customer"}
              </p>
              {r.text ? (
                <p className="mt-1 text-xs leading-relaxed text-[#6B5E58]">
                  {r.text}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}