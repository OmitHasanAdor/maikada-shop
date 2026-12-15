"use client";

import { useCallback, useEffect, useState } from "react";
import FeaturedProducts from "@/components/FeaturedProducts";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import { getFeatured } from "@/lib/api";

export default function FeaturedBlock() {
  const [products, setProducts] = useState(null); // null = loading

  const load = useCallback(() => {
    getFeatured()
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [load]);

  if (products === null) {
    return (
      <section className="relative overflow-hidden bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={4} />
        </div>
      </section>
    );
  }

  return <FeaturedProducts products={products} />;
}