"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiPackage, FiSearch } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function OrdersClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";
  const router = useRouter();
  const [orderId, setOrderId] = useState("");

  const onTrack = (e) => {
    e.preventDefault();
    const id = orderId.trim();
    if (!id) return;
    router.push(`/track-order?orderId=${encodeURIComponent(id)}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-[#5C0A0A]">
        {isBn ? "আমার অর্ডার" : "My orders"}
      </h1>
      <p className="mt-1 text-sm text-[#6B5E58]">
        {isBn
          ? "অর্ডার আইডি দিয়ে স্ট্যাটাস দেখুন (লগইন ছাড়াই)।"
          : "Check status with your order ID — no login required."}
      </p>

      <form
        onSubmit={onTrack}
        className="mt-8 max-w-md rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm"
      >
        <label className="mb-1 block text-xs font-semibold text-[#6B5E58]">
          {isBn ? "অর্ডার আইডি" : "Order ID"}
        </label>
        <div className="flex gap-2">
          <input
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="MKD-1001"
            className="min-w-0 flex-1 rounded-xl border border-[#E8DFD8] px-3 py-2.5 text-sm outline-none focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/30"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2]"
          >
            <FiSearch className="h-4 w-4" />
            {isBn ? "ট্র্যাক" : "Track"}
          </button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link
          href="/track-order"
          className="inline-flex items-center gap-1.5 font-medium text-[#5C0A0A] hover:underline"
        >
          <FiPackage className="h-4 w-4" />
          {isBn ? "ট্র্যাক অর্ডার পেজ" : "Track order page"}
        </Link>
        <Link
          href="/products"
          className="text-[#6B5E58] hover:text-[#5C0A0A] hover:underline"
        >
          {isBn ? "কেনাকাটা করুন" : "Shop"}
        </Link>
      </div>
    </div>
  );
}