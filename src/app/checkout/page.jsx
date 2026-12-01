"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { placeOrder } from "@/lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, ready, totalItems, totalPrice, clearCart } = useCart();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Name, phone and address are required.");
      return;
    }

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    // block if any item might be problematic — basic check
    setLoading(true);
    try {
      const payload = {
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          note: form.note.trim() || "",
        },
        items: cart.map((item) => ({
          productId: item.id,
          slug: item.slug,
          name: item.name,
          price: item.price,
          qty: item.qty,
          size: item.size || "",
          color: item.color || "",
          image: item.image || "",
        })),
        totalItems,
        totalPrice,
        paymentMethod: "COD",
      };

      const result = await placeOrder(payload);
      const orderId = result.orderId;

      clearCart();
      router.push(`/order-success?orderId=${encodeURIComponent(orderId)}`);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
        <p className="text-sm text-rose-400">Loading...</p>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FBF8F1] px-4">
        <FiShoppingBag className="mb-4 h-12 w-12 text-rose-200" />
        <h1 className="text-xl font-bold text-gray-800">Cart is empty</h1>
        <p className="mt-2 text-sm text-gray-500">
          Add products before checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/cart"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-rose-500 hover:underline"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to cart
        </Link>

        <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>
        <p className="mt-1 text-sm text-gray-500">
          Cash on Delivery · Pay when you receive
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 lg:col-span-3"
          >
            <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-semibold text-gray-800">
                Delivery details
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Full name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    required
                    placeholder="Your name"
                    className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-4 py-3 text-sm outline-none ring-rose-200 focus:ring-2"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Phone number *
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={onChange}
                    required
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-4 py-3 text-sm outline-none ring-rose-200 focus:ring-2"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Full address *
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    required
                    rows={3}
                    placeholder="House, road, area, district"
                    className="w-full resize-none rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-4 py-3 text-sm outline-none ring-rose-200 focus:ring-2"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Note (optional)
                  </label>
                  <input
                    name="note"
                    value={form.note}
                    onChange={onChange}
                    placeholder="Any delivery note"
                    className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-4 py-3 text-sm outline-none ring-rose-200 focus:ring-2"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-200/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Placing order..." : "Place Order (COD)"}
            </button>
          </form>

          {/* Summary */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-gray-800">
                Order summary
              </h2>

              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                {cart.map((item) => (
                  <li
                    key={`${item.id}-${item.size}-${item.color}`}
                    className="flex gap-3"
                  >
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-rose-50">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-medium text-gray-800">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Qty {item.qty}
                        {item.size ? ` · ${item.size}` : ""}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                      <p className="text-xs font-semibold text-gray-700">
                        ৳{Number(item.price * item.qty).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-rose-50 pt-4 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Items ({totalItems})</span>
                  <span>৳{Number(totalPrice).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Payment</span>
                  <span className="font-medium text-rose-500">COD</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span>৳{Number(totalPrice).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}