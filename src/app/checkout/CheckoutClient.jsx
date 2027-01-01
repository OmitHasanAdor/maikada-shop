"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { placeOrder, validatePromo } from "@/lib/api";
import { getDeliveryFee } from "@/lib/delivery";
import {
  trackInitiateCheckout,
  trackPurchase,
} from "@/lib/analytics";

/** BD mobile → digits only, must be 01XXXXXXXXX */
function normalizeBdPhone(raw) {
  let p = String(raw || "").replace(/\D/g, "");
  if (p.startsWith("880") && p.length >= 13) p = p.slice(2);
  if (p.length === 10 && p.startsWith("1")) p = "0" + p;
  return p;
}

function lineKey(item) {
  return [
    item.id,
    item.size,
    item.color,
    item.chest || "",
    item.withHijab ? 1 : 0,
    item.hijabSize || "",
  ].join("-");
}

function getCookie(name) {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(
    new RegExp(
      "(?:^|; )" +
        name.replace(/[$()*+./?[\\\]^{|}-]/g, "\\$&") +
        "=([^;]*)"
    )
  );
  return m ? decodeURIComponent(m[1]) : "";
}

export default function CheckoutClient() {
  const router = useRouter();
  const {
    cart,
    ready,
    totalItems,
    totalPrice,
    clearCart,
    setLineHijab,
  } = useCart();
  const { lang } = useLanguage();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
  });
  const [zone, setZone] = useState("inside");
  const [loading, setLoading] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promo, setPromo] = useState(null);

  const deliveryFee = getDeliveryFee(zone);
  const subtotal = Number(totalPrice) || 0;
  const discount = promo ? Number(promo.discount) || 0 : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const grandTotal = afterDiscount + deliveryFee;

  useEffect(() => {
    if (!ready || !cart.length) return;
    try {
      trackInitiateCheckout({
        value: subtotal,
        items: cart,
        numItems: totalItems,
      });
    } catch {
      /* optional */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (!promo?.code) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await validatePromo(promo.code, subtotal);
        if (!cancelled) setPromo(data);
      } catch {
        if (!cancelled) {
          setPromo(null);
          toast.error(
            lang === "bn"
              ? "প্রোমো আর প্রযোজ্য নয়"
              : "Promo no longer valid"
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const applyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoLoading(true);
    try {
      const data = await validatePromo(code, subtotal);
      setPromo(data);
      toast.success(
        lang === "bn"
          ? `প্রোমো প্রয়োগ · ৳${data.discount}`
          : `Promo applied · ৳${data.discount}`
      );
    } catch (err) {
      setPromo(null);
      toast.error(err.message || "Invalid code");
    } finally {
      setPromoLoading(false);
    }
  };

  const clearPromo = () => {
    setPromo(null);
    setPromoInput("");
  };

  const toggleHijab = (item) => {
    if (!item.showHijab && !Number(item.hijabAddonPrice)) {
      toast.error(
        lang === "bn"
          ? "এই আইটেমে হিজাব অপশন নেই"
          : "Hijab option not available for this item"
      );
      return;
    }
    setLineHijab(
      item.id,
      item.size,
      item.color,
      item.chest || "",
      item.withHijab,
      !item.withHijab,
      item.hijabSize || ""
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      toast.error(
        lang === "bn"
          ? "নাম, ফোন ও ঠিকানা আবশ্যক"
          : "Name, phone and address are required"
      );
      return;
    }

    const phone = normalizeBdPhone(form.phone);
    if (!/^01\d{9}$/.test(phone)) {
      toast.error(
        lang === "bn"
          ? "সঠিক মোবাইল দিন (01XXXXXXXXX)"
          : "Enter a valid BD mobile (01XXXXXXXXX)"
      );
      return;
    }

    if (!cart.length) {
      toast.error(lang === "bn" ? "কার্ট খালি" : "Cart is empty");
      return;
    }

    setLoading(true);

    try {
      const items = cart.map((item) => ({
        productId: item.id,
        slug: item.slug,
        name: item.name,
        price: item.price,
        qty: item.qty,
        size: item.size || "",
        color: item.color || "",
        chest: item.chest || "",
        withHijab: Boolean(item.withHijab),
        hijabSize: item.withHijab ? item.hijabSize || "" : "",
        hijabLabel: item.withHijab ? "with-hijab" : "without-hijab",
        image: item.image || "",
      }));

      const payload = {
        customer: {
          name: form.name.trim(),
          phone,
          address: form.address.trim(),
          note: form.note.trim() || "",
        },
        items,
        totalItems,
        subtotal,
        discount,
        promoCode: promo?.code || null,
        deliveryZone: zone,
        deliveryFee,
        totalPrice: grandTotal,
        paymentMethod: "COD",
        fbp: getCookie("_fbp") || undefined,
        fbc: getCookie("_fbc") || undefined,
      };

      const result = await placeOrder(payload);

      try {
        trackPurchase({
          orderId: result.orderId,
          value: grandTotal,
          items,
        });
      } catch {
        /* ignore */
      }

      clearCart();
      toast.success(lang === "bn" ? "অর্ডার সম্পন্ন!" : "Order placed!");

      const oid = result.orderId || "";
      router.push(
        oid
          ? `/order-success?orderId=${encodeURIComponent(oid)}`
          : "/order-success"
      );
    } catch (err) {
      const msg = err?.message || "Failed";
      if (/too many orders/i.test(msg) || err?.status === 429) {
        toast.error(
          lang === "bn"
            ? "এই নেটওয়ার্ক থেকে আজ অনেক অর্ডার হয়েছে। পরে চেষ্টা করুন বা সাপোর্টে যোগাযোগ করুন।"
            : msg
        );
      } else if (/duplicate order/i.test(msg) || err?.status === 409) {
        toast.error(
          lang === "bn"
            ? "অর্ডার আইডি কনফ্লিক্ট। আবার চেষ্টা করুন।"
            : "Order ID conflict. Please try again."
        );
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
        <p className="text-sm text-[#C9B896]">Loading...</p>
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
        <Link
          href="/products"
          className="mt-6 text-sm font-semibold text-[#5C0A0A] underline"
        >
          {lang === "bn" ? "শপে যান" : "Go to shop"}
        </Link>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-[#E8DFD8] bg-white px-4 py-3 text-sm outline-none focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/30";

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/cart"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[#5C0A0A] hover:underline"
        >
          <FiArrowLeft className="h-4 w-4" />
          {lang === "bn" ? "কার্টে ফিরুন" : "Back to cart"}
        </Link>

        <h1 className="text-2xl font-bold text-[#1C1412]">
          {lang === "bn" ? "অর্ডার সম্পূর্ণ করুন" : "Complete order"}
        </h1>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {lang === "bn" ? "আপনার নাম *" : "Full name *"}
              </label>
              <input
                name="name"
                required
                value={form.name}
                onChange={onChange}
                className={inputClass}
                disabled={loading}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {lang === "bn" ? "মোবাইল নাম্বার *" : "Phone *"}
              </label>
              <input
                name="phone"
                type="tel"
                required
                value={form.phone}
                onChange={onChange}
                className={inputClass}
                placeholder="01XXXXXXXXX"
                disabled={loading}
              />
              <p className="mt-1 text-[11px] text-[#6B5E58]">
                {lang === "bn"
                  ? "১১ ডিজিট · 01 দিয়ে শুরু (কুরিয়ারের জন্য প্রয়োজন)"
                  : "11 digits starting with 01 (required for courier)"}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {lang === "bn" ? "সম্পূর্ণ ঠিকানা *" : "Address *"}
              </label>
              <textarea
                name="address"
                required
                rows={3}
                value={form.address}
                onChange={onChange}
                className={inputClass}
                disabled={loading}
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#6B5E58]">
                {lang === "bn" ? "ডেলিভারি চার্জ *" : "Delivery *"}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setZone("inside")}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-left text-sm transition disabled:opacity-60 ${
                    zone === "inside"
                      ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                      : "border-[#E8DFD8] bg-white text-[#1C1412]"
                  }`}
                >
                  {lang === "bn" ? "ঢাকা সিটির ভিতরে" : "Inside Dhaka"}
                  <span className="mt-0.5 block text-xs opacity-90">৳80</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setZone("outside")}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-left text-sm transition disabled:opacity-60 ${
                    zone === "outside"
                      ? "border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2]"
                      : "border-[#E8DFD8] bg-white text-[#1C1412]"
                  }`}
                >
                  {lang === "bn" ? "ঢাকা সিটির বাইরে" : "Outside Dhaka"}
                  <span className="mt-0.5 block text-xs opacity-90">৳150</span>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {lang === "bn" ? "কুপন কোড (ঐচ্ছিক)" : "Coupon (optional)"}
              </label>
              <div className="flex gap-2">
                <input
                  value={promoInput}
                  onChange={(e) =>
                    setPromoInput(e.target.value.toUpperCase())
                  }
                  className={inputClass}
                  placeholder={lang === "bn" ? "কোড লিখুন" : "Enter code"}
                  disabled={Boolean(promo) || loading}
                />
                {promo ? (
                  <button
                    type="button"
                    onClick={clearPromo}
                    disabled={loading}
                    className="shrink-0 rounded-xl border border-[#E8DFD8] px-4 text-sm font-semibold text-[#5C0A0A] disabled:opacity-60"
                  >
                    {lang === "bn" ? "সরান" : "Remove"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={applyPromo}
                    disabled={promoLoading || !promoInput.trim() || loading}
                    className="shrink-0 rounded-xl bg-[#5C0A0A] px-4 text-sm font-semibold text-[#FAF7F2] disabled:opacity-50"
                  >
                    {promoLoading ? "..." : "Apply"}
                  </button>
                )}
              </div>
              {promo && (
                <p className="mt-1 text-xs font-medium text-emerald-700">
                  {promo.code} · −৳{Number(promo.discount).toLocaleString()}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {lang === "bn" ? "নোট (ঐচ্ছিক)" : "Note (optional)"}
              </label>
              <textarea
                name="note"
                rows={2}
                value={form.note}
                onChange={onChange}
                className={inputClass}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-sm font-semibold text-[#FAF7F2] shadow-md disabled:opacity-60"
            >
              {loading
                ? lang === "bn"
                  ? "অর্ডার হচ্ছে..."
                  : "Placing order..."
                : lang === "bn"
                  ? `অর্ডার কনফার্ম করুন · ৳${grandTotal.toLocaleString()}`
                  : `Confirm order · ৳${grandTotal.toLocaleString()}`}
            </button>
          </form>

          <div className="h-fit rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#1C1412]">
              {lang === "bn" ? "আপনার অর্ডার" : "Your order"}
            </h2>

            <ul className="mt-4 space-y-3">
              {cart.map((item) => (
                <li
                  key={lineKey(item)}
                  className="flex gap-3 border-b border-[#E8DFD8] pb-3 last:border-0"
                >
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F0E6E4]">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="48px"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-medium text-[#1C1412]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#6B5E58]">
                      {[
                        item.color,
                        item.size,
                        item.chest &&
                          (lang === "bn"
                            ? `চেস্ট ${item.chest}`
                            : `Chest ${item.chest}`),
                        `Qty ${item.qty}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    {(item.showHijab || Number(item.hijabAddonPrice) > 0) && (
                      <div className="mt-2 space-y-1.5">
                        <p
                          className={`text-xs font-semibold ${
                            item.withHijab
                              ? "text-[#5C0A0A]"
                              : "text-[#6B5E58]"
                          }`}
                        >
                          {item.withHijab
                            ? lang === "bn"
                              ? `✓ ম্যাচিং হিজাবসহ${
                                  item.hijabSize
                                    ? ` · সাইজ ${item.hijabSize}`
                                    : ""
                                }`
                              : `✓ With matching hijab${
                                  item.hijabSize
                                    ? ` · size ${item.hijabSize}`
                                    : ""
                                }`
                            : lang === "bn"
                              ? "এখন: হিজাব ছাড়া"
                              : "Now: without hijab"}
                        </p>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => toggleHijab(item)}
                          className={`w-full rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition disabled:opacity-60 sm:text-sm ${
                            item.withHijab
                              ? "border border-[#E8DFD8] bg-[#F7F3EE] text-[#5C0A0A] hover:bg-[#F0E6E4]"
                              : "border-2 border-[#5C0A0A] bg-[#5C0A0A] text-[#FAF7F2] shadow-sm hover:opacity-95"
                          }`}
                        >
                          {item.withHijab
                            ? lang === "bn"
                              ? "হিজাব বাদ দিন"
                              : "Remove matching hijab"
                            : lang === "bn"
                              ? `+ ম্যাচিং হিজাব যোগ করুন  (+৳${Number(
                                  item.hijabAddonPrice || 0
                                ).toLocaleString()})`
                              : `+ Add matching hijab  (+৳${Number(
                                  item.hijabAddonPrice || 0
                                ).toLocaleString()})`}
                        </button>
                      </div>
                    )}

                    <p className="mt-1 text-xs font-semibold text-[#1C1412]">
                      ৳{Number(item.price * item.qty).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#E8DFD8] pt-4 text-sm">
              <div className="flex justify-between text-[#6B5E58]">
                <span>
                  {lang === "bn" ? "সাবটোটাল" : "Subtotal"} ({totalItems})
                </span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    {lang === "bn" ? "ডিসকাউন্ট" : "Discount"}
                    {promo?.code ? ` (${promo.code})` : ""}
                  </span>
                  <span>−৳{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B5E58]">
                <span>{lang === "bn" ? "ডেলিভারি" : "Delivery"}</span>
                <span>৳{deliveryFee}</span>
              </div>
              <div className="flex justify-between text-[#6B5E58]">
                <span>{lang === "bn" ? "পেমেন্ট" : "Payment"}</span>
                <span className="font-medium text-[#5C0A0A]">COD</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1C1412]">
                <span>{lang === "bn" ? "মোট" : "Total"}</span>
                <span>৳{grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}