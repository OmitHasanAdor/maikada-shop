"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FiPackage,
  FiShoppingBag,
  FiClock,
  FiAlertCircle,
  FiCheckCircle,
  FiTruck,
  FiHome,
  FiXCircle,
} from "react-icons/fi";
import { getAdminStats } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminDashboardClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const cards = [
    {
      key: "totalProducts",
      label: isBn ? "পণ্য" : "Products",
      icon: FiPackage,
      href: "/dashboard/admin/products",
      color: "from-[#5C0A0A] to-[#7A1212]",
    },
    {
      key: "totalOrders",
      label: isBn ? "মোট অর্ডার" : "Total Orders",
      icon: FiShoppingBag,
      href: "/dashboard/admin/orders",
      color: "from-[#C9B896] to-[#B8A581]",
    },
    {
      key: "pendingOrders",
      label: isBn ? "অপেক্ষমাণ" : "Pending",
      icon: FiClock,
      href: "/dashboard/admin/orders?status=pending",
      color: "from-amber-500 to-amber-600",
    },
    {
      key: "confirmedOrders",
      label: isBn ? "নিশ্চিত" : "Confirmed",
      icon: FiCheckCircle,
      href: "/dashboard/admin/orders?status=confirmed",
      color: "from-blue-500 to-blue-600",
    },
    {
      key: "shippedOrders",
      label: isBn ? "পাঠানো" : "Shipped",
      icon: FiTruck,
      href: "/dashboard/admin/orders?status=shipped",
      color: "from-purple-500 to-purple-600",
    },
    {
      key: "deliveredOrders",
      label: isBn ? "ডেলিভার্ড" : "Delivered",
      icon: FiHome,
      href: "/dashboard/admin/orders?status=delivered",
      color: "from-emerald-500 to-emerald-600",
    },
    {
      key: "cancelledOrders",
      label: isBn ? "বাতিল" : "Cancelled",
      icon: FiXCircle,
      href: "/dashboard/admin/orders?status=cancelled",
      color: "from-red-500 to-red-600",
    },
    {
      key: "lowStock",
      label: isBn ? "কম স্টক" : "Low Stock",
      icon: FiAlertCircle,
      href: "/dashboard/admin/products?lowStock=1",
      color: "from-[#7A1212] to-[#5C0A0A]",
    },
  ];

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((e) => {
        const msg =
          e.message ||
          (isBn ? "পরিসংখ্যান আনতে ব্যর্থ" : "Failed to load stats");
        setError(msg);
        toast.error(msg);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-[#FBF8F1] p-6 sm:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#5C0A0A]">
          {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
        </h1>
        <p className="mt-1 text-sm text-[#6B5E58]">
          {isBn
            ? "কার্ডে ক্লিক করে ফিল্টারড লিস্টে যান"
            : "Click a card to open the filtered list"}
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-sm text-[#5C0A0A]">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const value = stats ? stats[card.key] ?? 0 : "—";
          return (
            <Link
              key={card.key}
              href={card.href}
              className="rounded-2xl border border-[#C9B896]/40 bg-white p-5 shadow-sm transition hover:border-[#C9B896] hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#6B5E58]">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#5C0A0A]">
                    {value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-[#C9B896]/40 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-[#5C0A0A]">
          {isBn ? "দ্রুত কাজ" : "Quick actions"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/admin/orders"
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-md"
          >
            {isBn ? "সব অর্ডার" : "All orders"}
          </Link>
          <Link
            href="/dashboard/admin/orders?status=pending"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800"
          >
            {isBn ? "শুধু পেন্ডিং" : "Pending only"}
          </Link>
          <Link
            href="/dashboard/admin/products"
            className="rounded-xl border border-[#C9B896] bg-white px-4 py-2.5 text-sm font-semibold text-[#5C0A0A]"
          >
            {isBn ? "পণ্য" : "Products"}
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-[#E8DFD8] px-4 py-2.5 text-sm font-medium text-[#6B5E58]"
          >
            {isBn ? "স্টোর" : "Store"}
          </Link>
        </div>
      </div>
    </div>
  );
}