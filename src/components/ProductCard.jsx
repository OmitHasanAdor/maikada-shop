"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { FiHeart, FiShoppingBag } from "react-icons/fi";
import { getPrimaryImage, getPrice } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const price = getPrice(product);
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.regularPrice;
  const img = getPrimaryImage(product);
  const name = product.name?.en || product.name || "Product";
  const wished = isInWishlist(product);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm shadow-rose-50 transition hover:shadow-md hover:shadow-rose-100"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-3/4 overflow-hidden bg-rose-50/50">
          <Image
            src={img}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white">
              Sale
            </span>
          )}
          {product.isNewArrival && (
            <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-rose-500 shadow-sm">
              New
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4">
        <p className="text-[10px] font-medium uppercase tracking-wider text-rose-400">
          {product.category}
        </p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-gray-800 transition group-hover:text-rose-500">
            {name}
          </h3>
        </Link>

        <div className="mt-2 flex items-end gap-2">
          <span className="text-base font-bold text-gray-900">
            ৳{Number(price).toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              ৳{Number(product.regularPrice).toLocaleString()}
            </span>
          )}
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => addToCart(product, { qty: 1 })}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-rose-400 to-pink-500 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <FiShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`rounded-xl border p-2 transition ${
              wished
                ? "border-rose-400 bg-rose-50 text-rose-500"
                : "border-rose-100 text-rose-400 hover:bg-rose-50"
            }`}
            aria-label="Wishlist"
          >
            <FiHeart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;