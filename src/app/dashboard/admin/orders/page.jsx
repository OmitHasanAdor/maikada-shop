"use client";

import { useEffect, useState } from "react";
import { getOrders, updateOrderStatus } from "@/lib/api";

const STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const statusColor = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const load = () => {
    setLoading(true);
    getOrders()
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const onStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    setError("");
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdating("");
    }
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
          <p className="mt-1 text-sm text-gray-500">
            COD orders · update status for tracking
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-rose-100 bg-white px-4 py-2 text-sm font-medium text-rose-500 hover:bg-rose-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-rose-400">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-rose-100 bg-white py-16 text-center text-sm text-gray-500">
          No orders yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-rose-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-rose-50 bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.orderId || order._id}
                  className="border-b border-rose-50 last:border-0"
                >
                  <td className="px-4 py-3">
                    <p className="font-mono font-semibold text-gray-800">
                      {order.orderId}
                    </p>
                    <p className="text-xs text-gray-400">
                      {(order.items || []).length} item(s)
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">
                      {order.customer?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {order.customer?.phone || ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    ৳{Number(order.totalPrice || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-rose-500">
                    {order.paymentMethod || "COD"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status || "pending"}
                      disabled={updating === order.orderId}
                      onChange={(e) =>
                        onStatusChange(order.orderId, e.target.value)
                      }
                      className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold capitalize outline-none ring-1 ring-rose-100 ${
                        statusColor[order.status] || statusColor.pending
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}