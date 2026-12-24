"use client";

import { useEffect, useState } from "react";
import { getProduct } from "@/lib/api";
import ProductDetailsClient from "./ProductDetailsClient";
import Link from "next/link";

export default function ProductDetailsLoader({ slug, initialProduct }) {
  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (initialProduct) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      for (let i = 0; i < 3; i++) {
        const p = await getProduct(slug);
        if (cancelled) return;
        if (p) {
          setProduct(p);
          setLoading(false);
          return;
        }
        await new Promise((r) => setTimeout(r, 500 * (i + 1)));
      }
      if (!cancelled) {
        setFailed(true);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, initialProduct]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-3xl bg-[#C9B896]/20" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-[#E8DFD8]" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-[#E8DFD8]" />
        </div>
      </div>
    );
  }

  if (failed || !product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
        <p className="text-[#1C1412]">Product not found</p>
        <Link href="/products" className="mt-4 text-sm text-[#5C0A0A] underline">
          Back to shop
        </Link>
      </div>
    );
  }

  return <ProductDetailsClient product={product} />;
}