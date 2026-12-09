import { Suspense } from "react";
import ProductsContent from "./ProductsContent";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";

// export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop | Maikada",
  description: "Browse modest fashion — burkha, hijab, niqab & outfits",
  openGraph: {
    title: "Shop | Maikada",
    description: "Browse modest fashion — burkha, hijab, niqab & outfits",
    type: "website",
  },
};

function ProductsFallback() {
  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-10 w-48 animate-pulse rounded-xl bg-[#E8DFD8]" />
        <ProductGridSkeleton count={8} />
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