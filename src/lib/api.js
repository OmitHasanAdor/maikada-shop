const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function getProducts(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/products${q ? `?${q}` : ""}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function getProduct(idOrSlug) {
  const res = await fetch(`${BASE}/products/${idOrSlug}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getCategories() {
  const res = await fetch(`${BASE}/categories`, { next: { revalidate: 120 } });
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function getFeatured() {
  const res = await fetch(`${BASE}/products/featured`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getNewArrivals() {
  const res = await fetch(`${BASE}/products/new-arrivals`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getBestSellers() {
  const res = await fetch(`${BASE}/products/best-sellers`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return [];
  return res.json();
}




export async function placeOrder(payload) {
  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to place order");
  }
  return res.json();
}

export async function getOrderById(orderId) {
  const res = await fetch(
    `${BASE}/orders/${encodeURIComponent(orderId)}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch order");
  return res.json();
}


export async function getAdminStats() {
  const res = await fetch(`${BASE}/admin/stats`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load stats");
  return res.json();
}

export async function getOrders() {
  const res = await fetch(`${BASE}/orders`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load orders");
  return res.json();
}

export async function updateOrderStatus(orderId, status) {
  const res = await fetch(
    `${BASE}/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update status");
  }
  return res.json();
}

export async function createProduct(data) {
  const res = await fetch(`${BASE}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to create product");
  }
  return res.json();
}

export async function updateProduct(id, data) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update product");
  }
  return res.json();
}

export async function deleteProduct(id) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to delete product");
  }
  return res.json();
}

/** Effective selling price (supports pricing{} + legacy flat fields) */
export function getPrice(product) {
  if (!product) return 0;
  const p = product.pricing || product;
  const regular = Number(p.regularPrice ?? product.regularPrice) || 0;
  const discount = Number(p.discountPrice ?? product.discountPrice) || 0;
  if (discount > 0 && (regular === 0 || discount < regular)) return discount;
  return regular || Number(product.price) || 0;
}

export function getRegularPrice(product) {
  if (!product) return 0;
  const p = product.pricing || product;
  return (
    Number(p.regularPrice ?? product.regularPrice) ||
    Number(product.price) ||
    0
  );
}

export function hasDiscount(product) {
  if (!product) return false;
  const regular = getRegularPrice(product);
  const price = getPrice(product);
  return price > 0 && regular > price;
}

/** Primary image: colors[0] front → legacy images[0] */
export function getPrimaryImage(product) {
  if (!product) return "";

  if (Array.isArray(product.colors) && product.colors.length > 0) {
    const c = product.colors[0];
    const imgs = c.images || [];
    const front = imgs.find((im) => im?.angle === "front") || imgs[0];
    if (front) {
      return typeof front === "string" ? front : front.url || "";
    }
  }

  if (Array.isArray(product.images) && product.images.length > 0) {
    const img = product.images[0];
    return typeof img === "string" ? img : img?.url || "";
  }

  if (typeof product.image === "string") return product.image;

  return "";
}

/** Optional: total stock across color variants */
export function getTotalStock(product) {
  if (!product) return 0;
  if (Array.isArray(product.colors) && product.colors.length > 0) {
    return product.colors.reduce(
      (sum, c) => sum + (Number(c.stock) || 0),
      0
    );
  }
  return Number(product.stock) || 0;
}