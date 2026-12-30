"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FiMinus,
  FiPlus,
  FiTrash2,
  FiShoppingBag,
} from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function CartClient() {
  const {
    cart,
    ready,
    updateQty,
    removeFromCart,
    totalItems,
    totalPrice,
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

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
        <p className="text-sm text-[#C9B896]">
          {lang === "bn" ? "কার্ট লোড হচ্ছে..." : "Loading cart..."}
        </p>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F7F3EE] px-4">
        <FiShoppingBag className="mb-4 h-12 w-12 text-[#C9B896]" />

        <h1 className="text-xl font-bold text-[#1C1412]">
          {lang === "bn" ? "কার্ট খালি" : "Your cart is empty"}
        </h1>

        <p className="mt-2 text-sm text-[#6B5E58]">
          {lang === "bn"
            ? "মডেস্ট ও সুন্দর কিছু যোগ করুন।"
            : "Add something modest and beautiful."}
        </p>

        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-md"
        >
          {lang === "bn" ? "কেনাকাটা করুন" : "Continue Shopping"}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-[#1C1412]">
          {lang === "bn" ? "শপিং কার্ট" : "Shopping Cart"}{" "}
          <span className="text-base font-normal text-[#6B5E58]">
            ({totalItems} {lang === "bn" ? "টি" : "items"})
          </span>
        </h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-3">
            {cart.map((item) => (
              <div
                key={lineKey(item)}
                className="flex gap-4 rounded-2xl border border-[#E8DFD8] bg-white p-4 shadow-sm"
              >
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F0E6E4]">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                      unoptimized
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    href={
                      item.slug ? `/products/${item.slug}` : "/products"
                    }
                    className="text-sm font-semibold text-[#1C1412] hover:text-[#5C0A0A]"
                  >
                    {item.name}
                  </Link>

                  <p className="mt-0.5 text-xs text-[#6B5E58]">
                    {[
                      item.color,
                      item.size &&
                        (lang === "bn"
                          ? `লম্বা ${item.size}`
                          : `Len ${item.size}`),
                      item.chest &&
                        (lang === "bn"
                          ? `চেস্ট ${item.chest}`
                          : `Chest ${item.chest}`),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  {(item.showHijab || item.withHijab) && (
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        item.withHijab
                          ? "text-[#5C0A0A]"
                          : "text-[#6B5E58]"
                      }`}
                    >
                      {item.withHijab
                        ? lang === "bn"
                          ? `অপশন: হিজাবসহ${
                              item.hijabSize
                                ? ` · সাইজ ${item.hijabSize}`
                                : ""
                            }`
                          : `Option: With matching hijab${
                              item.hijabSize
                                ? ` · size ${item.hijabSize}`
                                : ""
                            }`
                        : lang === "bn"
                          ? "অপশন: হিজাব ছাড়া"
                          : "Option: Without hijab"}
                    </p>
                  )}

                  <p className="mt-1 text-sm font-bold text-[#1C1412]">
                    ৳{Number(item.price || 0).toLocaleString()}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-[#E8DFD8]">
                      <button
                        type="button"
                        className="p-2 text-[#5C0A0A]"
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
                        aria-label="Decrease quantity"
                      >
                        <FiMinus className="h-3.5 w-3.5" />
                      </button>

                      <span className="w-8 text-center text-sm">
                        {item.qty}
                      </span>

                      <button
                        type="button"
                        className="p-2 text-[#5C0A0A]"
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
                        aria-label="Increase quantity"
                      >
                        <FiPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="rounded-lg p-2 text-[#6B5E58] hover:bg-red-50 hover:text-red-600"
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
                      aria-label="Remove item"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#1C1412]">
              {lang === "bn" ? "অর্ডার সামারি" : "Order Summary"}
            </h2>

            <div className="mt-4 flex justify-between text-sm text-[#6B5E58]">
              <span>{lang === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
              <span>৳{Number(totalPrice || 0).toLocaleString()}</span>
            </div>

            <div className="mt-2 flex justify-between text-sm text-[#6B5E58]">
              <span>{lang === "bn" ? "ডেলিভারি" : "Delivery"}</span>
              <span className="font-medium text-[#5C0A0A]">
                {lang === "bn" ? "চেকআউটে নির্ধারণ" : "At checkout"}
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-[#6B5E58]">
              {lang === "bn"
                ? "ঢাকায় ৳80 · ঢাকার বাইরে ৳150 — চেকআউটে এলাকা বেছে নিন।"
                : "Dhaka ৳80 · Outside ৳150 — choose area at checkout."}
            </p>

            <div className="mt-4 flex justify-between border-t border-[#E8DFD8] pt-4 text-base font-bold text-[#1C1412]">
              <span>
                {lang === "bn" ? "মোট (পণ্য)" : "Subtotal"}
              </span>
              <span>৳{Number(totalPrice || 0).toLocaleString()}</span>
            </div>

            <Link
              href="/checkout"
              className="mt-5 block rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3 text-center text-sm font-semibold text-[#FAF7F2] shadow-md"
            >
              {lang === "bn" ? "চেকআউটে যান" : "Proceed to Checkout"}
            </Link>

            <Link
              href="/products"
              className="mt-3 block text-center text-sm text-[#5C0A0A] hover:underline"
            >
              {lang === "bn"
                ? "কেনাকাটা চালিয়ে যান"
                : "Continue Shopping"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}