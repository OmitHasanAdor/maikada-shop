"use client";

import { useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiPhone, FiMail, FiMapPin, FiClock } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactClient() {
  const { lang } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    message: "",
  });

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

    if (!key) {
      toast.error(
        lang === "bn"
          ? "কন্টাক্ট ফর্ম এখনো কনফিগার হয়নি"
          : "Contact form is not configured yet"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: `Maikada Contact — ${form.firstName} ${form.lastName}`,
          from_name: `${form.firstName} ${form.lastName}`,
          name: `${form.firstName} ${form.lastName}`,
          phone: form.phone,
          email: form.email,
          message: form.message,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed");

      toast.success(
        lang === "bn"
          ? "মেসেজ পাঠানো হয়েছে!"
          : "Message sent successfully!"
      );
      setForm({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        message: "",
      });
    } catch {
      toast.error(
        lang === "bn"
          ? "পাঠানো যায়নি। আবার চেষ্টা করুন।"
          : "Could not send. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E8DFD8] bg-white px-4 py-3 text-sm text-[#1C1412] outline-none transition focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/30";

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-[#1C1412] sm:text-4xl">
            {lang === "bn" ? "যোগাযোগ" : "Contact Us"}
          </h1>
          <p className="mt-2 text-sm text-[#6B5E58]">
            {lang === "bn"
              ? "প্রশ্ন, অর্ডার বা সাহায্য — আমরা আছি।"
              : "Questions, orders or support — we're here."}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Info */}
          <div className="space-y-5 lg:col-span-2">
            <div className="rounded-2xl border border-[#E8DFD8] bg-white p-6 shadow-sm">
              <div className="flex gap-3">
                <FiPhone className="mt-0.5 h-5 w-5 shrink-0 text-[#5C0A0A]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1412]">
                    {lang === "bn" ? "কল করুন" : "Call Us"}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B5E58]">
                    {lang === "bn"
                      ? "সকাল ১০টা – রাত ১০টা"
                      : "10:00 AM – 10:00 PM"}
                  </p>
                  <a
                    href="tel:01880800580"
                    className="mt-1 block text-sm font-medium text-[#5C0A0A] hover:underline"
                  >
                    01880-800580
                  </a>
                </div>
              </div>

              <div className="my-5 border-t border-[#E8DFD8]" />

              <div className="flex gap-3">
                <FiMail className="mt-0.5 h-5 w-5 shrink-0 text-[#5C0A0A]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1412]">
                    {lang === "bn" ? "ইমেইল" : "Write to Us"}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B5E58]">
                    {lang === "bn"
                      ? "ফর্ম পাঠান, শীঘ্রই জবাব দেব।"
                      : "Submit the form and we'll reply soon."}
                  </p>
                  <a
                    href="mailto:maikada.shop@gmail.com"
                    className="mt-1 block text-sm font-medium text-[#5C0A0A] hover:underline"
                  >
                    maikada.shop@gmail.com
                  </a>
                </div>
              </div>

              <div className="my-5 border-t border-[#E8DFD8]" />

              <div className="flex gap-3">
                <FiMapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#5C0A0A]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1412]">
                    {lang === "bn" ? "ডেলিভারি" : "Delivery"}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B5E58]">
                    {lang === "bn"
                      ? "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি"
                      : "Cash on Delivery across Bangladesh"}
                  </p>
                </div>
              </div>

              <div className="my-5 border-t border-[#E8DFD8]" />

              <div className="flex gap-3">
                <FiClock className="mt-0.5 h-5 w-5 shrink-0 text-[#5C0A0A]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1412]">
                    {lang === "bn" ? "সাপোর্ট সময়" : "Support hours"}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B5E58]">
                    {lang === "bn"
                      ? "প্রতিদিন সকাল ১০টা – রাত ১০টা"
                      : "Everyday 10:00 AM – 10:00 PM"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#E8DFD8] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "নামের প্রথম অংশ *" : "First Name *"}
                  </label>
                  <input
                    name="firstName"
                    required
                    value={form.firstName}
                    onChange={onChange}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "নামের শেষ অংশ *" : "Last Name *"}
                  </label>
                  <input
                    name="lastName"
                    required
                    value={form.lastName}
                    onChange={onChange}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    {lang === "bn" ? "ফোন *" : "Phone *"}
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={onChange}
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                    Email *
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={onChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-[#6B5E58]">
                  {lang === "bn" ? "মেসেজ *" : "Message *"}
                </label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={onChange}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-sm font-semibold text-[#FAF7F2] shadow-md disabled:opacity-60 sm:w-auto sm:px-10"
              >
                {loading
                  ? lang === "bn"
                    ? "পাঠানো হচ্ছে..."
                    : "Sending..."
                  : lang === "bn"
                    ? "মেসেজ পাঠান"
                    : "Send Message"}
              </motion.button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}