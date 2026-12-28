"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiPackage,
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiHome,
} from "react-icons/fi";
import { getOrderById } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

const STATUS_STEPS = [
  { key: "pending", labelEn: "Pending", labelBn: "অপেক্ষমাণ", icon: FiClock },
  {
    key: "confirmed",
    labelEn: "Confirmed",
    labelBn: "নিশ্চিত",
    icon: FiCheckCircle,
  },
  { key: "shipped", labelEn: "Shipped", labelBn: "পাঠানো হয়েছে", icon: FiTruck },
  {
    key: "delivered",
    labelEn: "Delivered",
    labelBn: "ডেলিভারি সম্পন্ন",
    icon: FiHome,
  },
];

const STATUS_BN = {
  pending: "অপেক্ষমাণ",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "ডেলিভারি সম্পন্ন",
  cancelled: "বাতিল",
};

function statusIndex(status) {
  const i = STATUS_STEPS.findIndex(
    (s) => s.key === String(status || "").toLowerCase()
  );
  return i >= 0 ? i : 0;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const initialId = searchParams.get("orderId") || "";

  const [query, setQuery] = useState(initialId);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchOrder = async (id) => {
    const trimmed = id.trim();
    if (!trimmed) {
      const msg = isBn
        ? "অর্ডার আইডি দিন (যেমন MKD-1001)"
        : "Enter an order ID (e.g. MKD-1001)";
      setError(msg);
      setOrder(null);
      toast.error(msg);
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const data = await getOrderById(trimmed);
      if (!data) {
        const msg = isBn
          ? "অর্ডার পাওয়া যায়নি। আইডি যাচাই করে আবার চেষ্টা করুন।"
          : "Order not found. Check the ID and try again.";
        setOrder(null);
        setError(msg);
        toast.error(msg);
      } else {
        setOrder(data);
        setError("");
      }
    } catch {
      const msg = isBn
        ? "অর্ডার আনতে সমস্যা হচ্ছে। আবার চেষ্টা করুন।"
        : "Could not fetch order. Please try again.";
      setOrder(null);
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) fetchOrder(initialId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOrder(query);
    if (typeof window !== "undefined") {
      const url = query.trim()
        ? `/track-order?orderId=${encodeURIComponent(query.trim())}`
        : "/track-order";
      window.history.replaceState(null, "", url);
    }
  };

  const isCancelled =
    String(order?.status || "").toLowerCase() === "cancelled";
  const activeStep = order && !isCancelled ? statusIndex(order.status) : -1;
  const items = order?.items || [];
  const customer = order?.customer || {};
  const courier = order?.courier || null;

  const statusLabel = (status) => {
    const s = String(status || "pending").toLowerCase();
    return isBn ? STATUS_BN[s] || s : s;
  };

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] shadow-md shadow-[#5C0A0A]/25">
            <FiPackage className="h-7 w-7 text-[#FAF7F2]" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "আপনার অর্ডার ট্র্যাক করুন" : "Track your order"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "কনফার্মেশন থেকে অর্ডার আইডি দিন"
              : "Enter the order ID from your confirmation"}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B896]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isBn ? "যেমন MKD-1001" : "e.g. MKD-1001"}
              className="w-full rounded-xl border border-[#C9B896]/40 bg-white py-3 pl-10 pr-4 text-sm text-[#5C0A0A] outline-none placeholder:text-[#6B5E58]/60 focus:ring-2 focus:ring-[#C9B896]/40"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-md disabled:opacity-60"
          >
            {loading
              ? isBn
                ? "খোঁজা হচ্ছে..."
                : "Searching..."
              : isBn
                ? "ট্র্যাক করুন"
                : "Track"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-center text-sm text-[#5C0A0A]">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-[#C9B896]/40 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#C9B896]">
                    {isBn ? "অর্ডার আইডি" : "Order ID"}
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#5C0A0A]">
                    {order.orderId}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    isCancelled
                      ? "bg-[#7A1212]/15 text-[#7A1212]"
                      : "bg-[#5C0A0A] text-[#FAF7F2]"
                  }`}
                >
                  {statusLabel(order.status)}
                </span>
              </div>

              {isCancelled ? (
                <p className="mt-4 text-sm font-medium text-[#7A1212]">
                  {isBn
                    ? "এই অর্ডার বাতিল করা হয়েছে।"
                    : "This order was cancelled."}
                </p>
              ) : (
                <div className="mt-6">
                  <div className="flex justify-between">
                    {STATUS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const done = i <= activeStep;
                      return (
                        <div
                          key={step.key}
                          className="flex flex-1 flex-col items-center"
                        >
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${
                              done
                                ? "bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2]"
                                : "bg-[#E8DFD8] text-[#C9B896]"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <p
                            className={`mt-2 text-[10px] font-medium sm:text-xs ${
                              done ? "text-[#5C0A0A]" : "text-[#6B5E58]/60"
                            }`}
                          >
                            {isBn ? step.labelBn : step.labelEn}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="relative -mt-12 mb-8 px-[12%] sm:px-[14%]">
                    <div className="h-0.5 bg-[#E8DFD8]" />
                    <div
                      className="absolute left-[12%] top-0 h-0.5 bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] transition-all duration-500 sm:left-[14%]"
                      style={{
                        width:
                          activeStep <= 0
                            ? "0%"
                            : `${(activeStep / (STATUS_STEPS.length - 1)) * 76}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {courier?.tracking_code && (
                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/80 px-4 py-3">
                  <p className="text-xs font-semibold text-emerald-800">
                    {isBn ? "কুরিয়ার ট্র্যাকিং (Steadfast)" : "Courier tracking (Steadfast)"}
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-[#1C1412]">
                    {courier.tracking_code}
                  </p>
                  {courier.consignment_id && (
                    <p className="text-[11px] text-[#6B5E58]">
                      ID: {courier.consignment_id}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4 grid gap-3 border-t border-[#E8DFD8] pt-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#6B5E58]">
                    {isBn ? "গ্রাহক" : "Customer"}
                  </p>
                  <p className="font-medium text-[#5C0A0A]">
                    {customer.name || "—"}
                  </p>
                  <p className="text-[#6B5E58]">{customer.phone || ""}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B5E58]">
                    {isBn ? "ঠিকানা" : "Address"}
                  </p>
                  <p className="text-[#5C0A0A]">{customer.address || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B5E58]">
                    {isBn ? "পেমেন্ট" : "Payment"}
                  </p>
                  <p className="font-medium text-[#5C0A0A]">
                    {order.paymentMethod === "COD"
                      ? isBn
                        ? "ক্যাশ অন ডেলিভারি"
                        : "COD"
                      : order.paymentMethod || "COD"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B5E58]">
                    {isBn ? "সর্বমোট" : "Total"}
                  </p>
                  <p className="font-bold text-[#5C0A0A]">
                    ৳{Number(order.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {items.length > 0 && (
              <div className="rounded-2xl border border-[#C9B896]/40 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold text-[#5C0A0A]">
                  {isBn ? `পণ্য (${items.length})` : `Items (${items.length})`}
                </h2>
                <ul className="mt-3 space-y-3">
                  {items.map((item, i) => (
                    <li
                      key={i}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#5C0A0A]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6B5E58]">
                          {[
                            `${isBn ? "পরিমাণ" : "Qty"} ${item.qty}`,
                            item.size,
                            item.chest
                              ? isBn
                                ? `চেস্ট ${item.chest}`
                                : `Chest ${item.chest}`
                              : null,
                            item.color,
                            item.withHijab
                              ? isBn
                                ? "হিজাবসহ"
                                : "with hijab"
                              : item.withHijab === false
                                ? isBn
                                  ? "হিজাব ছাড়া"
                                  : "without hijab"
                                : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold text-[#5C0A0A]">
                        ৳
                        {Number(
                          (item.price || 0) * (item.qty || 1)
                        ).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!order && !error && searched && !loading && (
          <p className="mt-8 text-center text-sm text-[#6B5E58]">
            {isBn ? "দেখানোর মতো কোনো অর্ডার নেই" : "No order to show"}
          </p>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="text-sm font-medium text-[#5C0A0A] hover:underline"
          >
            {isBn ? "← শপিং চালিয়ে যান" : "← Continue shopping"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
          <p className="text-sm text-[#C9B896]">...</p>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}