"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
  FiHeart,
  FiShoppingBag,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import { getPrice } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORY_BN = {
  burkha: "বোরকা",
  hijab: "হিজাব",
  niqab: "নিকাব",
  outfits: "আউটফিট",
};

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
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const wished = isInWishlist(product);

  const price = getPrice(product);
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.regularPrice;

  const mainSrc = images[active] || images[0];
  const stock = Number(product.stock) || 0;
  const outOfStock = stock <= 0;

  // Bilingual product fields
  const productName =
    (isBn ? product.name?.bn : product.name?.en) ||
    product.name?.en ||
    product.name?.bn ||
    "";
  const productDesc =
    (isBn ? product.description?.bn : product.description?.en) ||
    product.description?.en ||
    product.description?.bn ||
    "";
  const categoryLabel = isBn
    ? CATEGORY_BN[String(product.category).toLowerCase()] || product.category
    : product.category;

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error(isBn ? "স্টকে নেই" : "Out of stock");
      return;
    }
    addToCart(product, { size, color, qty });
    setAdded(true);
    toast.success(
      isBn
        ? `${qty}টি কার্টে যোগ হয়েছে`
        : `${qty} item${qty > 1 ? "s" : ""} added to cart`
    );
    setTimeout(() => setAdded(false), 1500);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
    toast.success(
      wished
        ? isBn
          ? "উইশলিস্ট থেকে সরানো হয়েছে"
          : "Removed from wishlist"
        : isBn
          ? "উইশলিস্টে যোগ হয়েছে"
          : "Added to wishlist"
    );
  };

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ===== Gallery ===== */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <div className="relative aspect-3/4 w-full overflow-hidden rounded-3xl border border-[#C9B896]/40 bg-white shadow-sm sm:flex-1">
                {mainSrc ? (
                  <Image
                    src={mainSrc}
                    alt={productName || "Product"}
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
                  <div className="flex h-full items-center justify-center text-sm text-[#C9B896]">
                    {isBn ? "ছবি নেই" : "No image"}
                  </div>
                )}

                {outOfStock && (
                  <span className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                    <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#5C0A0A] shadow">
                      {isBn ? "স্টকে নেই" : "Out of Stock"}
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
                          ? "border-[#5C0A0A]"
                          : "border-[#C9B896]/40 opacity-80 hover:opacity-100"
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
            <p className="text-xs font-medium uppercase tracking-wider text-[#C9B896]">
              {categoryLabel}
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#5C0A0A] sm:text-3xl">
              {productName}
            </h1>

            {product.productCode && (
              <p className="mt-1 text-sm text-[#6B5E58]">
                {isBn ? "কোড" : "Code"}: {product.productCode}
              </p>
            )}

            <div className="mt-4 flex items-end gap-3">
              <span className="text-2xl font-bold text-[#5C0A0A]">
                ৳{Number(price).toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#6B5E58] line-through">
                  ৳{Number(product.regularPrice).toLocaleString()}
                </span>
              )}
            </div>

            {/* Stock */}
            <p
              className={`mt-2 text-sm font-semibold ${
                outOfStock ? "text-[#7A1212]" : "text-emerald-700"
              }`}
            >
              {outOfStock
                ? isBn
                  ? "স্টকে নেই"
                  : "Out of Stock"
                : isBn
                  ? `স্টকে আছে · ${stock}টি`
                  : `In Stock · ${stock} available`}
            </p>

            {product.colors?.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-[#5C0A0A]">
                  {isBn ? "রঙ" : "Color"}:{" "}
                  <span className="font-normal text-[#6B5E58]">{color}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                        color === c
                          ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                          : "border-[#C9B896]/40 bg-white text-[#6B5E58] hover:border-[#C9B896]"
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
                <p className="text-sm font-semibold text-[#5C0A0A]">
                  {isBn ? "সাইজ নির্বাচন করুন" : "Select Size"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                        size === s
                          ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                          : "border-[#C9B896]/40 bg-white text-[#6B5E58] hover:border-[#C9B896]"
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
                <p className="text-sm font-semibold text-[#5C0A0A]">
                  {isBn ? "পরিমাণ" : "Quantity"}
                </p>
                <div className="flex items-center rounded-xl border border-[#C9B896]/40 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#5C0A0A]"
                    aria-label="Decrease quantity"
                  >
                    <FiMinus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium text-[#5C0A0A]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                    className="p-2 text-[#5C0A0A]"
                    aria-label="Increase quantity"
                  >
                    <FiPlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {productDesc && (
              <p className="mt-4 text-sm leading-relaxed text-[#6B5E58]">
                {productDesc}
              </p>
            )}

            {product.fabric && (
              <p className="mt-2 text-sm text-[#6B5E58]">
                <span className="font-semibold text-[#5C0A0A]">
                  {isBn ? "কাপড়" : "Fabric"}:
                </span>{" "}
                {product.fabric}
              </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <motion.button
                whileTap={outOfStock ? {} : { scale: 0.98 }}
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition ${
                  outOfStock
                    ? "cursor-not-allowed bg-[#E8DFD8] text-[#6B5E58]"
                    : "bg-linear-to-r from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/20 hover:from-[#7A1212] hover:to-[#8B1A1A]"
                }`}
              >
                <FiShoppingBag className="h-4 w-4" />
                {outOfStock
                  ? isBn
                    ? "স্টকে নেই"
                    : "Out of Stock"
                  : added
                    ? isBn
                      ? "যোগ হয়েছে!"
                      : "Added!"
                    : isBn
                      ? "কার্টে যোগ করুন"
                      : "Add to Cart"}
              </motion.button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition ${
                  wished
                    ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                    : "border-[#C9B896] bg-white text-[#5C0A0A] hover:border-[#5C0A0A]"
                }`}
              >
                <FiHeart
                  className={`h-4 w-4 ${wished ? "fill-current" : ""}`}
                />
                {wished
                  ? isBn
                    ? "উইশলিস্টে আছে"
                    : "Wishlisted"
                  : isBn
                    ? "উইশলিস্ট"
                    : "Wishlist"}
              </button>
            </div>

            {/* COD note */}
            <p className="mt-4 text-xs text-[#6B5E58]">
              {outOfStock
                ? isBn
                  ? "স্টকে না থাকায় ক্যাশ অন ডেলিভারি প্রযোজ্য নয়।"
                  : "Cash on Delivery unavailable — this item is out of stock."
                : isBn
                  ? "চেকআউটে ক্যাশ অন ডেলিভারি পাওয়া যাচ্ছে।"
                  : "Cash on Delivery available at checkout."}
            </p>

            <Link
              href="/products"
              className="mt-6 text-sm font-medium text-[#5C0A0A] hover:text-[#7A1212] hover:underline"
            >
              {isBn ? "← শপে ফিরে যান" : "← Back to shop"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}