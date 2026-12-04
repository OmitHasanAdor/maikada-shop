"use client";

import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { LanguageProvider } from "@/context/LanguageContext";

export default function Providers({ children }) {
  return (
    <LanguageProvider>
      <CartProvider>
        <WishlistProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 2500,
              style: {
                background: "#FFFCFA",
                color: "#1C1412",
                border: "1px solid #E8DFD8",
              },
              success: {
                iconTheme: { primary: "#5C0A0A", secondary: "#FAF7F2" },
              },
              error: {
                iconTheme: { primary: "#b54a4a", secondary: "#FAF7F2" },
              },
            }}
          />
        </WishlistProvider>
      </CartProvider>
    </LanguageProvider>
  );
}