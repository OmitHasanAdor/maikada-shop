"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiPackage,
  FiShoppingBag,
  FiClock,
  FiAlertCircle,
} from "react-icons/fi";
import { getAdminStats } from "@/lib/api";

const cards = [
  {
    key: "totalProducts",
    label: "Products",
    icon: FiPackage,
    href: "/dashboard/admin/products",
    color: "from-rose-400 to-pink-500",
  },
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: FiShoppingBag,
    href: "/dashboard/admin/orders",
    color: "from-pink-400 to-rose-500",
  },
  {
    key: "pendingOrders",
    label: "Pending",
    icon: FiClock,
    href: "/dashboard/admin/orders",
    color: "from-amber-400 to-orange-500",
  },
  {
    key: "lowStock",
    label: "Low Stock",
    icon: FiAlertCircle,
    href: "/dashboard/admin/products",
    color: "from-red-400 to-rose-500",
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Maikada admin overview
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const value = stats ? stats[card.key] : "—";
          return (
            <Link
              key={card.key}
              href={card.href}
              className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-800">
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

      <div className="mt-8 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-800">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/admin/orders"
            className="rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Manage orders
          </Link>
          <Link
            href="/dashboard/admin/products"
            className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-500"
          >
            Manage products
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-rose-100 px-4 py-2.5 text-sm font-medium text-gray-600"
          >
            View store
          </Link>
        </div>
      </div>
    </div>
  );
}