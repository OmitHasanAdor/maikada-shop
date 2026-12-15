const BASE = "https://www.maikada.shop";
const API = process.env.NEXT_PUBLIC_API_URL || "https://server.maikada.shop";

export default async function sitemap() {
  const staticRoutes = ["", "/products", "/contact", "/track-order"].map(
    (path) => ({
      url: `${BASE}${path}`,
      lastModified: new Date(),
      changeFrequency:
        path === "" || path === "/products" ? "daily" : "weekly",
      priority: path === "" ? 1 : 0.8,
    })
  );

  let productRoutes = [];
  try {
    const res = await fetch(`${API}/products`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const products = await res.json();
      productRoutes = (Array.isArray(products) ? products : [])
        .filter((p) => p.slug && p.isActive !== false)
        .map((p) => ({
          url: `${BASE}/products/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        }));
    }
  } catch {
    /* API fail → only static */
  }

  return [...staticRoutes, ...productRoutes];
}