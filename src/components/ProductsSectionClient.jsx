"use client";

import { useEffect, useState } from "react";
import FeaturedProducts from "@/components/FeaturedProducts";
import OurProducts from "@/components/OurProducts";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import { getFeatured, getProducts } from "@/lib/api";

export default function ProductsSectionClient({
  initialFeatured = [],
  initialProducts = [],
}) {
  const [featured, setFeatured] = useState(initialFeatured);
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(
    !initialFeatured?.length && !initialProducts?.length
  );

  useEffect(() => {
    let cancelled = false;

    // সার্ভারে ডেটা থাকলে আর fetch লাগে না
    if (initialFeatured?.length && initialProducts?.length) {
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const [f, p] = await Promise.all([
          getFeatured().catch(() => []),
          getProducts().catch(() => []),
        ]);
        if (!cancelled) {
          if (f?.length) setFeatured(f);
          if (p?.length) setProducts(p);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialFeatured, initialProducts]);

  if (loading && !featured.length && !products.length) {
    return (
      <>
        <div className="bg-white py-12">
          <div className="mx-auto max-w-7xl px-4">
            <ProductGridSkeleton count={4} />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <FeaturedProducts products={featured} />
      <OurProducts products={products} />
    </>
  );
}