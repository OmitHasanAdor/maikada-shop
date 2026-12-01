"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const {
    cart,
    ready,
    updateQty,
    removeFromCart,
    totalItems,
    totalPrice,
  } = useCart();

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
        <p className="text-sm text-rose-400">Loading cart...</p>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FBF8F1] px-4">
        <FiShoppingBag className="mb-4 h-12 w-12 text-rose-200" />
        <h1 className="text-xl font-bold text-gray-800">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-500">
          Add something modest and beautiful.
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-md"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Shopping Cart{" "}
          <span className="text-base font-normal text-gray-400">
            ({totalItems} items)
          </span>
        </h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={String(item.id) + "-" + String(item.size) + "-" + String(item.color)}
                className="flex gap-4 rounded-2xl border border-rose-100 bg-white p-3 shadow-sm sm:p-4"
              >
                <Link
                  href={"/products/" + item.slug}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-rose-50"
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
                    href={"/products/" + item.slug}
                    className="line-clamp-2 text-sm font-semibold text-gray-800 hover:text-rose-500"
                  >
                    {item.name}
                  </Link>

                  {(item.size || item.color) && (
                    <p className="mt-0.5 text-xs text-gray-400">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </p>
                  )}

                  <p className="mt-1 text-sm font-bold text-gray-900">
                    ৳{Number(item.price || 0).toLocaleString()}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-rose-100">
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.id, item.size, item.color, item.qty - 1)
                        }
                        className="p-1.5 text-rose-400"
                      >
                        <FiMinus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.id, item.size, item.color, item.qty + 1)
                        }
                        className="p-1.5 text-rose-400"
                      >
                        <FiPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.id, item.size, item.color)
                      }
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-800">
              Order Summary
            </h2>
            <div className="mt-4 flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>৳{Number(totalPrice || 0).toLocaleString()}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-gray-500">
              <span>Delivery</span>
              <span className="text-rose-500">Cash on Delivery</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-rose-50 pt-4 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>৳{Number(totalPrice || 0).toLocaleString()}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-5 block rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 py-3 text-center text-sm font-semibold text-white shadow-md"
            >
              Proceed to Checkout
            </Link>
            <Link
              href="/products"
              className="mt-3 block text-center text-sm text-rose-500 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}