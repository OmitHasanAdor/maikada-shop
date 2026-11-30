import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import ProductDetailsClient from "./ProductDetailsClient";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product | Maikada" };
  return {
    title: `${product.name?.en || "Product"} | Maikada`,
    description: product.description?.en,
  };
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  return <ProductDetailsClient product={product} />;
}