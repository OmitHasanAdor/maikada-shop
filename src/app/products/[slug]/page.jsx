import { Suspense } from "react";
import { getProduct } from "@/lib/api";
import ProductDetailsLoader from "./ProductDetailsLoader";

export const dynamic = "force-dynamic";

function DetailsFallback() {
  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-3xl bg-[#C9B896]/20" />
        <div className="space-y-4">
          <div className="h-6 w-24 animate-pulse rounded bg-[#5C0A0A]/10" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#5C0A0A]/10" />
          <div className="h-8 w-32 animate-pulse rounded bg-[#C9B896]/20" />
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => null);
  if (!product) return { title: "Product | Maikada" };

  const name = product.name?.en || product.name || "Product";
  const description =
    product.description?.en ||
    product.description ||
    `Shop ${name} at Maikada — modest fashion collection.`;

  let image = "";
  if (product.colors?.[0]?.images?.length) {
    const imgs = product.colors[0].images;
    const front = imgs.find((im) => im?.angle === "front") || imgs[0];
    image = typeof front === "string" ? front : front?.url || "";
  } else if (product.images?.length) {
    const img = product.images[0];
    image = typeof img === "string" ? img : img?.url || "";
  } else if (typeof product.image === "string") {
    image = product.image;
  }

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

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;
  // null OK — never call notFound() here (causes intermittent 404)
  const product = await getProduct(slug).catch(() => null);

  return (
    <Suspense fallback={<DetailsFallback />}>
      <ProductDetailsLoader slug={slug} initialProduct={product} />
    </Suspense>
  );
}