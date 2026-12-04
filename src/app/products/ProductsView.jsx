"use client";

import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORY_BN = {
  burkha: "বোরকা",
  hijab: "হিজাব",
  niqab: "নিকাব",
  outfits: "আউটফিট",
};

export default function ProductsView({ products = [], params }) {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const list = Array.isArray(products) ? products : [];
  const count = list.length;

  const activeCategory = params?.category?.toLowerCase();

  const title = params?.search
    ? `${isBn ? "সার্চ" : "Search"}: “${params.search}”`
    : params?.category
      ? isBn
        ? CATEGORY_BN[activeCategory] ||
          String(params.category).charAt(0).toUpperCase() +
            String(params.category).slice(1)
        : String(params.category).charAt(0).toUpperCase() +
          String(params.category).slice(1)
      : isBn
        ? "সব পণ্য"
        : "All Products";

  const filters = [
    { label: isBn ? "সব" : "All", href: "/products", key: null },
    { label: isBn ? "বোরকা" : "Burkha", href: "/products?category=burkha", key: "burkha" },
    { label: isBn ? "হিজাব" : "Hijab", href: "/products?category=hijab", key: "hijab" },
    { label: isBn ? "নিকাব" : "Niqab", href: "/products?category=niqab", key: "niqab" },
    { label: isBn ? "আউটফিট" : "Outfits", href: "/products?category=outfits", key: "outfits" },
  ];

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9B896]">
              {isBn ? "কালেকশন" : "Collection"}
            </p>
            <h1 className="text-2xl font-bold text-[#5C0A0A] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[#6B5E58]">
              {isBn
                ? `${count}টি পণ্য`
                : `${count} product${count !== 1 ? "s" : ""}`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            {filters.map((f) => {
              const isActive = f.key
                ? activeCategory === f.key
                : !activeCategory;
              return (
                <Link
                  key={f.href}
                  href={f.href}
                  className={
                    isActive
                      ? "rounded-full border border-[#5C0A0A] bg-[#5C0A0A] px-3 py-1.5 text-xs font-medium text-[#FAF7F2] transition"
                      : "rounded-full border border-[#C9B896]/40 bg-white px-3 py-1.5 text-xs font-medium text-[#6B5E58] transition hover:border-[#C9B896] hover:text-[#5C0A0A]"
                  }
                >
                  {f.label}
                </Link>
              );
            })}
          </div>
        </div>

        {count === 0 ? (
          <div className="rounded-2xl border border-[#C9B896]/40 bg-white py-20 text-center">
            <p className="text-[#6B5E58]">
              {isBn ? "কোনো পণ্য পাওয়া যায়নি।" : "No products found."}
            </p>
            <Link
              href="/products"
              className="mt-3 inline-block text-sm font-medium text-[#5C0A0A] hover:text-[#7A1212] hover:underline"
            >
              {isBn ? "ফিল্টার মুছুন" : "Clear filters"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => (
              <ProductCard key={p._id || p.slug} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}