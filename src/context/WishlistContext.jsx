"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";

const WishlistContext = createContext(null);
const WISH_KEY = "maikada_wishlist";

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
    setWishlist((prev) => {
      if (prev.some((i) => i.id === id)) {
        return prev.filter((i) => i.id !== id);
      }

      const price =
        product.discountPrice > 0
          ? product.discountPrice
          : product.regularPrice;

      const image =
        typeof product.images?.[0] === "string"
          ? product.images[0]
          : product.images?.[0]?.url || "";

      return [
        ...prev,
        {
          id,
          slug: product.slug,
          name: product.name?.en || product.name || "Product",
          price,
          image,
          category: product.category || "",
        },
      ];
    });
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