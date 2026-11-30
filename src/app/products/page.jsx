import { Suspense } from "react";
import ProductsContent from "./ProductsContent";

export const metadata = {
  title: "Shop | Maikada",
  description: "Browse modest fashion — burkha, hijab, niqab & outfits",
};

function ProductsFallback() {
  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-16 w-48 animate-pulse rounded-xl bg-rose-100/60" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-3/4 animate-pulse rounded-2xl bg-rose-100/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}