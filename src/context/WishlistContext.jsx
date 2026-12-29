"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackAddToWishlist } from "@/lib/analytics";

const WishlistContext = createContext(null);
const WISH_KEY = "maikada_wishlist";

function getWishPrice(product) {
  const p = product?.pricing || product;
  const regular =
    Number(p?.regularPrice) ||
    Number(product?.regularPrice) ||
    Number(product?.price) ||
    0;
  const discount =
    Number(p?.discountPrice) || Number(product?.discountPrice) || 0;
  if (discount > 0 && (regular === 0 || discount < regular)) return discount;
  return regular;
}

function getWishImage(product) {
  if (Array.isArray(product?.colors) && product.colors.length) {
    const imgs = product.colors[0].images || [];
    const front = imgs.find((im) => im?.angle === "front") || imgs[0];
    if (front) return typeof front === "string" ? front : front.url || "";
  }
  if (Array.isArray(product?.images) && product.images.length) {
    const img = product.images[0];
    return typeof img === "string" ? img : img?.url || "";
  }
  if (typeof product?.image === "string") return product.image;
  return "";
}

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setWishlist(readStorage(WISH_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeStorage(WISH_KEY, wishlist);
  }, [wishlist, ready]);

  const isInWishlist = (product) => {
    const id = product._id || product.slug;
    return wishlist.some((i) => i.id === id);
  };

  const toggleWishlist = (product) => {
    const id = product._id || product.slug;
    const exists = wishlist.some((i) => i.id === id);

    if (exists) {
      setWishlist((prev) => prev.filter((i) => i.id !== id));
      return;
    }

    const price = getWishPrice(product);
    const image = getWishImage(product);

    setWishlist((prev) => [
      ...prev,
      {
        id,
        slug: product.slug,
        name: product.name?.en || product.name || "Product",
        price,
        image,
        category: product.category || "",
      },
    ]);

    try {
      trackAddToWishlist(product);
    } catch {
      /* analytics optional */
    }
  };

  const removeFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((i) => i.id !== id));
  };

  const clearWishlist = () => setWishlist([]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        ready,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        totalWish: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}