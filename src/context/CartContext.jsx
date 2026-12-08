"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";

const CartContext = createContext(null);
const CART_KEY = "maikada_cart";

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
      openPopup = true,
    } = {}
  ) => {
    setCart((prev) => {
      const id = product._id || product.slug;
      const chestKey = chest || "";
      const hijabKey = Boolean(withHijab);
      const showHijab = Boolean(
        product.hijabOptional ||
          product.hijabOptions?.enabled ||
          Number(product.hijabAddonPrice) > 0 ||
          Number(product.pricing?.hijabAddonPrice) > 0
      );

      const idx = prev.findIndex(
        (i) =>
          i.id === id &&
          i.size === size &&
          i.color === color &&
          (i.chest || "") === chestKey &&
          Boolean(i.withHijab) === hijabKey
      );

      const p = product.pricing || product;
      let price =
        Number(p.discountPrice) > 0
          ? Number(p.discountPrice)
          : Number(p.regularPrice) ||
            Number(product.regularPrice) ||
            Number(product.price) ||
            0;

      if (hijabKey) {
        const addon =
          Number(product.hijabAddonPrice) ||
          Number(product.pricing?.hijabAddonPrice) ||
          0;
        if (addon > 0) price = price + addon;
      }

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

      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: next[idx].qty + qty,
          price,
          image: image || next[idx].image,
          showHijab: next[idx].showHijab || showHijab,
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
          showHijab,
          qty,
        },
      ];
    });

    if (openPopup !== false) setCartPopupOpen(true);
  };

  const updateQty = (
    id,
    size,
    color,
    qty,
    chest = "",
    withHijab = false
  ) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id &&
          i.size === size &&
          i.color === color &&
          (i.chest || "") === (chest || "") &&
          Boolean(i.withHijab) === Boolean(withHijab)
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
    withHijab = false
  ) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.id === id &&
            i.size === size &&
            i.color === color &&
            (i.chest || "") === (chest || "") &&
            Boolean(i.withHijab) === Boolean(withHijab)
          )
      )
    );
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