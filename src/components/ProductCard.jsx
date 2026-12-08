
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiHeart, FiShoppingBag } from "react-icons/fi";
import {
  getPrimaryImage,
  getPrice,
  getTotalStock,
} from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { lang, t } = useLanguage();

  const price = getPrice(product);

  const hasDiscount =
    product.discountPrice > 0 &&
    product.discountPrice < product.regularPrice;

  const img = getPrimaryImage(product);
  const name = t(product.name, "Product");
  const wished = isInWishlist(product);

  // Calculate total stock from product colors
  const stock = getTotalStock(product);
  const outOfStock = stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;

    addToCart(product, { qty: 1 });

    toast.success(
      lang === "bn" ? "কার্টে যোগ হয়েছে" : "Added to cart"
    );
  };

  const handleWish = () => {
    const adding = !wished;

    toggleWishlist(product);

    toast.success(
      adding
        ? lang === "bn"
          ? "উইশলিস্টে যোগ হয়েছে"
          : "Added to wishlist"
        : lang === "bn"
          ? "উইশলিস্ট থেকে সরানো হয়েছে"
          : "Removed from wishlist"
    );
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group overflow-hidden rounded-2xl border border-[#E8DFD8] bg-white shadow-sm shadow-[#5C0A0A]/5 transition hover:shadow-md hover:shadow-[#5C0A0A]/10"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-[#F0E6E4]/60">
          {img ? (
            <Image
              src={img}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover transition duration-500 group-hover:scale-105 ${
                outOfStock ? "opacity-70" : ""
              }`}
              unoptimized={
                typeof img === "string" &&
                img.includes("placehold.co")
              }
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#C9B896]">
              {lang === "bn" ? "ছবি নেই" : "No image"}
            </div>
          )}

          {outOfStock && (
            <span className="absolute inset-0 z-10 flex items-center justify-center bg-[#1C1412]/40">
              <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#1C1412] shadow">
                {lang === "bn" ? "স্টক শেষ" : "Out of Stock"}
              </span>
            </span>
          )}

          {!outOfStock && hasDiscount && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-[#5C0A0A] px-2 py-0.5 text-[10px] font-semibold text-[#FAF7F2]">
              {lang === "bn" ? "সেল" : "Sale"}
            </span>
          )}

          {!outOfStock && product.isNewArrival && (
            <span className="absolute right-2 top-2 z-10 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#5C0A0A] shadow-sm">
              {lang === "bn" ? "নতুন" : "New"}
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4">
        <p className="text-[10px] font-medium uppercase tracking-wider text-[#C9B896]">
          {product.category}
        </p>

        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-[#1C1412] transition group-hover:text-[#5C0A0A]">
            {name}
          </h3>
        </Link>

        <div className="mt-2 flex items-end gap-2">
          <span className="text-base font-bold text-[#1C1412]">
            ৳{Number(price).toLocaleString()}
          </span>

          {hasDiscount && (
            <span className="text-xs text-[#6B5E58] line-through">
              ৳{Number(product.regularPrice).toLocaleString()}
            </span>
          )}
        </div>

        <p
          className={`mt-1 text-[11px] font-medium ${
            outOfStock ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {outOfStock
            ? lang === "bn"
              ? "স্টক শেষ"
              : "Out of Stock"
            : lang === "bn"
              ? `${stock} টি আছে`
              : `${stock} in stock`}
        </p>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              outOfStock
                ? "cursor-not-allowed bg-[#E8DFD8] text-[#6B5E58]"
                : "bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2] shadow-sm hover:opacity-95"
            }`}
          >
            <FiShoppingBag className="h-3.5 w-3.5" />

            {outOfStock
              ? lang === "bn"
                ? "স্টক আউট"
                : "Stock Out"
              : lang === "bn"
                ? "যোগ"
                : "Add"}
          </button>

          <button
            type="button"
            onClick={handleWish}
            className={`rounded-xl border p-2 transition ${
              wished
                ? "border-[#5C0A0A] bg-[#F0E6E4] text-[#5C0A0A]"
                : "border-[#E8DFD8] text-[#C9B896] hover:bg-[#F0E6E4] hover:text-[#5C0A0A]"
            }`}
            aria-label="Wishlist"
          >
            <FiHeart
              className={`h-4 w-4 ${
                wished ? "fill-current" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
