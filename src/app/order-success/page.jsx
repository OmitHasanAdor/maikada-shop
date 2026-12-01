"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FiCheckCircle, FiPackage } from "react-icons/fi";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "—";

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FBF8F1] px-4">
      <div className="w-full max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-lg shadow-rose-100/40">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500 shadow-md shadow-rose-200/50">
          <FiCheckCircle className="h-8 w-8 text-white" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-800">
          Order placed!
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Thank you. We will call you to confirm. Pay with{" "}
          <span className="font-medium text-rose-500">Cash on Delivery</span>.
        </p>

        <div className="mt-6 rounded-2xl border border-rose-100 bg-[#FBF8F1] px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-rose-400">
            Order ID
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-gray-800">
            {orderId}
          </p>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <FiPackage className="h-3.5 w-3.5" />
          Save this ID to track your order later
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`/track-order?orderId=${encodeURIComponent(orderId)}`}
            className="rounded-xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-500"
          >
            Track order
          </Link>
          <Link
            href="/products"
            className="rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-5 py-3 text-sm font-semibold text-white shadow-md"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
          <p className="text-sm text-rose-400">Loading...</p>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}