"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackAddToCart } from "@/lib/analytics";

const CartContext = createContext(null);
const CART_KEY = "maikada_cart";

function sameLine(i, id, size, color, chest, withHijab, hijabSize = "") {
  return (
    i.id === id &&
    i.size === size &&
    i.color === color &&
    (i.chest || "") === (chest || "") &&
    Boolean(i.withHijab) === Boolean(withHijab) &&
    (i.hijabSize || "") === (hijabSize || "")
  );
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
  const [cartPopupOpen, setCartPopupOpen] = useState(false);

  useEffect(() => {
    setCart(readStorage(CART_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeStorage(CART_KEY, cart);
  }, [cart, ready]);

  const openCartPopup = () => setCartPopupOpen(true);
  const closeCartPopup = () => setCartPopupOpen(false);

  const addToCart = (
    product,
    {
      size = "",
      color = "",
      qty = 1,
      chest = "",
      withHijab = false,
      hijabSize = "",
      openPopup = true,
    } = {}
  ) => {
    const id = product._id || product.slug;
    const chestKey = chest || "";
    const hijabKey = Boolean(withHijab);
    const hijabSizeKey = hijabKey ? hijabSize || "" : "";

    const hijabAddonPrice =
      Number(product.hijabAddonPrice) ||
      Number(product.pricing?.hijabAddonPrice) ||
      Number(
        product.hijabOptions?.options?.find((o) => o.value === "with-hijab")
          ?.additionalPrice
      ) ||
      0;

    const showHijab = Boolean(
      product.hijabOptional ||
        product.hijabOptions?.enabled ||
        hijabAddonPrice > 0
    );

    const p = product.pricing || product;
    let base =
      Number(p.discountPrice) > 0
        ? Number(p.discountPrice)
        : Number(p.regularPrice) ||
          Number(product.regularPrice) ||
          Number(product.price) ||
          0;

    const price =
      hijabKey && hijabAddonPrice > 0 ? base + hijabAddonPrice : base;

    let image = "";
    if (Array.isArray(product.colors) && product.colors.length) {
      const c =
        product.colors.find(
          (x) => x.code === color || x.name?.en === color
        ) || product.colors[0];
      const imgs = c?.images || [];
      const front = imgs.find((im) => im.angle === "front") || imgs[0];
      image = typeof front === "string" ? front : front?.url || "";
    } else {
      image =
        typeof product.images?.[0] === "string"
          ? product.images[0]
          : product.images?.[0]?.url || product.image || "";
    }

    setCart((prev) => {
      const idx = prev.findIndex((i) =>
        sameLine(i, id, size, color, chestKey, hijabKey, hijabSizeKey)
      );

      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: next[idx].qty + qty,
          price,
          image: image || next[idx].image,
          showHijab: next[idx].showHijab || showHijab,
          hijabAddonPrice:
            next[idx].hijabAddonPrice || hijabAddonPrice || 0,
          hijabSize: hijabSizeKey || next[idx].hijabSize || "",
        };
        return next;
      }

      return [
        ...prev,
        {
          id,
          slug: product.slug,
          name: product.name?.en || product.name || "Product",
          price,
          image,
          size,
          color,
          chest: chestKey,
          withHijab: hijabKey,
          hijabSize: hijabSizeKey,
          showHijab,
          hijabAddonPrice,
          qty,
        },
      ];
    });

    try {
      trackAddToCart(product, {
        qty,
        price,
        size,
        color,
        chest: chestKey,
        withHijab: hijabKey,
        hijabSize: hijabSizeKey,
      });
    } catch {
      /* analytics optional */
    }

    if (openPopup !== false) setCartPopupOpen(true);
  };

  const updateQty = (
    id,
    size,
    color,
    qty,
    chest = "",
    withHijab = false,
    hijabSize = ""
  ) => {
    setCart((prev) =>
      prev
        .map((i) =>
          sameLine(i, id, size, color, chest, withHijab, hijabSize)
            ? { ...i, qty: Math.max(1, qty) }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (
    id,
    size,
    color,
    chest = "",
    withHijab = false,
    hijabSize = ""
  ) => {
    setCart((prev) =>
      prev.filter(
        (i) => !sameLine(i, id, size, color, chest, withHijab, hijabSize)
      )
    );
  };

  /** Toggle with/without hijab on a line (checkout “add hijab” helper) */
  const setLineHijab = (
    id,
    size,
    color,
    chest,
    currentWithHijab,
    nextWithHijab,
    hijabSize = ""
  ) => {
    if (Boolean(currentWithHijab) === Boolean(nextWithHijab)) return;

    setCart((prev) => {
      const chestKey = chest || "";
      const fromSize = currentWithHijab ? hijabSize || "" : "";
      const toSize = nextWithHijab ? hijabSize || "" : "";

      const fromIdx = prev.findIndex((i) =>
        sameLine(i, id, size, color, chestKey, currentWithHijab, fromSize)
      );
      if (fromIdx < 0) return prev;

      const item = prev[fromIdx];
      const addon = Number(item.hijabAddonPrice) || 0;
      const base = item.withHijab
        ? Number(item.price) - addon
        : Number(item.price);
      const newPrice = nextWithHijab ? base + addon : base;

      const toIdx = prev.findIndex((i) =>
        sameLine(i, id, size, color, chestKey, nextWithHijab, toSize)
      );

      const next = [...prev];
      if (toIdx > -1 && toIdx !== fromIdx) {
        next[toIdx] = {
          ...next[toIdx],
          qty: next[toIdx].qty + item.qty,
        };
        next.splice(fromIdx, 1);
        return next;
      }

      next[fromIdx] = {
        ...item,
        withHijab: Boolean(nextWithHijab),
        hijabSize: toSize,
        price: Math.max(0, newPrice),
      };
      return next;
    });
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        ready,
        addToCart,
        updateQty,
        removeFromCart,
        setLineHijab,
        clearCart,
        totalItems,
        totalPrice,
        cartPopupOpen,
        openCartPopup,
        closeCartPopup,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}