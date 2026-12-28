"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  sendOrderToCourier,
} from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

const STATUSES = [
  { key: "pending", labelEn: "Pending", labelBn: "অপেক্ষমাণ" },
  { key: "confirmed", labelEn: "Confirmed", labelBn: "নিশ্চিত" },
  { key: "shipped", labelEn: "Shipped", labelBn: "পাঠানো হয়েছে" },
  { key: "delivered", labelEn: "Delivered", labelBn: "ডেলিভারি সম্পন্ন" },
  { key: "cancelled", labelEn: "Cancelled", labelBn: "বাতিল" },
];

const statusColor = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  shipped: "bg-purple-50 text-purple-700 ring-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-[#5C0A0A]/10 text-[#7A1212] ring-[#5C0A0A]/20",
};

export default function AdminOrdersClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [courierBusy, setCourierBusy] = useState("");
  const [deleteOrderId, setDeleteOrderId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const statusLabel = (key) => {
    const s = STATUSES.find((x) => x.key === key);
    return s ? (isBn ? s.labelBn : s.labelEn) : key;
  };

  const load = () => {
    setLoading(true);
    getOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((e) => {
        setError(e.message);
        toast.error(
          e.message ||
            (isBn ? "অর্ডার লোড করতে ব্যর্থ" : "Failed to load orders")
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    setError("");
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
      toast.success(
        isBn
          ? `স্ট্যাটাস “${statusLabel(status)}” এ আপডেট হয়েছে`
          : `Status updated to “${statusLabel(status)}”`
      );
    } catch (e) {
      setError(e.message);
      toast.error(
        e.message ||
          (isBn ? "স্ট্যাটাস আপডেট ব্যর্থ" : "Failed to update status")
      );
    } finally {
      setUpdating("");
    }
  };

  const onSendCourier = async (orderId) => {
    setCourierBusy(orderId);
    try {
      const data = await sendOrderToCourier(orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? {
                ...o,
                courier: data.courier,
                status:
                  o.status === "pending" ? "confirmed" : o.status,
              }
            : o
        )
      );
      toast.success(
        isBn
          ? `Steadfast: ${data.courier?.tracking_code || "OK"}`
          : `Steadfast: ${data.courier?.tracking_code || "sent"}`
      );
    } catch (e) {
      toast.error(e.message || "Courier failed");
    } finally {
      setCourierBusy("");
    }
  };

  const confirmDeleteOrder = async () => {
    if (!deleteOrderId) return;
    setDeleting(true);
    try {
      await deleteOrder(deleteOrderId);
      setOrders((prev) =>
        prev.filter((o) => o.orderId !== deleteOrderId)
      );
      toast.success(isBn ? "অর্ডার মুছে ফেলা হয়েছে" : "Order deleted");
      setDeleteOrderId(null);
    } catch (e) {
      toast.error(e.message || (isBn ? "মুছতে ব্যর্থ" : "Delete failed"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "অর্ডার" : "Orders"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "COD · Steadfast · স্ট্যাটাস আপডেট"
              : "COD · Steadfast · update status"}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-[#C9B896]/40 bg-white px-4 py-2 text-sm font-medium text-[#5C0A0A] transition hover:border-[#C9B896] hover:bg-[#FBF8F1]"
        >
          {isBn ? "রিফ্রেশ" : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-sm text-[#5C0A0A]">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "অর্ডার লোড হচ্ছে..." : "Loading orders..."}
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#C9B896]/40 bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn ? "এখনো কোনো অর্ডার নেই।" : "No orders yet."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C9B896]/40 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD8] bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-[#6B5E58]">
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অর্ডার" : "Order"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "গ্রাহক" : "Customer"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "সর্বমোট" : "Total"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "স্ট্যাটাস" : "Status"}
                </th>
                <th className="px-4 py-3 font-medium">Courier</th>
                <th className="px-4 py-3 font-medium">IP</th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "তারিখ" : "Date"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অ্যাকশন" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const hasCourier = Boolean(
                  order.courier?.tracking_code ||
                    order.courier?.consignment_id
                );
                return (
                  <tr
                    key={order.orderId || order._id}
                    className="border-b border-[#E8DFD8] last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-[#5C0A0A]">
                        {order.orderId}
                      </p>
                      <p className="text-xs text-[#6B5E58]">
                        {(order.items || []).length} item(s)
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#5C0A0A]">
                        {order.customer?.name || "—"}
                      </p>
                      <p className="text-xs text-[#6B5E58]">
                        {order.customer?.phone || ""}
                      </p>
                      <p className="max-w-[180px] truncate text-[10px] text-[#6B5E58]">
                        {order.customer?.address || ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#5C0A0A]">
                      ৳{Number(order.totalPrice || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status || "pending"}
                        disabled={updating === order.orderId}
                        onChange={(e) =>
                          onStatusChange(order.orderId, e.target.value)
                        }
                        className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold capitalize outline-none ring-1 disabled:opacity-60 ${
                          statusColor[order.status] || statusColor.pending
                        }`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {isBn ? s.labelBn : s.labelEn}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {hasCourier ? (
                        <div>
                          <p className="font-mono font-semibold text-emerald-700">
                            {order.courier.tracking_code}
                          </p>
                          <p className="text-[10px] text-[#6B5E58]">
                            ID: {order.courier.consignment_id}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[#6B5E58]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[10px] text-[#6B5E58]">
                      {order.clientIp || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B5E58]">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString(
                            isBn ? "bn-BD" : "en-GB"
                          )
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1.5">
                        {!hasCourier && order.status !== "cancelled" && (
                          <button
                            type="button"
                            disabled={courierBusy === order.orderId}
                            onClick={() => onSendCourier(order.orderId)}
                            className="text-left text-xs font-semibold text-[#5C0A0A] hover:underline disabled:opacity-50"
                          >
                            {courierBusy === order.orderId
                              ? "..."
                              : isBn
                                ? "Steadfast পাঠাও"
                                : "Send Steadfast"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteOrderId(order.orderId)}
                          className="text-left text-xs font-medium text-[#7A1212] hover:underline"
                        >
                          {isBn ? "মুছুন" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!deleteOrderId}
        title={isBn ? "অর্ডার মুছবেন?" : "Delete order?"}
        message={
          isBn
            ? `${deleteOrderId || ""} স্থায়ীভাবে মুছে যাবে।`
            : `${deleteOrderId || ""} will be permanently deleted.`
        }
        confirmLabel={isBn ? "হ্যাঁ, মুছুন" : "Yes, delete"}
        cancelLabel={isBn ? "না" : "Cancel"}
        loading={deleting}
        onConfirm={confirmDeleteOrder}
        onCancel={() => !deleting && setDeleteOrderId(null)}
      />
    </div>
  );
}