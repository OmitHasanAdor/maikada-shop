"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FiHeart,
  FiShoppingBag,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import { getPrice } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function ProductDetailsClient({ product }) {
  const images = (product.images || [])
    .map((img) => (typeof img === "string" ? img : img?.url))
    .filter(Boolean);

  const [active, setActive] = useState(0);
  const [color, setColor] = useState(product.colors?.[0] || "");
  const [size, setSize] = useState(product.sizes?.[0] || "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wished = isInWishlist(product);

  const price = getPrice(product);
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.regularPrice;

  const mainSrc = images[active] || images[0];
  const stock = Number(product.stock) || 0;
  const outOfStock = stock <= 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart(product, { size, color, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ===== Gallery ===== */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-sm sm:flex-1">
                {mainSrc ? (
                  <Image
                    src={mainSrc}
                    alt={product.name?.en || "Product"}
                    fill
                    priority
                    unoptimized={
                      typeof mainSrc === "string" &&
                      mainSrc.includes("placehold.co")
                    }
                    className={`object-cover ${outOfStock ? "opacity-70" : ""}`}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-rose-300">
                    No image
                  </div>
                )}

                {outOfStock && (
                  <span className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                    <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wide text-gray-800 shadow">
                      Out of Stock
                    </span>
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 sm:w-20 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:pb-0">
                  {images.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() => setActive(i)}
                      className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-full ${
                        i === active
                          ? "border-rose-400"
                          : "border-rose-100 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={src}
                        alt={`View ${i + 1}`}
                        fill
                        unoptimized={
                          typeof src === "string" && src.includes("placehold.co")
                        }
                        className="object-cover"
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ===== Info ===== */}
          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-wider text-rose-400">
              {product.category}
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
              {product.name?.en}
            </h1>

            {product.productCode && (
              <p className="mt-1 text-sm text-gray-400">
                Code: {product.productCode}
              </p>
            )}

            <div className="mt-4 flex items-end gap-3">
              <span className="text-2xl font-bold text-gray-900">
                ৳{Number(price).toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">
                  ৳{Number(product.regularPrice).toLocaleString()}
                </span>
              )}
            </div>

            {/* Stock */}
            <p
              className={`mt-2 text-sm font-semibold ${
                outOfStock ? "text-red-500" : "text-emerald-600"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : `In Stock · ${stock} available`}
            </p>

            {product.colors?.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-gray-700">
                  Color:{" "}
                  <span className="font-normal text-gray-500">{color}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium ${
                        color === c
                          ? "border-rose-400 bg-rose-50 text-rose-600"
                          : "border-rose-100 bg-white text-gray-600"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-gray-700">
                  Select Size
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium ${
                        size === s
                          ? "border-rose-400 bg-rose-50 text-rose-600"
                          : "border-rose-100 bg-white text-gray-600"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!outOfStock && (
              <div className="mt-6 flex items-center gap-3">
                <p className="text-sm font-semibold text-gray-700">Quantity</p>
                <div className="flex items-center rounded-xl border border-rose-100 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 text-rose-400"
                  >
                    <FiMinus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(stock, q + 1))
                    }
                    className="p-2 text-rose-400"
                  >
                    <FiPlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {product.description?.en && (
              <p className="mt-4 text-sm leading-relaxed text-gray-500">
                {product.description.en}
              </p>
            )}

            {product.fabric && (
              <p className="mt-2 text-sm text-gray-500">
                <span className="font-semibold text-gray-700">Fabric:</span>{" "}
                {product.fabric}
              </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <motion.button
                whileTap={outOfStock ? {} : { scale: 0.98 }}
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold ${
                  outOfStock
                    ? "cursor-not-allowed bg-gray-200 text-gray-500"
                    : "bg-gradient-to-r from-rose-400 to-pink-500 text-white shadow-lg shadow-rose-200/50"
                }`}
              >
                <FiShoppingBag className="h-4 w-4" />
                {outOfStock
                  ? "Out of Stock"
                  : added
                    ? "Added!"
                    : "Add to Cart"}
              </motion.button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition ${
                  wished
                    ? "border-rose-400 bg-rose-50 text-rose-600"
                    : "border-rose-200 bg-white text-rose-500"
                }`}
              >
                <FiHeart
                  className={`h-4 w-4 ${wished ? "fill-current" : ""}`}
                />
                {wished ? "Wishlisted" : "Wishlist"}
              </button>
            </div>

            {/* COD note */}
            <p className="mt-4 text-xs text-gray-400">
              {outOfStock
                ? "Cash on Delivery unavailable — this item is out of stock."
                : "Cash on Delivery available at checkout."}
            </p>

            <Link
              href="/products"
              className="mt-6 text-sm text-rose-500 hover:underline"
            >
              ← Back to shop
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}