"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiUsers, FiPhone, FiMapPin } from "react-icons/fi";
import { getOrders } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

function buildCustomers(orders) {
  const map = new Map();

  for (const order of orders || []) {
    const c = order.customer || {};
    const phone = String(c.phone || "").trim();
    if (!phone) continue;

    const key = phone.replace(/\s/g, "");
    const existing = map.get(key);

    const total = Number(order.totalPrice) || 0;
    const created = order.createdAt ? new Date(order.createdAt) : null;

    if (!existing) {
      map.set(key, {
        phone: c.phone,
        name: c.name || "—",
        address: c.address || "",
        orderCount: 1,
        totalSpent: total,
        lastOrderAt: created,
        lastOrderId: order.orderId || "",
      });
    } else {
      existing.orderCount += 1;
      existing.totalSpent += total;
      if (c.name) existing.name = c.name;
      if (c.address) existing.address = c.address;
      if (created && (!existing.lastOrderAt || created > existing.lastOrderAt)) {
        existing.lastOrderAt = created;
        existing.lastOrderId = order.orderId || existing.lastOrderId;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const ta = a.lastOrderAt ? a.lastOrderAt.getTime() : 0;
    const tb = b.lastOrderAt ? b.lastOrderAt.getTime() : 0;
    return tb - ta;
  });
}

export default function CustomersClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    setLoading(true);
    getOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((e) => {
        setError(e.message || "Failed");
        toast.error(isBn ? "কাস্টমার লোড ব্যর্থ" : "Failed to load");
      })
      .finally(() => setLoading(false));
  }, [isBn]);

  const customers = useMemo(() => buildCustomers(orders), [orders]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(s) ||
        String(c.phone).includes(s) ||
        (c.address || "").toLowerCase().includes(s)
    );
  }, [customers, q]);

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "কাস্টমার" : "Customers"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "COD অর্ডার থেকে সংগৃহীত গেস্ট কাস্টমার"
              : "Guest customers collected from COD orders"}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#E8DFD8] bg-white px-3 py-2 text-sm text-[#6B5E58]">
          <FiUsers className="h-4 w-4 text-[#5C0A0A]" />
          {customers.length}{" "}
          {isBn ? "জন" : "total"}
        </div>
      </div>

      <div className="mb-4">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={
            isBn ? "নাম, ফোন বা ঠিকানা খুঁজুন..." : "Search name, phone, address..."
          }
          className="w-full max-w-md rounded-xl border border-[#E8DFD8] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/30"
        />
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "লোড হচ্ছে..." : "Loading..."}
        </p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD8] bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn ? "কোনো কাস্টমার নেই।" : "No customers yet."}
          <div className="mt-3">
            <Link
              href="/dashboard/admin/orders"
              className="font-semibold text-[#5C0A0A] underline"
            >
              {isBn ? "অর্ডার দেখুন" : "View orders"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFD8] bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD8] bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-[#6B5E58]">
                <th className="px-4 py-3 font-medium">
                  {isBn ? "নাম" : "Name"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "ফোন" : "Phone"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "ঠিকানা" : "Address"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অর্ডার" : "Orders"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "মোট খরচ" : "Spent"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "শেষ অর্ডার" : "Last order"}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.phone}
                  className="border-b border-[#E8DFD8] last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-[#1C1412]">
                    {c.name}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1.5 text-[#5C0A0A] hover:underline"
                    >
                      <FiPhone className="h-3.5 w-3.5" />
                      {c.phone}
                    </a>
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-[#6B5E58]">
                    <span className="line-clamp-2 inline-flex items-start gap-1">
                      {c.address ? (
                        <>
                          <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          {c.address}
                        </>
                      ) : (
                        "—"
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#1C1412]">
                    {c.orderCount}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#5C0A0A]">
                    ৳{Number(c.totalSpent || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B5E58]">
                    {c.lastOrderId ? (
                      <div>
                        <p className="font-mono text-[#5C0A0A]">
                          {c.lastOrderId}
                        </p>
                        {c.lastOrderAt && (
                          <p>
                            {c.lastOrderAt.toLocaleDateString(
                              isBn ? "bn-BD" : "en-GB"
                            )}
                          </p>
                        )}
                      </div>
                    ) : (
                      "—"
                    )}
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