"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductReviews from "@/components/ProductReviews";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import {
  FiHeart,
  FiShoppingBag,
  FiMinus,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
  FiZap,
  FiX,
  FiInfo,
} from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";
import { trackViewContent } from "@/lib/analytics";

function getPricing(product) {
  const p = product.pricing || product;
  const regular = Number(p.regularPrice) || 0;
  const discount = Number(p.discountPrice) || 0;
  const base = discount > 0 && discount < regular ? discount : regular;
  const hijabAddon =
    Number(p.hijabAddonPrice) ||
    Number(
      product.hijabOptions?.options?.find((o) => o.value === "with-hijab")
        ?.additionalPrice
    ) ||
    0;
  return { regular, discount, base, hijabAddon };
}

function getColorImages(product, colorCode) {
  if (Array.isArray(product.colors) && product.colors.length) {
    const c =
      product.colors.find((x) => x.code === colorCode) || product.colors[0];
    return (c?.images || [])
      .map((im) =>
        typeof im === "string" ? { url: im, angle: "", alt: "" } : im
      )
      .filter((im) => im?.url);
  }
  return (product.images || []).map((im, i) => ({
    url: typeof im === "string" ? im : im.url,
    angle: ["front", "back", "side"][i] || "",
    alt: "",
  }));
}

function getLongSizeStock(colorObj, lengthLabel, product) {
  if (!lengthLabel) {
    if (colorObj) return Number(colorObj.stock) || 0;
    return Number(product?.stock) || 0;
  }

  if (
    colorObj &&
    Array.isArray(colorObj.lengthStock) &&
    colorObj.lengthStock.length
  ) {
    const row = colorObj.lengthStock.find(
      (r) => String(r.length) === String(lengthLabel)
    );
    if (row) return Number(row.stock) || 0;
    return 0;
  }

  if (
    colorObj &&
    Array.isArray(colorObj.inventory) &&
    colorObj.inventory.length
  ) {
    return colorObj.inventory
      .filter((r) => String(r.length) === String(lengthLabel))
      .reduce((s, r) => s + (Number(r.stock) || 0), 0);
  }

  if (colorObj) return Number(colorObj.stock) || 0;
  return Number(product?.stock) || 0;
}

function colorThumb(c) {
  return (
    c.images?.find((im) => im.angle === "front")?.url ||
    c.images?.[0]?.url ||
    (typeof c.images?.[0] === "string" ? c.images[0] : "") ||
    ""
  );
}

export default function ProductDetailsClient({ product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { lang, t } = useLanguage();

  const hasColors = Array.isArray(product.colors) && product.colors.length > 0;
  const multiColor = hasColors && product.colors.length > 1;
  const lengthSizes = product.lengthSizes || [];
  const bodySizes = product.bodySizes || product.chestSizes || [];
  const hasChest = Array.isArray(bodySizes) && bodySizes.length > 0;

  const hijabEnabled =
    product.hijabOptions?.enabled === true || product.hijabOptional === true;
  const hijabOptions = product.hijabOptions?.options || [
    {
      value: "without-hijab",
      label: { en: "Without Hijab", bn: "হিজাব ছাড়া" },
      additionalPrice: 0,
    },
    {
      value: "with-hijab",
      label: { en: "With Matching Hijab", bn: "ম্যাচিং হিজাবসহ" },
      additionalPrice: getPricing(product).hijabAddon,
    },
  ];
  const hijabSizes = product.hijabOptions?.sizes || [];
  const hasHijabSizes = hijabEnabled && hijabSizes.length > 0;

  const [colorCode, setColorCode] = useState(
    hasColors ? product.colors[0].code : ""
  );
  const [activeImg, setActiveImg] = useState(0);
  const [lengthIdx, setLengthIdx] = useState(0);
  const [bodyIdx, setBodyIdx] = useState(0);
  const [hijabValue, setHijabValue] = useState(
    hijabEnabled ? hijabOptions[0]?.value : "without-hijab"
  );
  const [hijabSize, setHijabSize] = useState(
    hasHijabSizes
      ? hijabSizes[0]?.value || hijabSizes[0]?.label?.en || ""
      : ""
  );
  const [qty, setQty] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    try {
      trackViewContent(product);
    } catch {
      /* ignore */
    }
  }, [product?._id, product?.slug]);

  const { regular, discount, base, hijabAddon } = getPricing(product);
  const withHijab = hijabValue === "with-hijab";
  const selectedHijab = hijabOptions.find((o) => o.value === hijabValue);
  const extra = withHijab
    ? Number(selectedHijab?.additionalPrice ?? hijabAddon) || 0
    : 0;
  const displayPrice = base + extra;
  const hasDiscount = discount > 0 && discount < regular;

  const images = useMemo(
    () => getColorImages(product, colorCode),
    [product, colorCode]
  );
  const colorObj = hasColors
    ? product.colors.find((c) => c.code === colorCode) || product.colors[0]
    : null;

  const selectedLength = lengthSizes[lengthIdx] || lengthSizes[0];
  const lengthLabel = selectedLength?.label || selectedLength?.length || "";
  const selectedBody = hasChest ? bodySizes[bodyIdx] || bodySizes[0] : null;
  const bodyValue = hasChest
    ? selectedBody?.value || selectedBody?.chest || selectedBody || ""
    : "";

  const stock = getLongSizeStock(colorObj, lengthLabel, product);
  const outOfStock = stock <= 0;

  const wished = isInWishlist(product);
  const name = t(product.name, "Product");
  const description = t(product.description, "");
  const fabric = t(product.fabric, "");
  const mainSrc = images[activeImg]?.url || images[0]?.url;
  const mainAlt = t(images[activeImg]?.alt, name);

  const onColorChange = (code) => {
    setColorCode(code);
    setActiveImg(0);
  };

  const cartPayload = {
    size: lengthLabel ? String(lengthLabel) : "",
    color: colorCode || colorObj?.name?.en || "",
    chest: bodyValue ? String(bodyValue) : "",
    withHijab,
    hijabSize: withHijab && hasHijabSizes ? String(hijabSize || "") : "",
    qty,
  };

  const productForCart = {
    ...product,
    regularPrice: regular,
    discountPrice: discount > 0 ? discount : 0,
    hijabAddonPrice: extra || hijabAddon,
  };

  const handleAdd = () => {
    if (outOfStock) {
      toast.error(lang === "bn" ? "স্টক নেই" : "Out of stock");
      return;
    }
    if (withHijab && hasHijabSizes && !hijabSize) {
      toast.error(
        lang === "bn" ? "হিজাব সাইজ বেছে নিন" : "Select hijab size"
      );
      return;
    }
    addToCart(productForCart, { ...cartPayload, openPopup: true });
    toast.success(lang === "bn" ? "কার্টে যোগ হয়েছে" : "Added to cart");
  };

  const handleBuyNow = () => {
    if (outOfStock) {
      toast.error(lang === "bn" ? "স্টক নেই" : "Out of stock");
      return;
    }
    if (withHijab && hasHijabSizes && !hijabSize) {
      toast.error(
        lang === "bn" ? "হিজাব সাইজ বেছে নিন" : "Select hijab size"
      );
      return;
    }
    addToCart(productForCart, { ...cartPayload, openPopup: false });
    router.push("/checkout");
  };

  const handleWish = () => {
    toggleWishlist(product);
    toast.success(
      wished
        ? lang === "bn"
          ? "উইশলিস্ট থেকে সরানো"
          : "Removed from wishlist"
        : lang === "bn"
          ? "উইশলিস্টে যোগ"
          : "Added to wishlist"
    );
  };

  const prevImg = () =>
    setActiveImg((i) => (i - 1 + Math.max(images.length, 1)) % images.length);
  const nextImg = () =>
    setActiveImg((i) => (i + 1) % Math.max(images.length, 1));

  return (
    <div className="min-h-screen bg-[#F7F3EE] pb-12">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <nav className="mb-6 text-xs text-[#6B5E58]">
          <Link href="/" className="hover:text-[#5C0A0A]">
            {lang === "bn" ? "হোম" : "Home"}
          </Link>
          <span className="mx-1.5">/</span>
          <Link href="/products" className="hover:text-[#5C0A0A]">
            {lang === "bn" ? "শপ" : "Shop"}
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-[#1C1412]">{name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E8DFD8] bg-[#F0E6E4]/40">
              {mainSrc ? (
                <Image
                  src={mainSrc}
                  alt={mainAlt}
                  fill
                  priority
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#6B5E58]">
                  No image
                </div>
              )}

              {outOfStock && (
                <span className="absolute inset-0 z-10 flex items-center justify-center bg-[#1C1412]/35">
                  <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#1C1412]">
                    {lang === "bn" ? "স্টক শেষ" : "Out of Stock"}
                  </span>
                </span>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImg}
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#5C0A0A] shadow"
                    aria-label="Previous"
                  >
                    <FiChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImg}
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#5C0A0A] shadow"
                    aria-label="Next"
                  >
                    <FiChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {images.length > 0 && (
                <p className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-[11px] capitalize text-white">
                  {activeImg + 1}/{images.length}
                  {images[activeImg]?.angle
                    ? ` · ${images[activeImg].angle}`
                    : ""}
                </p>
              )}
            </div>

            {/* Angle thumbs for selected color */}
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((im, i) => (
                  <button
                    key={`${im.url}-${i}`}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                      i === activeImg
                        ? "border-[#5C0A0A]"
                        : "border-transparent opacity-80"
                    }`}
                  >
                    <Image
                      src={im.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="56px"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            {product.productCode && (
              <p className="text-xs text-[#6B5E58]">
                {lang === "bn" ? "কোড" : "Product Code"}:{" "}
                <span className="font-medium text-[#1C1412]">
                  {product.productCode}
                </span>
              </p>
            )}

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1C1412] sm:text-3xl">
              {name}
            </h1>

            <div className="mt-3 flex flex-wrap items-end gap-2">
              <span className="text-2xl font-bold text-[#1C1412]">
                ৳{displayPrice.toLocaleString()}
              </span>
              {hasDiscount && !withHijab && (
                <span className="text-sm text-[#6B5E58] line-through">
                  ৳{regular.toLocaleString()}
                </span>
              )}
              {withHijab && extra > 0 && (
                <span className="text-xs font-medium text-[#5C0A0A]">
                  {lang === "bn"
                    ? `(হিজাব +৳${extra.toLocaleString()})`
                    : `(hijab +৳${extra.toLocaleString()})`}
                </span>
              )}
            </div>

            <p
              className={`mt-2 text-sm font-medium ${
                outOfStock ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {outOfStock
                ? lang === "bn"
                  ? "এই লম্বা সাইজে স্টক নেই"
                  : "Out of stock for this long size"
                : lang === "bn"
                  ? `${stock} টি আছে`
                  : `${stock} in stock`}
            </p>

            {/* Color: name + hex dots (+ image thumbs if multi) */}
            {hasColors && (
              <div className="mt-6">
                <p className="text-sm font-bold text-[#1C1412] sm:text-base">
                  {lang === "bn" ? "কালার" : "Color"}
                  <span className="mx-1.5 font-normal text-[#6B5E58]">·</span>
                  <span className="font-bold text-[#5C0A0A]">
                    {t(colorObj?.name, colorCode)}
                  </span>
                </p>

                {/* Hex / swatch dots — always when colors exist */}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {product.colors.map((c) => {
                    const active = colorCode === c.code;
                    const hex = c.hex || "#9CA3AF";
                    return (
                      <button
                        key={`dot-${c.code}`}
                        type="button"
                        title={t(c.name, c.code)}
                        onClick={() => onColorChange(c.code)}
                        className={`flex flex-col items-center gap-1 ${
                          multiColor ? "" : "pointer-events-none"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                            active
                              ? "ring-2 ring-[#5C0A0A] ring-offset-2"
                              : "ring-1 ring-[#E8DFD8] hover:ring-[#C9B896]"
                          }`}
                        >
                          <span
                            className="h-7 w-7 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        </span>
                        <span
                          className={`max-w-[4.5rem] truncate text-[10px] ${
                            active
                              ? "font-semibold text-[#5C0A0A]"
                              : "text-[#6B5E58]"
                          }`}
                        >
                          {t(c.name, c.code)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Product image thumbs per color (multi only) */}
                {multiColor && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.colors.map((c) => {
                      const thumb = colorThumb(c);
                      const active = colorCode === c.code;
                      return (
                        <button
                          key={`img-${c.code}`}
                          type="button"
                          title={t(c.name, c.code)}
                          onClick={() => onColorChange(c.code)}
                          className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-md border-2 bg-[#F0E6E4] transition sm:h-16 sm:w-12 ${
                            active
                              ? "border-[#5C0A0A] ring-2 ring-[#5C0A0A]/20"
                              : "border-[#E8DFD8] opacity-85 hover:border-[#C9B896]"
                          }`}
                        >
                          {thumb ? (
                            <Image
                              src={thumb}
                              alt={t(c.name, c.code)}
                              fill
                              className="object-cover object-top"
                              sizes="48px"
                              unoptimized
                            />
                          ) : (
                            <span
                              className="absolute inset-0"
                              style={{ backgroundColor: c.hex || "#ddd" }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {lengthSizes.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5E58]">
                    {lang === "bn" ? "লম্বা সাইজ" : "Long size"}
                  </p>
                  {product.sizeGuide && (
                    <button
                      type="button"
                      onClick={() => setGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5C0A0A] hover:underline"
                    >
                      <FiInfo className="h-3.5 w-3.5" />
                      {lang === "bn" ? "সাইজ গাইড" : "Size guide"}
                    </button>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {lengthSizes.map((s, i) => (
                    <button
                      key={s.label || s.length || i}
                      type="button"
                      onClick={() => setLengthIdx(i)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        lengthIdx === i
                          ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                          : "border-[#E8DFD8] bg-white text-[#1C1412] hover:border-[#C9B896]"
                      }`}
                    >
                      {s.label}
                      {s.length != null ? (
                        <span className="opacity-80"> ({s.length}&quot;)</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasChest && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5E58]">
                  {t(
                    product.sizeGuide?.bodyLabel,
                    lang === "bn" ? "চেস্ট (½)" : "1/2 Chest"
                  )}{" "}
                  <span className="font-normal normal-case">
                    ({lang === "bn" ? "ঐচ্ছিক" : "optional"})
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                  {bodySizes.map((b, i) => {
                    const val = b.value || b.chest || b;
                    const label = b.label || `${val}"`;
                    return (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => setBodyIdx(i)}
                        className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition sm:text-xs ${
                          bodyIdx === i
                            ? "border-[#5C0A0A] bg-[#F0E6E4] text-[#5C0A0A]"
                            : "border-[#E8DFD8] bg-white text-[#1C1412] hover:border-[#C9B896]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {hijabEnabled && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5E58]">
                  {lang === "bn" ? "হিজাব অপশন" : "Hijab option"}
                </p>
                <div className="mt-2 flex flex-row gap-2">
                  {hijabOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHijabValue(opt.value)}
                      className={`flex-1 rounded-xl border px-1 py-2 text-[11px] font-semibold transition sm:text-xs ${
                        hijabValue === opt.value
                          ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                          : "border-[#E8DFD8] bg-white text-[#1C1412]"
                      }`}
                    >
                      {t(opt.label, opt.value)}
                      {Number(opt.additionalPrice) > 0
                        ? ` (+৳${Number(opt.additionalPrice).toLocaleString()})`
                        : ""}
                    </button>
                  ))}
                </div>

                {withHijab && hasHijabSizes && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5E58]">
                      {lang === "bn" ? "হিজাব সাইজ" : "Hijab size"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {hijabSizes.map((s) => {
                        const val = s.value || s.label?.en || s;
                        const lab = t(s.label, String(val));
                        return (
                          <button
                            key={String(val)}
                            type="button"
                            onClick={() => setHijabSize(String(val))}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                              String(hijabSize) === String(val)
                                ? "border-[#5C0A0A] bg-[#F0E6E4] text-[#5C0A0A]"
                                : "border-[#E8DFD8] bg-white text-[#1C1412]"
                            }`}
                          >
                            {lab}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <span className="text-xs font-semibold uppercase text-[#6B5E58]">
                {lang === "bn" ? "সংখ্যা" : "Qty"}
              </span>
              <div className="flex items-center rounded-xl border border-[#E8DFD8] bg-white">
                <button
                  type="button"
                  className="p-2 text-[#5C0A0A]"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <FiMinus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {qty}
                </span>
                <button
                  type="button"
                  className="p-2 text-[#5C0A0A]"
                  onClick={() =>
                    setQty((q) =>
                      Math.min(stock > 0 ? stock : q + 1, q + 1)
                    )
                  }
                >
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-row gap-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3 text-[11px] font-semibold text-[#FAF7F2] shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
              >
                <FiZap className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {lang === "bn" ? "এখনই কিনুন" : "Buy Now"}
                </span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#5C0A0A] bg-white py-3 text-[11px] font-semibold text-[#5C0A0A] disabled:opacity-50 sm:text-xs"
              >
                <FiShoppingBag className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {lang === "bn" ? "কার্টে যোগ" : "Add to Cart"}
                </span>
              </motion.button>

              <button
                type="button"
                onClick={handleWish}
                className={`flex w-[44px] shrink-0 items-center justify-center rounded-xl border ${
                  wished
                    ? "border-[#5C0A0A] bg-[#F0E6E4] text-[#5C0A0A]"
                    : "border-[#E8DFD8] text-[#C9B896]"
                }`}
                aria-label="Wishlist"
              >
                <FiHeart
                  className={`h-5 w-5 ${wished ? "fill-current" : ""}`}
                />
              </button>
            </div>

            {fabric && (
              <p className="mt-5 text-sm text-[#6B5E58]">
                <span className="font-semibold text-[#1C1412]">
                  {lang === "bn" ? "ফ্যাব্রিক:" : "Fabric:"}
                </span>{" "}
                {fabric}
              </p>
            )}

            {description && (
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#6B5E58]">
                {description}
              </div>
            )}

            <Link
              href="/products"
              className="mt-6 inline-block text-sm text-[#5C0A0A] hover:underline"
            >
              ← {lang === "bn" ? "শপে ফিরুন" : "Back to shop"}
            </Link>
          </div>
        </div>

        <ProductReviews productSlug={product.slug} />
      </div>

      <AnimatePresence>
        {guideOpen && product.sizeGuide && (
          <motion.div
            className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/50"
              aria-label="Close"
              onClick={() => setGuideOpen(false)}
            />
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              className="relative z-10 max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1C1412]">
                  {lang === "bn" ? "সাইজ গাইড" : "Size Guide"}
                </h3>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="rounded-full p-2 hover:bg-[#F0E6E4]"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[280px] text-left text-xs">
                  <thead>
                    <tr className="bg-[#F0E6E4] text-[#1C1412]">
                      <th className="px-3 py-2 font-semibold">
                        {lang === "bn" ? "সাইজ" : "Size"}
                      </th>
                      <th className="px-3 py-2 font-semibold">
                        {t(product.sizeGuide.lengthLabel, "Long size")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {lengthSizes.map((s) => (
                      <tr key={s.label} className="border-b border-[#E8DFD8]">
                        <td className="px-3 py-2 font-medium">{s.label}</td>
                        <td className="px-3 py-2">
                          {s.length}
                          {s.unit ? ` ${s.unit}` : '"'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {hasChest && (
                  <table className="mt-4 w-full min-w-[280px] text-left text-xs">
                    <thead>
                      <tr className="bg-[#F0E6E4] text-[#1C1412]">
                        <th className="px-3 py-2 font-semibold">
                          {t(product.sizeGuide.bodyLabel, "1/2 Chest")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {bodySizes.map((b) => (
                        <tr
                          key={b.value || b.chest}
                          className="border-b border-[#E8DFD8]"
                        >
                          <td className="px-3 py-2">
                            {b.label || `${b.chest || b.value}"`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {product.sizeGuide.note && (
                <p className="mt-4 text-[11px] leading-relaxed text-[#6B5E58]">
                  {t(product.sizeGuide.note, "")}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}