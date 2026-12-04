import { getProducts } from "@/lib/api";
import ProductsView from "./ProductsView";

export default async function ProductsContent({ searchParams }) {
  const params = await searchParams;

  const query = {};
  if (params?.category) query.category = params.category;
  if (params?.featured) query.featured = params.featured;
  if (params?.new) query.new = params.new;
  if (params?.bestseller) query.bestseller = params.bestseller;
  if (params?.search) query.search = params.search;
  if (params?.sort) query.sort = params.sort;

  const raw = await getProducts(query).catch(() => []);
  const products = Array.isArray(raw) ? raw : [];

  return <ProductsView products={products} params={params} />;
}