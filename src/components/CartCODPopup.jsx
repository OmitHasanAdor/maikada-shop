"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { FiX, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function CartCODPopup() {
  const {
    cart,
    cartPopupOpen,
    closeCartPopup,
    totalItems,
    totalPrice,
    updateQty,
    removeFromCart,
  } = useCart();
  const { lang } = useLanguage();

  const lineKey = (item) =>
    [
      item.id,
      item.size,
      item.color,
      item.chest || "",
      item.withHijab ? 1 : 0,
      item.hijabSize || "",
    ].join("-");

  const metaLine = (item) =>
    [
      item.color,
      item.size
        ? lang === "bn"
          ? `লম্বা ${item.size}`
          : `Len ${item.size}`
        : null,
      item.chest
        ? lang === "bn"
          ? `চেস্ট ${item.chest}`
          : `Chest ${item.chest}`
        : null,
    ]
      .filter(Boolean)
      .join(" · ");

  const hijabText = (item) => {
    if (!item.showHijab && !item.withHijab) return null;
    if (item.withHijab) {
      const sizePart = item.hijabSize
        ? lang === "bn"
          ? ` · সাইজ ${item.hijabSize}`
          : ` · size ${item.hijabSize}`
        : "";
      return lang === "bn"
        ? `✓ হিজাবসহ${sizePart}`
        : `✓ With matching hijab${sizePart}`;
    }
    return lang === "bn" ? "হিজাব ছাড়া" : "Without hijab";
  };

  return (
    <AnimatePresence>
      {cartPopupOpen && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close"
            onClick={closeCartPopup}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-[#FFFCFA] shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8DFD8] px-4 py-3">
              <div className="flex items-center gap-2">
                <FiShoppingBag className="h-5 w-5 text-[#5C0A0A]" />
                <h2 className="text-sm font-bold text-[#1C1412]">
                  {lang === "bn" ? "কার্ট · COD" : "Cart · COD"}
                  <span className="ml-1 font-normal text-[#6B5E58]">
                    ({totalItems})
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCartPopup}
                className="rounded-full p-2 text-[#6B5E58] hover:bg-[#F0E6E4]"
                aria-label="Close"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6B5E58]">
                  {lang === "bn" ? "কার্ট খালি" : "Cart is empty"}
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={lineKey(item)}
                    className="flex gap-3 rounded-xl border border-[#E8DFD8] bg-white p-2.5"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F0E6E4]">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-semibold text-[#1C1412]">
                        {item.name}
                      </p>
                      {metaLine(item) ? (
                        <p className="text-[10px] text-[#6B5E58]">
                          {metaLine(item)}
                        </p>
                      ) : null}
                      {hijabText(item) && (
                        <span
                          className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                            item.withHijab
                              ? "bg-[#5C0A0A]/10 text-[#5C0A0A]"
                              : "bg-[#E8DFD8] text-[#6B5E58]"
                          }`}
                        >
                          {hijabText(item)}
                        </span>
                      )}
                      <p className="mt-0.5 text-xs font-bold text-[#1C1412]">
                        ৳{Number(item.price || 0).toLocaleString()}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center rounded-md border border-[#E8DFD8] text-xs">
                          <button
                            type="button"
                            className="px-2 py-1 text-[#5C0A0A]"
                            onClick={() =>
                              updateQty(
                                item.id,
                                item.size,
                                item.color,
                                item.qty - 1,
                                item.chest,
                                item.withHijab,
                                item.hijabSize
                              )
                            }
                          >
                            −
                          </button>
                          <span className="w-6 text-center">{item.qty}</span>
                          <button
                            type="button"
                            className="px-2 py-1 text-[#5C0A0A]"
                            onClick={() =>
                              updateQty(
                                item.id,
                                item.size,
                                item.color,
                                item.qty + 1,
                                item.chest,
                                item.withHijab,
                                item.hijabSize
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="text-[10px] text-red-600"
                          onClick={() =>
                            removeFromCart(
                              item.id,
                              item.size,
                              item.color,
                              item.chest,
                              item.withHijab,
                              item.hijabSize
                            )
                          }
                        >
                          {lang === "bn" ? "সরান" : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#E8DFD8] bg-white px-4 py-4">
                <div className="mb-3 flex justify-between text-sm">
                  <span className="text-[#6B5E58]">
                    {lang === "bn" ? "মোট" : "Total"}
                  </span>
                  <span className="font-bold text-[#1C1412]">
                    ৳{Number(totalPrice || 0).toLocaleString()}
                  </span>
                </div>
                <p className="mb-3 text-[11px] text-[#6B5E58]">
                  {lang === "bn"
                    ? "ক্যাশ অন ডেলিভারি · পণ্য পেয়ে টাকা দিন"
                    : "Cash on Delivery · Pay when you receive"}
                </p>
                <Link
                  href="/checkout"
                  onClick={closeCartPopup}
                  className="block w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-center text-sm font-semibold text-[#FAF7F2] shadow-md"
                >
                  {lang === "bn" ? "COD চেকআউট" : "COD Checkout"}
                </Link>
                <button
                  type="button"
                  onClick={closeCartPopup}
                  className="mt-2 w-full py-2 text-center text-xs text-[#6B5E58]"
                >
                  {lang === "bn"
                    ? "কেনাকাটা চালিয়ে যান"
                    : "Continue shopping"}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}