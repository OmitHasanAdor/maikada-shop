import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import ProductDetailsClient from "./ProductDetailsClient";

function DetailsFallback() {
  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2">
        <div className="aspect-3/4 animate-pulse rounded-3xl bg-[#C9B896]/20" />
        <div className="space-y-4">
          <div className="h-6 w-24 animate-pulse rounded bg-[#5C0A0A]/10" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#5C0A0A]/10" />
          <div className="h-8 w-32 animate-pulse rounded bg-[#C9B896]/20" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetailsContent({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  return <ProductDetailsClient product={product} />;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => null);
  if (!product) return { title: "Product | Maikada" };

  const name = product.name?.en || "Product";
  const description =
    product.description?.en ||
    `Shop ${name} at Maikada — modest fashion collection.`;
  const image = product.images?.[0] || product.image;

  return {
    title: `${name} | Maikada`,
    description,
    openGraph: {
      title: `${name} | Maikada`,
      description,
      type: "website",
      images: image ? [{ url: image, alt: name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | Maikada`,
      description,
      images: image ? [image] : [],
    },
  };
}

export default function ProductDetailsPage({ params }) {
  return (
    <Suspense fallback={<DetailsFallback />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}