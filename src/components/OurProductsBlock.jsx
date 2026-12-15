"use client";

import { useCallback, useEffect, useState } from "react";
import OurProducts from "@/components/OurProducts";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import { getProducts } from "@/lib/api";

export default function OurProductsBlock() {
  const [products, setProducts] = useState(null);

  const load = useCallback(() => {
    getProducts()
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
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={8} />
        </div>
      </section>
    );
  }

  return <OurProducts products={products} />;
}