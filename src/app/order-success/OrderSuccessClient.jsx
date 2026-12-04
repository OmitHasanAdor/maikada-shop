"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FiCheckCircle, FiPackage } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

function SuccessContent() {
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const orderId = searchParams.get("orderId") || "—";

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FBF8F1] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#C9B896]/40 bg-white p-8 text-center shadow-lg shadow-[#5C0A0A]/10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] shadow-md shadow-[#5C0A0A]/25">
          <FiCheckCircle className="h-8 w-8 text-[#FAF7F2]" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#5C0A0A]">
          {isBn ? "অর্ডার সফল হয়েছে!" : "Order placed!"}
        </h1>
        <p className="mt-2 text-sm text-[#6B5E58]">
          {isBn ? (
            <>
              ধন্যবাদ। নিশ্চিত করতে আমরা আপনাকে কল দেব।{" "}
              <span className="font-medium text-[#5C0A0A]">
                ক্যাশ অন ডেলিভারি
              </span>{" "}
              — পণ্য হাতে পেয়ে পেমেন্ট করুন।
            </>
          ) : (
            <>
              Thank you. We will call you to confirm. Pay with{" "}
              <span className="font-medium text-[#5C0A0A]">
                Cash on Delivery
              </span>
              .
            </>
          )}
        </p>

        <div className="mt-6 rounded-2xl border border-[#C9B896]/40 bg-[#FBF8F1] px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#C9B896]">
            {isBn ? "অর্ডার আইডি" : "Order ID"}
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-[#5C0A0A]">
            {orderId}
          </p>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#6B5E58]">
          <FiPackage className="h-3.5 w-3.5" />
          {isBn
            ? "পরে অর্ডার ট্র্যাক করতে এই আইডিটি সংরক্ষণ করুন"
            : "Save this ID to track your order later"}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`/track-order?orderId=${encodeURIComponent(orderId)}`}
            className="rounded-xl border border-[#C9B896] bg-white px-5 py-3 text-sm font-semibold text-[#5C0A0A] transition hover:border-[#5C0A0A]"
          >
            {isBn ? "অর্ডার ট্র্যাক করুন" : "Track order"}
          </Link>
          <Link
            href="/products"
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-3 text-sm font-semibold text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/25 transition hover:opacity-95"
          >
            {isBn ? "শপিং চালিয়ে যান" : "Continue shopping"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
          <p className="text-sm text-[#C9B896]">
            {typeof window !== "undefined" ? "..." : "Loading..."}
          </p>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}