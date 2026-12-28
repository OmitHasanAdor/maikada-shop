"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProduct } from "@/lib/api";
import ProductDetailsClient from "./ProductDetailsClient";

const MAX_TRIES = 4;

export default function ProductDetailsLoader({ slug, initialProduct }) {
  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // Always try client fetch (fixes cold server / first-load miss)
      // If we already have initialProduct, show it and refresh in background
      if (!initialProduct) setLoading(true);
      setFailed(false);

      for (let i = 0; i < MAX_TRIES; i++) {
        try {
          const p = await getProduct(slug);
          if (cancelled) return;
          if (p) {
            setProduct(p);
            setLoading(false);
            setFailed(false);
            return;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }

      if (cancelled) return;
      // only fail if we never had data
      if (!product && !initialProduct) {
        setFailed(true);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading && !product) {
    return (
      <div className="min-h-screen bg-[#F7F3EE]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-3xl bg-[#C9B896]/20" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#E8DFD8]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#E8DFD8]" />
            <div className="h-10 w-40 animate-pulse rounded bg-[#E8DFD8]" />
          </div>
        </div>
      </div>
    );
  }

  if (failed || !product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center bg-[#F7F3EE] px-4">
        <p className="text-lg font-semibold text-[#1C1412]">
          Product not found
        </p>
        <p className="mt-2 max-w-sm text-center text-sm text-[#6B5E58]">
          Server may be waking up. Try again in a moment.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2]"
          >
            Retry
          </button>
          <Link
            href="/products"
            className="rounded-xl border border-[#E8DFD8] bg-white px-5 py-2.5 text-sm font-semibold text-[#5C0A0A]"
          >
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  return <ProductDetailsClient product={product} />;
}