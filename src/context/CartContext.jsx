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

  const addToCart = (product, { size = "", color = "", qty = 1 } = {}) => {
    setCart((prev) => {
      const id = product._id || product.slug;
      const idx = prev.findIndex(
        (i) => i.id === id && i.size === size && i.color === color
      );

      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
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
          size,
          color,
          qty,
        },
      ];
    });

    // প্রতিবার add → COD cart popup (পুরো cart সহ)
    setCartPopupOpen(true);
  };

  const updateQty = (id, size, color, qty) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.size === size && i.color === color
            ? { ...i, qty: Math.max(1, qty) }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id, size, color) => {
    setCart((prev) =>
      prev.filter(
        (i) => !(i.id === id && i.size === size && i.color === color)
      )
    );
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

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