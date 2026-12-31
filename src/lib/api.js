const BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://server.maikada.shop";

async function apiFetch(path, options = {}, retries = 2) {
  const url = path.startsWith("http") ? path : `${BASE}${path}`;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        cache: "no-store",
        headers: {
          Accept: "application/json",
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        if (res.status >= 500 && attempt < retries) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }
      return res;
    } catch (e) {
      lastError = e;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastError;
}

export async function getProducts(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await apiFetch(`/products${q ? `?${q}` : ""}`);
  return res.json();
}

export async function getProduct(idOrSlug) {
  const res = await fetch(`${BASE}/products/${idOrSlug}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getFeatured() {
  try {
    const res = await apiFetch("/products/featured");
    return res.json();
  } catch {
    return [];
  }
}

export async function getNewArrivals() {
  try {
    const res = await apiFetch("/products/new-arrivals");
    return res.json();
  } catch {
    return [];
  }
}

export async function getBestSellers() {
  try {
    const res = await apiFetch("/products/best-sellers");
    return res.json();
  } catch {
    return [];
  }
}

export async function getCategories() {
  try {
    const res = await apiFetch("/categories");
    return res.json();
  } catch {
    return [];
  }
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

export async function updateOrder(orderId, data) {
  const res = await fetch(`${BASE}/orders/${encodeURIComponent(orderId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update order");
  }
  return res.json();
}

export async function deleteOrder(orderId) {
  const res = await fetch(`${BASE}/orders/${orderId}`, {
    method: "DELETE",
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to delete order");
  }
  return res.json();
}

export async function sendOrderToCourier(orderId) {
  const res = await fetch(`${BASE}/orders/${orderId}/courier`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Courier push failed");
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

export async function validatePromo(code, subtotal) {
  const res = await fetch(`${BASE}/promo/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, subtotal }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Invalid code");
  return data;
}

export async function getReviews(productSlug) {
  if (!productSlug) return [];
  const q = new URLSearchParams({ productSlug }).toString();
  const res = await fetch(`${BASE}/reviews?${q}`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function getAdminReviews() {
  const res = await fetch(`${BASE}/admin/reviews`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed reviews");
  return res.json();
}

export async function createReview(body) {
  const res = await fetch(`${BASE}/admin/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed");
  return data;
}

export async function updateReview(id, body) {
  const res = await fetch(`${BASE}/admin/reviews/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Update failed");
  return res.json();
}

export async function deleteReview(id) {
  const res = await fetch(`${BASE}/admin/reviews/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Delete failed");
  return res.json();
}

export async function getAdminPromos() {
  const res = await fetch(`${BASE}/admin/promos`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed promos");
  return res.json();
}

export async function createPromo(body) {
  const res = await fetch(`${BASE}/admin/promos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed");
  return data;
}

export async function updatePromo(id, body) {
  const res = await fetch(`${BASE}/admin/promos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Update failed");
  return res.json();
}

export async function deletePromo(id) {
  const res = await fetch(`${BASE}/admin/promos/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Delete failed");
  return res.json();
}

