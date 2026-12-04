"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { placeOrder } from "@/lib/api";

export default function CheckoutClient() {
  const router = useRouter();
  const { cart, ready, totalItems, totalPrice, clearCart } = useCart();
  const { lang } = useLanguage();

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
      const msg =
        lang === "bn"
          ? "নাম, ফোন ও ঠিকানা আবশ্যক।"
          : "Name, phone and address are required.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!cart.length) {
      const msg =
        lang === "bn" ? "আপনার কার্ট খালি।" : "Your cart is empty.";
      setError(msg);
      toast.error(msg);
      return;
    }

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
      toast.success(
        lang === "bn" ? "অর্ডার সফল হয়েছে!" : "Order placed successfully!"
      );
      router.push(
        `/order-success?orderId=${encodeURIComponent(orderId)}`
      );
    } catch (err) {
      const msg =
        err.message ||
        (lang === "bn"
          ? "কিছু ভুল হয়েছে। আবার চেষ্টা করুন।"
          : "Something went wrong. Please try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 px-4 py-3 text-sm text-[#1C1412] outline-none ring-[#C9B896]/40 focus:ring-2";

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
        <p className="text-sm text-[#C9B896]">
          {lang === "bn" ? "লোড হচ্ছে..." : "Loading..."}
        </p>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F7F3EE] px-4">
        <FiShoppingBag className="mb-4 h-12 w-12 text-[#C9B896]" />
        <h1 className="text-xl font-bold text-[#1C1412]">
          {lang === "bn" ? "কার্ট খালি" : "Cart is empty"}
        </h1>
        <p className="mt-2 text-sm text-[#6B5E58]">
          {lang === "bn"
            ? "চেকআউটের আগে প্রোডাক্ট যোগ করুন।"
            : "Add products before checkout."}
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2]"
        >
          {lang === "bn" ? "প্রোডাক্ট দেখুন" : "Browse Products"}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/cart"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#5C0A0A] hover:underline"
        >
          <FiArrowLeft className="h-4 w-4" />
          {lang === "bn" ? "কার্টে ফিরুন" : "Back to cart"}
        </Link>

        <h1 className="text-2xl font-bold text-[#1C1412]">
          {lang === "bn" ? "চেকআউট" : "Checkout"}
        </h1>
        <p className="mt-1 text-sm text-[#6B5E58]">
          {lang === "bn"
            ? "ক্যাশ অন ডেলিভারি · পণ্য পেয়ে টাকা দিন"
            : "Cash on Delivery · Pay when you receive"}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-semibold text-[#1C1412]">
                {lang === "bn" ? "ডেলিভারি বিবরণ" : "Delivery details"}
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "পুরো নাম *" : "Full name *"}
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    required
                    placeholder={lang === "bn" ? "আপনার নাম" : "Your name"}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "ফোন নম্বর *" : "Phone number *"}
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={onChange}
                    required
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "সম্পূর্ণ ঠিকানা *" : "Full address *"}
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    required
                    rows={3}
                    placeholder={
                      lang === "bn"
                        ? "বাড়ি, রোড, এলাকা, জেলা"
                        : "House, road, area, district"
                    }
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "নোট (ঐচ্ছিক)" : "Note (optional)"}
                  </label>
                  <input
                    name="note"
                    value={form.note}
                    onChange={onChange}
                    placeholder={
                      lang === "bn"
                        ? "ডেলিভারি নোট"
                        : "Any delivery note"
                    }
                    className={inputClass}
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
              className="w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? lang === "bn"
                  ? "অর্ডার হচ্ছে..."
                  : "Placing order..."
                : lang === "bn"
                  ? "অর্ডার করুন (COD)"
                  : "Place Order (COD)"}
            </button>
          </form>

          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[#1C1412]">
                {lang === "bn" ? "অর্ডার সামারি" : "Order summary"}
              </h2>

              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                {cart.map((item) => (
                  <li
                    key={`${item.id}-${item.size}-${item.color}`}
                    className="flex gap-3"
                  >
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F0E6E4]">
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
                      <p className="line-clamp-1 text-xs font-medium text-[#1C1412]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6B5E58]">
                        Qty {item.qty}
                        {item.size ? ` · ${item.size}` : ""}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                      <p className="text-xs font-semibold text-[#1C1412]">
                        ৳{Number(item.price * item.qty).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-[#E8DFD8] pt-4 text-sm">
                <div className="flex justify-between text-[#6B5E58]">
                  <span>
                    {lang === "bn" ? "আইটেম" : "Items"} ({totalItems})
                  </span>
                  <span>৳{Number(totalPrice).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#6B5E58]">
                  <span>{lang === "bn" ? "পেমেন্ট" : "Payment"}</span>
                  <span className="font-medium text-[#5C0A0A]">COD</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1C1412]">
                  <span>{lang === "bn" ? "মোট" : "Total"}</span>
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