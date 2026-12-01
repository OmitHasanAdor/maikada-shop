"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiPackage,
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiHome,
} from "react-icons/fi";
import { getOrderById } from "@/lib/api";

const STATUS_STEPS = [
  { key: "pending", label: "Pending", icon: FiClock },
  { key: "confirmed", label: "Confirmed", icon: FiCheckCircle },
  { key: "shipped", label: "Shipped", icon: FiTruck },
  { key: "delivered", label: "Delivered", icon: FiHome },
];

function statusIndex(status) {
  const i = STATUS_STEPS.findIndex(
    (s) => s.key === String(status || "").toLowerCase()
  );
  return i >= 0 ? i : 0;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("orderId") || "";

  const [orderId, setOrderId] = useState(initialId);
  const [query, setQuery] = useState(initialId);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchOrder = async (id) => {
    const trimmed = id.trim();
    if (!trimmed) {
      setError("Enter an order ID (e.g. MKD-1001)");
      setOrder(null);
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const data = await getOrderById(trimmed);
      if (!data) {
        setOrder(null);
        setError("Order not found. Check the ID and try again.");
      } else {
        setOrder(data);
        setError("");
      }
    } catch {
      setOrder(null);
      setError("Could not fetch order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      fetchOrder(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setOrderId(query);
    fetchOrder(query);
    // update URL without full reload feel
    if (typeof window !== "undefined") {
      const url = query.trim()
        ? `/track-order?orderId=${encodeURIComponent(query.trim())}`
        : "/track-order";
      window.history.replaceState(null, "", url);
    }
  };

  const activeStep = order ? statusIndex(order.status) : -1;
  const items = order?.items || [];
  const customer = order?.customer || {};

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-pink-500 shadow-md shadow-rose-200/50">
            <FiPackage className="h-7 w-7 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-800">
            Track your order
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Enter the order ID from your confirmation message
          </p>
        </div>

        {/* Search form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-300" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. MKD-1001"
              className="w-full rounded-xl border border-rose-100 bg-white py-3 pl-10 pr-4 text-sm outline-none ring-rose-200 focus:ring-2"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-md disabled:opacity-60"
          >
            {loading ? "Searching..." : "Track"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Result */}
        {order && (
          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-rose-400">
                    Order ID
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-gray-800">
                    {order.orderId}
                  </p>
                </div>
                <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold capitalize text-rose-500">
                  {order.status || "pending"}
                </span>
              </div>

              {/* Status timeline */}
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
                              ? "bg-gradient-to-br from-rose-400 to-pink-500 text-white"
                              : "bg-rose-50 text-rose-200"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <p
                          className={`mt-2 text-[10px] font-medium sm:text-xs ${
                            done ? "text-rose-500" : "text-gray-300"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="relative -mt-12 mb-8 px-[12%] sm:px-[14%]">
                  <div className="h-0.5 bg-rose-100" />
                  <div
                    className="absolute left-[12%] top-0 h-0.5 bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-500 sm:left-[14%]"
                    style={{
                      width:
                        activeStep <= 0
                          ? "0%"
                          : `${(activeStep / (STATUS_STEPS.length - 1)) * 76}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-2 grid gap-3 border-t border-rose-50 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-400">Customer</p>
                  <p className="font-medium text-gray-800">
                    {customer.name || "—"}
                  </p>
                  <p className="text-gray-500">{customer.phone || ""}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Address</p>
                  <p className="text-gray-700">{customer.address || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Payment</p>
                  <p className="font-medium text-rose-500">
                    {order.paymentMethod || "COD"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Total</p>
                  <p className="font-bold text-gray-800">
                    ৳{Number(order.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Items */}
            {items.length > 0 && (
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold text-gray-800">
                  Items ({items.length})
                </h2>
                <ul className="mt-3 space-y-3">
                  {items.map((item, i) => (
                    <li
                      key={i}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800">
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          Qty {item.qty}
                          {item.size ? ` · ${item.size}` : ""}
                          {item.color ? ` · ${item.color}` : ""}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold text-gray-700">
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
          <p className="mt-8 text-center text-sm text-gray-400">
            No order to show
          </p>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="text-sm text-rose-500 hover:underline"
          >
            ← Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
          <p className="text-sm text-rose-400">Loading...</p>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}