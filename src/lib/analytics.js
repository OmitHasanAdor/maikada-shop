export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || "";
export const TIKTOK_PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "";

function fbq(...args) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  try {
    window.fbq(...args);
  } catch {
    /* ignore */
  }
}

function gtag(...args) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  try {
    window.gtag(...args);
  } catch {
    /* ignore */
  }
}

function ttqTrack(event, props = {}) {
  if (typeof window === "undefined") return;
  const ttq = window.ttq;
  if (!ttq || typeof ttq.track !== "function") return;
  try {
    ttq.track(event, props);
  } catch {
    /* ignore */
  }
}

export function productPayload(product, extra = {}) {
  const id = product?._id || product?.id || product?.slug || "";
  const name = product?.name?.en || product?.name || "";
  const price =
    Number(extra.price) ||
    Number(product?.pricing?.discountPrice) ||
    Number(product?.discountPrice) ||
    Number(product?.pricing?.regularPrice) ||
    Number(product?.regularPrice) ||
    0;

  return {
    content_ids: [String(id)],
    content_name: name,
    content_type: "product",
    content_category: product?.category || "",
    value: price,
    currency: "BDT",
    ...extra,
  };
}

export function trackViewContent(product) {
  const p = productPayload(product);
  fbq("track", "ViewContent", p);
  gtag("event", "view_item", {
    currency: "BDT",
    value: p.value,
    items: [
      {
        item_id: p.content_ids[0],
        item_name: p.content_name,
        item_category: p.content_category,
        price: p.value,
      },
    ],
  });
  ttqTrack("ViewContent", {
    contents: [
      {
        content_id: p.content_ids[0],
        content_type: "product",
        content_name: p.content_name,
      },
    ],
    value: p.value,
    currency: "BDT",
  });
}

export function trackAddToCart(product, extra = {}) {
  const p = productPayload(product, extra);
  const qty = Number(extra.qty) || 1;
  const lineValue = p.value * qty;

  fbq("track", "AddToCart", { ...p, value: lineValue });
  gtag("event", "add_to_cart", {
    currency: "BDT",
    value: lineValue,
    items: [
      {
        item_id: p.content_ids[0],
        item_name: p.content_name,
        item_category: p.content_category,
        price: p.value,
        quantity: qty,
      },
    ],
  });
  ttqTrack("AddToCart", {
    contents: [
      {
        content_id: p.content_ids[0],
        content_type: "product",
        content_name: p.content_name,
        quantity: qty,
        price: p.value,
      },
    ],
    value: lineValue,
    currency: "BDT",
  });
}

export function trackAddToWishlist(product) {
  const p = productPayload(product);
  fbq("track", "AddToWishlist", p);
  gtag("event", "add_to_wishlist", {
    currency: "BDT",
    value: p.value,
    items: [
      {
        item_id: p.content_ids[0],
        item_name: p.content_name,
        item_category: p.content_category,
        price: p.value,
      },
    ],
  });
  ttqTrack("AddToWishlist", {
    contents: [
      {
        content_id: p.content_ids[0],
        content_type: "product",
        content_name: p.content_name,
      },
    ],
    value: p.value,
    currency: "BDT",
  });
}

export function trackInitiateCheckout({ value, items, numItems }) {
  fbq("track", "InitiateCheckout", {
    value,
    currency: "BDT",
    num_items: numItems,
    content_ids: (items || []).map((i) => String(i.id)),
    contents: (items || []).map((i) => ({
      id: String(i.id),
      quantity: i.qty,
      item_price: i.price,
    })),
  });
  gtag("event", "begin_checkout", {
    currency: "BDT",
    value,
    items: (items || []).map((i) => ({
      item_id: String(i.id),
      item_name: i.name,
      price: i.price,
      quantity: i.qty,
    })),
  });
  ttqTrack("InitiateCheckout", {
    contents: (items || []).map((i) => ({
      content_id: String(i.id),
      content_type: "product",
      content_name: i.name,
      quantity: i.qty,
      price: i.price,
    })),
    value: Number(value) || 0,
    currency: "BDT",
  });
}

/** eventID purchase_${orderId} = Meta CAPI event_id (dedupe) */
export function trackPurchase({ orderId, value, items }) {
  const eventId = `purchase_${orderId}`;
  const val = Number(value) || 0;

  fbq(
    "track",
    "Purchase",
    {
      value: val,
      currency: "BDT",
      content_ids: (items || []).map((i) =>
        String(i.productId || i.id || "")
      ),
      contents: (items || []).map((i) => ({
        id: String(i.productId || i.id || ""),
        quantity: i.qty,
        item_price: i.price,
      })),
      content_type: "product",
      order_id: String(orderId || ""),
    },
    { eventID: eventId }
  );

  gtag("event", "purchase", {
    transaction_id: String(orderId || ""),
    currency: "BDT",
    value: val,
    items: (items || []).map((i) => ({
      item_id: String(i.productId || i.id || ""),
      item_name: i.name,
      price: i.price,
      quantity: i.qty,
    })),
  });

  ttqTrack("CompletePayment", {
    contents: (items || []).map((i) => ({
      content_id: String(i.productId || i.id || ""),
      content_type: "product",
      content_name: i.name,
      quantity: i.qty,
      price: i.price,
    })),
    value: val,
    currency: "BDT",
  });
}

export function trackSearch(searchTerm) {
  fbq("track", "Search", { search_string: searchTerm });
  gtag("event", "search", { search_term: searchTerm });
  ttqTrack("Search", { query: String(searchTerm || "") });
}