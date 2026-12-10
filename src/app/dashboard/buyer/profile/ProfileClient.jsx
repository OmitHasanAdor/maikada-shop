"use client";

import Link from "next/link";
import { FiUser } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function ProfileClient({ user }) {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  if (!user) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center bg-[#F7F3EE] px-4 p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5C0A0A] text-[#FAF7F2]">
          <FiUser className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#1C1412]">
          {isBn ? "প্রোফাইল" : "Profile"}
        </h1>
        <p className="mt-2 max-w-sm text-center text-sm text-[#6B5E58]">
          {isBn
            ? "গেস্ট হিসেবে কেনাকাটা করা যায়। প্রোফাইল দেখতে সাইন ইন করুন।"
            : "You can shop as a guest. Sign in to see your profile."}
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/signin"
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2]"
          >
            {isBn ? "সাইন ইন" : "Sign in"}
          </Link>
          <Link
            href="/dashboard/buyer"
            className="rounded-xl border border-[#E8DFD8] bg-white px-5 py-2.5 text-sm font-semibold text-[#5C0A0A]"
          >
            {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-[#5C0A0A]">
        {isBn ? "প্রোফাইল" : "Profile"}
      </h1>
      <p className="mt-1 text-sm text-[#6B5E58]">
        {isBn ? "আপনার অ্যাকাউন্ট তথ্য" : "Your account details"}
      </p>

      <div className="mt-8 max-w-md space-y-4 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
        <Field label={isBn ? "নাম" : "Name"} value={user.name || "—"} />
        <Field label="Email" value={user.email || "—"} />
        <Field
          label={isBn ? "ফোন" : "Phone"}
          value={user.phone || "—"}
        />
      </div>

      <Link
        href="/dashboard/buyer"
        className="mt-6 inline-block text-sm font-medium text-[#5C0A0A] hover:underline"
      >
        ← {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
      </Link>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[#6B5E58]">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-[#1C1412]">{value}</p>
    </div>
  );
}