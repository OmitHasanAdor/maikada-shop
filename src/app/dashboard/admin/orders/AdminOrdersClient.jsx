"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  sendOrderToCourier,
  updateOrder,
} from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";
import { getDeliveryFee } from "@/lib/delivery";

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

function hasWithHijab(item) {
  if (typeof item?.withHijab === "boolean") return item.withHijab;
  if (typeof item?.hijabLabel === "string" && item.hijabLabel.trim()) {
    return !item.hijabLabel.toLowerCase().includes("without");
  }
  return false;
}

function formatWithHijabBadge(item, isBn) {
  if (!hasWithHijab(item)) return null;
  const base = isBn ? "হিজাবসহ" : "With Hijab";
  return item?.hijabSize ? `${base} (${item.hijabSize})` : base;
}

function normalizeOrdersResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchOrdersWithRetry(retries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const data = await getOrders();
      return normalizeOrdersResponse(data);
    } catch (err) {
      lastError = err;
      if (attempt < retries) await wait(700 * (attempt + 1));
    }
  }
  throw lastError;
}

function calcFromItems(items, zone, discount = 0) {
  const subtotal = (items || []).reduce(
    (s, i) => s + Number(i.price || 0) * Number(i.qty || 1),
    0
  );
  const deliveryFee = getDeliveryFee(zone === "outside" ? "outside" : "inside");
  const disc = Math.min(Number(discount) || 0, subtotal);
  const totalPrice = Math.max(0, subtotal - disc) + deliveryFee;
  const totalItems = (items || []).reduce((s, i) => s + Number(i.qty || 1), 0);
  return { subtotal, deliveryFee, totalPrice, totalItems, discount: disc };
}

export default function AdminOrdersClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";
  const searchParams = useSearchParams();
  const statusFilter = (searchParams.get("status") || "").toLowerCase();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [courierBusy, setCourierBusy] = useState("");
  const [deleteOrderId, setDeleteOrderId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [q, setQ] = useState("");

  const [editOrder, setEditOrder] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  const loadSeqRef = useRef(0);

  const statusLabel = (key) => {
    const s = STATUSES.find((x) => x.key === key);
    return s ? (isBn ? s.labelBn : s.labelEn) : key;
  };

  const toggleExpand = (key) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const load = useCallback(
    async ({ silent = false } = {}) => {
      const seq = ++loadSeqRef.current;
      if (!silent) setLoading(true);
      setError("");
      try {
        const list = await fetchOrdersWithRetry(2);
        if (seq !== loadSeqRef.current) return;
        setOrders(list);
      } catch (e) {
        if (seq !== loadSeqRef.current) return;
        const msg =
          e?.message ||
          (isBn ? "অর্ডার লোড করতে ব্যর্থ" : "Failed to load orders");
        setError(msg);
        if (!silent) toast.error(msg);
      } finally {
        if (seq === loadSeqRef.current) setLoading(false);
      }
    },
    [isBn]
  );

  useEffect(() => {
    load();
  }, [load]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (
        statusFilter &&
        String(o.status || "").toLowerCase() !== statusFilter
      ) {
        return false;
      }
      const s = q.trim().toLowerCase();
      if (!s) return true;
      const blob = [
        o.orderId,
        o.customer?.name,
        o.customer?.phone,
        o.customer?.address,
        o.customer?.note,
        o.clientIp,
        o.courier?.tracking_code,
        o.courier?.consignment_id,
        o.promoCode,
        o.status,
        ...(o.items || []).flatMap((i) => [
          i.name,
          i.color,
          i.size,
          i.slug,
          i.productId,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(s);
    });
  }, [orders, statusFilter, q]);

  const openEdit = (order) => {
    setEditOrder(order);
    setEditForm({
      name: order.customer?.name || "",
      phone: order.customer?.phone || "",
      address: order.customer?.address || "",
      note: order.customer?.note || "",
      deliveryZone: order.deliveryZone === "outside" ? "outside" : "inside",
      discount: Number(order.discount) || 0,
      promoCode: order.promoCode || "",
      items: (order.items || []).map((it) => ({
        ...it,
        qty: Number(it.qty) || 1,
        price: Number(it.price) || 0,
        size: it.size || "",
        color: it.color || "",
        chest: it.chest || "",
        withHijab: hasWithHijab(it),
        hijabSize: it.hijabSize || "",
      })),
    });
  };

  const closeEdit = () => {
    if (editSaving) return;
    setEditOrder(null);
    setEditForm(null);
  };

  const updateEditItem = (idx, patch) => {
    setEditForm((f) => {
      const items = [...f.items];
      items[idx] = { ...items[idx], ...patch };
      return { ...f, items };
    });
  };

  const removeEditItem = (idx) => {
    setEditForm((f) => ({
      ...f,
      items: f.items.filter((_, i) => i !== idx),
    }));
  };

  const saveEdit = async () => {
    if (!editOrder || !editForm) return;
    if (
      !editForm.name.trim() ||
      !editForm.phone.trim() ||
      !editForm.address.trim()
    ) {
      toast.error(
        isBn ? "নাম, ফোন ও ঠিকানা লাগবে" : "Name, phone, address required"
      );
      return;
    }
    if (!editForm.items.length) {
      toast.error(isBn ? "অন্তত একটি আইটেম রাখুন" : "Keep at least one item");
      return;
    }

    const totals = calcFromItems(
      editForm.items,
      editForm.deliveryZone,
      editForm.discount
    );

    const payload = {
      customer: {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        address: editForm.address.trim(),
        note: editForm.note.trim() || "",
      },
      items: editForm.items.map((it) => ({
        productId: it.productId,
        slug: it.slug,
        name: it.name,
        price: Number(it.price) || 0,
        qty: Math.max(1, Number(it.qty) || 1),
        size: it.size || "",
        color: it.color || "",
        chest: it.chest || "",
        withHijab: Boolean(it.withHijab),
        hijabSize: it.withHijab ? it.hijabSize || "" : "",
        hijabLabel: it.withHijab ? "with-hijab" : "without-hijab",
        image: it.image || "",
      })),
      deliveryZone: editForm.deliveryZone,
      deliveryFee: totals.deliveryFee,
      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: editForm.promoCode || null,
      totalItems: totals.totalItems,
      totalPrice: totals.totalPrice,
    };

    setEditSaving(true);
    try {
      const data = await updateOrder(editOrder.orderId, payload);
      const updated = data.order || { ...editOrder, ...payload };
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === editOrder.orderId ? { ...o, ...updated } : o
        )
      );
      toast.success(isBn ? "অর্ডার আপডেট হয়েছে" : "Order updated");
      closeEdit();
    } catch (e) {
      toast.error(e.message || "Update failed");
    } finally {
      setEditSaving(false);
    }
  };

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
                status: o.status === "pending" ? "confirmed" : o.status,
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
      setOrders((prev) => prev.filter((o) => o.orderId !== deleteOrderId));
      toast.success(isBn ? "অর্ডার মুছে ফেলা হয়েছে" : "Order deleted");
      setDeleteOrderId(null);
    } catch (e) {
      toast.error(e.message || (isBn ? "মুছতে ব্যর্থ" : "Delete failed"));
    } finally {
      setDeleting(false);
    }
  };

  const editTotals =
    editForm &&
    calcFromItems(editForm.items, editForm.deliveryZone, editForm.discount);

  const inputCls =
    "w-full rounded-lg border border-[#E8DFD8] bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#C9B896]/40";

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "অর্ডার" : "Orders"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "COD · Steadfast · সার্চ · এডিট"
              : "COD · Steadfast · search · edit"}
            {statusFilter ? ` · ${statusFilter}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => load()}
          className="rounded-xl border border-[#C9B896]/40 bg-white px-4 py-2 text-sm font-medium text-[#5C0A0A] transition hover:border-[#C9B896] hover:bg-[#FBF8F1]"
        >
          {isBn ? "রিফ্রেশ" : "Refresh"}
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B896]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              isBn
                ? "অর্ডার ID, নাম, ফোন, ঠিকানা, ট্র্যাকিং..."
                : "Order ID, name, phone, address, tracking..."
            }
            className="w-full rounded-xl border border-[#E8DFD8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#C9B896]/40"
          />
        </div>
        {statusFilter && (
          <Link
            href="/dashboard/admin/orders"
            className="text-sm font-medium text-[#5C0A0A] underline"
          >
            {isBn ? "সব স্ট্যাটাস দেখুন" : "Clear status filter"} ({statusFilter}
            )
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-sm text-[#5C0A0A]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => load()}
            className="rounded-lg border border-[#5C0A0A]/30 bg-white px-3 py-1 text-xs font-semibold hover:bg-[#FBF8F1]"
          >
            {isBn ? "আবার চেষ্টা করুন" : "Retry"}
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "অর্ডার লোড হচ্ছে..." : "Loading orders..."}
        </p>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#C9B896]/40 bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn ? "কোনো অর্ডার নেই।" : "No orders found."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C9B896]/40 bg-white shadow-sm">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD8] bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-[#6B5E58]">
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অর্ডার" : "Order"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "পণ্য ও ভ্যারিয়েন্ট" : "Items"}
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
                <th className="px-4 py-3 font-medium">
                  {isBn ? "তারিখ" : "Date"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অ্যাকশন" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const rowKey = order.orderId || order._id;
                const isExpanded = Boolean(expandedIds[rowKey]);
                const items = Array.isArray(order.items) ? order.items : [];
                const hasCourier = Boolean(
                  order.courier?.tracking_code ||
                    order.courier?.consignment_id
                );

                return (
                  <Fragment key={rowKey}>
                    <tr className="border-b border-[#E8DFD8] transition hover:bg-[#FBF8F1]/40">
                      <td className="px-4 py-3 align-top">
                        <p className="font-mono font-semibold text-[#5C0A0A]">
                          {order.orderId}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleExpand(rowKey)}
                          className="mt-1 text-xs font-medium text-[#5C0A0A] underline decoration-[#C9B896] underline-offset-2 hover:text-[#7A1212]"
                        >
                          {isExpanded
                            ? isBn
                              ? "বিস্তারিত লুকান"
                              : "Hide details"
                            : isBn
                              ? `${items.length}টি পণ্য দেখুন`
                              : `View ${items.length} item(s)`}
                        </button>
                      </td>

                      <td className="px-4 py-3 align-top">
                        <div className="space-y-2">
                          {items.map((item, idx) => {
                            const hijabBadge = formatWithHijabBadge(item, isBn);
                            return (
                              <div
                                key={`${item.productId || item.slug || idx}-${idx}`}
                                className="flex items-start gap-2.5"
                              >
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.name || "Product"}
                                    width={40}
                                    height={40}
                                    className="h-10 w-10 shrink-0 rounded-lg border border-[#E8DFD8] object-cover"
                                    unoptimized
                                  />
                                ) : null}
                                <div className="min-w-0">
                                  <p className="max-w-[240px] truncate text-xs font-semibold text-[#5C0A0A]">
                                    {item.name || "—"}
                                  </p>
                                  <div className="mt-0.5 flex flex-wrap gap-1 text-[11px] text-[#6B5E58]">
                                    {item.color && (
                                      <span className="rounded bg-[#FBF8F1] px-1.5 py-0.5 ring-1 ring-[#E8DFD8]">
                                        {item.color}
                                      </span>
                                    )}
                                    {item.size && (
                                      <span className="rounded bg-[#FBF8F1] px-1.5 py-0.5 ring-1 ring-[#E8DFD8]">
                                        {isBn ? "সাইজ" : "Size"}: {item.size}
                                      </span>
                                    )}
                                    {item.chest && (
                                      <span className="rounded bg-[#FBF8F1] px-1.5 py-0.5 ring-1 ring-[#E8DFD8]">
                                        {isBn ? "চেস্ট" : "Chest"}: {item.chest}
                                      </span>
                                    )}
                                    {hijabBadge && (
                                      <span className="rounded bg-[#FBF8F1] px-1.5 py-0.5 font-medium text-[#5C0A0A] ring-1 ring-[#C9B896]/60">
                                        {hijabBadge}
                                      </span>
                                    )}
                                    <span className="rounded bg-[#FBF8F1] px-1.5 py-0.5 font-medium text-[#5C0A0A] ring-1 ring-[#E8DFD8]">
                                      ×{item.qty || 1}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top">
                        <p className="font-medium text-[#5C0A0A]">
                          {order.customer?.name || "—"}
                        </p>
                        <p className="text-xs text-[#6B5E58]">
                          {order.customer?.phone || ""}
                        </p>
                        <p className="max-w-[180px] truncate text-[11px] text-[#6B5E58]">
                          {order.customer?.address || ""}
                        </p>
                      </td>

                      <td className="px-4 py-3 align-top font-semibold text-[#5C0A0A]">
                        ৳{Number(order.totalPrice || 0).toLocaleString()}
                        <p className="text-[11px] font-normal text-[#6B5E58]">
                          {order.paymentMethod || "COD"} ·{" "}
                          {order.deliveryZone === "outside"
                            ? isBn
                              ? "ঢাকার বাইরে"
                              : "Outside"
                            : isBn
                              ? "ঢাকার ভেতরে"
                              : "Inside"}
                        </p>
                      </td>

                      <td className="px-4 py-3 align-top">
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

                      <td className="px-4 py-3 align-top text-xs">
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

                      <td className="px-4 py-3 align-top text-xs text-[#6B5E58]">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              isBn ? "bn-BD" : "en-GB"
                            )
                          : "—"}
                        {order.clientIp && (
                          <p className="mt-0.5 font-mono text-[10px]">
                            {order.clientIp}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top">
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(order)}
                            className="text-left text-xs font-semibold text-[#5C0A0A] hover:underline"
                          >
                            {isBn ? "এডিট" : "Edit"}
                          </button>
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

                    {isExpanded && (
                      <tr className="border-b border-[#E8DFD8] bg-[#FBF8F1]/60">
                        <td colSpan={8} className="px-5 py-4">
                          <div className="grid gap-4 lg:grid-cols-3">
                            <div className="lg:col-span-2">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C0A0A]">
                                {isBn
                                  ? "অর্ডারকৃত পণ্যের পূর্ণ বিবরণ"
                                  : "Ordered Items Breakdown"}
                              </p>
                              <div className="grid gap-2.5 sm:grid-cols-2">
                                {items.map((item, idx) => {
                                  const hijabBadge = formatWithHijabBadge(
                                    item,
                                    isBn
                                  );
                                  return (
                                    <div
                                      key={`detail-${item.productId || idx}-${idx}`}
                                      className="flex gap-3 rounded-xl border border-[#E8DFD8] bg-white p-3"
                                    >
                                      {item.image && (
                                        <Image
                                          src={item.image}
                                          alt={item.name || "Product"}
                                          width={56}
                                          height={64}
                                          className="h-16 w-14 shrink-0 rounded-lg border border-[#E8DFD8] object-cover"
                                          unoptimized
                                        />
                                      )}
                                      <div className="min-w-0 flex-1 text-xs">
                                        <p className="font-semibold text-[#5C0A0A]">
                                          {item.name || "—"}
                                        </p>
                                        <p className="mt-0.5 text-[#6B5E58]">
                                          {isBn ? "দাম" : "Price"}: ৳
                                          {Number(
                                            item.price || 0
                                          ).toLocaleString()}{" "}
                                          × {item.qty || 1}
                                        </p>
                                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                                          <span className="rounded bg-[#FBF8F1] px-2 py-0.5 text-[#5C0A0A]">
                                            {isBn ? "কালার" : "Color"}:{" "}
                                            <strong>{item.color || "—"}</strong>
                                          </span>
                                          <span className="rounded bg-[#FBF8F1] px-2 py-0.5 text-[#5C0A0A]">
                                            {isBn ? "সাইজ" : "Size"}:{" "}
                                            <strong>{item.size || "—"}</strong>
                                          </span>
                                          {item.chest && (
                                            <span className="rounded bg-[#FBF8F1] px-2 py-0.5 text-[#5C0A0A]">
                                              {isBn ? "চেস্ট" : "Chest"}:{" "}
                                              <strong>{item.chest}</strong>
                                            </span>
                                          )}
                                          {hijabBadge && (
                                            <span className="rounded bg-[#FBF8F1] px-2 py-0.5 text-[#5C0A0A] ring-1 ring-[#C9B896]/60">
                                              <strong>{hijabBadge}</strong>
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="rounded-xl border border-[#E8DFD8] bg-white p-3.5 text-xs">
                              <p className="mb-2 font-semibold uppercase tracking-wider text-[#5C0A0A]">
                                {isBn
                                  ? "বিল ও ডেলিভারি তথ্য"
                                  : "Billing & Notes"}
                              </p>
                              <div className="space-y-1.5 text-[#6B5E58]">
                                <div className="flex justify-between">
                                  <span>
                                    {isBn ? "সাবটোটাল" : "Subtotal"}
                                  </span>
                                  <span className="font-medium text-[#5C0A0A]">
                                    ৳
                                    {Number(
                                      order.subtotal || 0
                                    ).toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>
                                    {isBn ? "ডিসকাউন্ট" : "Discount"}
                                  </span>
                                  <span className="font-medium text-[#5C0A0A]">
                                    -৳
                                    {Number(
                                      order.discount || 0
                                    ).toLocaleString()}
                                    {order.promoCode
                                      ? ` (${order.promoCode})`
                                      : ""}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>
                                    {isBn ? "ডেলিভারি ফি" : "Delivery Fee"}
                                  </span>
                                  <span className="font-medium text-[#5C0A0A]">
                                    ৳
                                    {Number(
                                      order.deliveryFee || 0
                                    ).toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex justify-between border-t border-[#E8DFD8] pt-1.5 font-semibold text-[#5C0A0A]">
                                  <span>{isBn ? "সর্বমোট" : "Total"}</span>
                                  <span>
                                    ৳
                                    {Number(
                                      order.totalPrice || 0
                                    ).toLocaleString()}
                                  </span>
                                </div>
                                <div className="pt-2">
                                  <p className="font-medium text-[#5C0A0A]">
                                    {isBn ? "পূর্ণ ঠিকানা" : "Full Address"}:
                                  </p>
                                  <p>{order.customer?.address || "—"}</p>
                                </div>
                                {order.customer?.note && (
                                  <div className="pt-1">
                                    <p className="font-medium text-[#5C0A0A]">
                                      {isBn
                                        ? "কাস্টমার নোট"
                                        : "Customer Note"}
                                      :
                                    </p>
                                    <p>{order.customer.note}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editForm && editOrder && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close"
            onClick={closeEdit}
          />
          <div className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E8DFD8] px-4 py-3">
              <div>
                <p className="text-sm font-bold text-[#5C0A0A]">
                  {isBn ? "অর্ডার এডিট" : "Edit order"}
                </p>
                <p className="font-mono text-xs text-[#6B5E58]">
                  {editOrder.orderId}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                className="rounded-lg px-2 py-1 text-sm text-[#6B5E58] hover:bg-[#F0E6E4]"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              <p className="text-xs font-semibold uppercase text-[#6B5E58]">
                {isBn ? "গ্রাহক" : "Customer"}
              </p>
              <input
                className={inputCls}
                placeholder={isBn ? "নাম" : "Name"}
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, name: e.target.value }))
                }
              />
              <input
                className={inputCls}
                placeholder="01XXXXXXXXX"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
              <textarea
                className={inputCls}
                rows={2}
                placeholder={isBn ? "ঠিকানা" : "Address"}
                value={editForm.address}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, address: e.target.value }))
                }
              />
              <textarea
                className={inputCls}
                rows={2}
                placeholder={isBn ? "নোট" : "Note"}
                value={editForm.note}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, note: e.target.value }))
                }
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditForm((f) => ({ ...f, deliveryZone: "inside" }))
                  }
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                    editForm.deliveryZone === "inside"
                      ? "border-[#5C0A0A] bg-[#5C0A0A] text-white"
                      : "border-[#E8DFD8]"
                  }`}
                >
                  {isBn ? "ঢাকার ভিতরে ৳80" : "Inside ৳80"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditForm((f) => ({ ...f, deliveryZone: "outside" }))
                  }
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                    editForm.deliveryZone === "outside"
                      ? "border-[#5C0A0A] bg-[#5C0A0A] text-white"
                      : "border-[#E8DFD8]"
                  }`}
                >
                  {isBn ? "বাইরে ৳150" : "Outside ৳150"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#6B5E58]">
                    {isBn ? "ডিসকাউন্ট ৳" : "Discount ৳"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    className={inputCls}
                    value={editForm.discount}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        discount: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B5E58]">Promo</label>
                  <input
                    className={inputCls}
                    value={editForm.promoCode}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        promoCode: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <p className="text-xs font-semibold uppercase text-[#6B5E58]">
                {isBn ? "আইটেম" : "Items"}
              </p>
              {editForm.items.map((it, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-[#E8DFD8] bg-[#FBF8F1]/80 p-3"
                >
                  <p className="text-xs font-semibold text-[#5C0A0A]">
                    {it.name}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={inputCls}
                      placeholder="Color"
                      value={it.color}
                      onChange={(e) =>
                        updateEditItem(idx, { color: e.target.value })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Size / Long"
                      value={it.size}
                      onChange={(e) =>
                        updateEditItem(idx, { size: e.target.value })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Chest"
                      value={it.chest}
                      onChange={(e) =>
                        updateEditItem(idx, { chest: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      min={1}
                      className={inputCls}
                      placeholder="Qty"
                      value={it.qty}
                      onChange={(e) =>
                        updateEditItem(idx, {
                          qty: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      placeholder="Unit price"
                      value={it.price}
                      onChange={(e) =>
                        updateEditItem(idx, {
                          price: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#6B5E58]">
                    <input
                      type="checkbox"
                      checked={Boolean(it.withHijab)}
                      onChange={(e) =>
                        updateEditItem(idx, {
                          withHijab: e.target.checked,
                          hijabSize: e.target.checked ? it.hijabSize : "",
                        })
                      }
                    />
                    {isBn ? "হিজাবসহ" : "With hijab"}
                  </label>
                  {it.withHijab && (
                    <input
                      className={inputCls}
                      placeholder={isBn ? "হিজাব সাইজ" : "Hijab size"}
                      value={it.hijabSize}
                      onChange={(e) =>
                        updateEditItem(idx, { hijabSize: e.target.value })
                      }
                    />
                  )}
                  {editForm.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEditItem(idx)}
                      className="text-xs font-medium text-red-600"
                    >
                      {isBn ? "আইটেম সরান" : "Remove item"}
                    </button>
                  )}
                </div>
              ))}

              {editTotals && (
                <div className="rounded-xl border border-[#E8DFD8] bg-white p-3 text-xs">
                  <div className="flex justify-between text-[#6B5E58]">
                    <span>{isBn ? "সাবটোটাল" : "Subtotal"}</span>
                    <span>৳{editTotals.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[#6B5E58]">
                    <span>{isBn ? "ডিসকাউন্ট" : "Discount"}</span>
                    <span>−৳{editTotals.discount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[#6B5E58]">
                    <span>{isBn ? "ডেলিভারি" : "Delivery"}</span>
                    <span>৳{editTotals.deliveryFee}</span>
                  </div>
                  <div className="mt-1 flex justify-between font-bold text-[#5C0A0A]">
                    <span>{isBn ? "মোট" : "Total"}</span>
                    <span>৳{editTotals.totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t border-[#E8DFD8] px-4 py-3">
              <button
                type="button"
                onClick={closeEdit}
                disabled={editSaving}
                className="flex-1 rounded-xl border border-[#E8DFD8] py-2.5 text-sm font-semibold text-[#6B5E58]"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={editSaving}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-2.5 text-sm font-semibold text-[#FAF7F2] disabled:opacity-60"
              >
                {editSaving
                  ? "..."
                  : isBn
                    ? "সেভ করুন"
                    : "Save changes"}
              </button>
            </div>
          </div>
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