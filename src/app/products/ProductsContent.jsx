import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/api";

export default async function ProductsContent({ searchParams }) {
  const params = await searchParams;

  const query = {};
  if (params?.category) query.category = params.category;
  if (params?.featured) query.featured = params.featured;
  if (params?.new) query.new = params.new;
  if (params?.bestseller) query.bestseller = params.bestseller;
  if (params?.search) query.search = params.search;
  if (params?.sort) query.sort = params.sort;

  const products = await getProducts(query).catch(() => []);

  const title = params?.search
  ? `Search: “${params.search}”`
  : params?.category
    ? String(params.category).charAt(0).toUpperCase() +
      String(params.category).slice(1)
    : "All Products";

  const filters = [
    { label: "All", href: "/products" },
    { label: "Burkha", href: "/products?category=burkha" },
    { label: "Hijab", href: "/products?category=hijab" },
    { label: "Niqab", href: "/products?category=niqab" },
    { label: "Outfits", href: "/products?category=outfits" },
  ];

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
              Collection
            </p>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {products.length} product{products.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            {filters.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                className="rounded-full border border-rose-100 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-rose-300 hover:text-rose-500"
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-rose-100 bg-white py-20 text-center">
            <p className="text-gray-500">No products found.</p>
            <Link
              href="/products"
              className="mt-3 inline-block text-sm text-rose-500 hover:underline"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id || p.slug} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}