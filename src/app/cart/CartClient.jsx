"use client";

import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function CartClient() {
  const { cart, ready, updateQty, removeFromCart, totalItems, totalPrice } =
    useCart();
  const { lang } = useLanguage();

  const handleRemove = (id, size, color) => {
    removeFromCart(id, size, color);
    toast.success(
      lang === "bn" ? "কার্ট থেকে সরানো হয়েছে" : "Removed from cart"
    );
  };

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
          {lang === "bn" ? "কেনাকাটা চালিয়ে যান" : "Continue Shopping"}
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

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.color}`}
                className="flex gap-4 rounded-2xl border border-[#E8DFD8] bg-white p-3 shadow-sm sm:p-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F0E6E4]"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name || "Product"}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : null}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-2 text-sm font-semibold text-[#1C1412] hover:text-[#5C0A0A]"
                  >
                    {item.name}
                  </Link>

                  {(item.size || item.color) && (
                    <p className="mt-0.5 text-xs text-[#6B5E58]">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </p>
                  )}

                  <p className="mt-1 text-sm font-bold text-[#1C1412]">
                    ৳{Number(item.price || 0).toLocaleString()}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-[#E8DFD8]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(
                            item.id,
                            item.size,
                            item.color,
                            item.qty - 1
                          )
                        }
                        className="p-1.5 text-[#5C0A0A]"
                      >
                        <FiMinus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-[#1C1412]">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(
                            item.id,
                            item.size,
                            item.color,
                            item.qty + 1
                          )
                        }
                        className="p-1.5 text-[#5C0A0A]"
                      >
                        <FiPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleRemove(item.id, item.size, item.color)
                      }
                      className="rounded-lg p-2 text-[#6B5E58] hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove"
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
              <span className="text-[#5C0A0A]">
                {lang === "bn" ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
              </span>
            </div>
            <div className="mt-4 flex justify-between border-t border-[#E8DFD8] pt-4 text-base font-bold text-[#1C1412]">
              <span>{lang === "bn" ? "মোট" : "Total"}</span>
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
              {lang === "bn" ? "কেনাকাটা চালিয়ে যান" : "Continue Shopping"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}