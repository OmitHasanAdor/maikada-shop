"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { useLanguage } from "@/context/LanguageContext";

export default function SignInClient() {
  const router = useRouter();
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    const { data, error: authError } = await authClient.signIn.email({
      email,
      password,
      rememberMe: true,
    });

    setLoading(false);

    if (authError) {
      const msg =
        authError.message || (isBn ? "সাইন ইন ব্যর্থ" : "Sign in failed");
      setError(msg);
      toast.error(msg);
      return;
    }

    toast.success(isBn ? "সফলভাবে সাইন ইন হয়েছে" : "Signed in successfully");

    const role = data?.user?.role || "buyer";
    if (role === "admin") {
      router.push("/dashboard/admin");
    } else {
      router.push("/");
    }
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/60 py-3 pl-10 pr-4 text-sm text-[#1C1412] outline-none transition focus:border-[#C9B896] focus:bg-white focus:ring-2 focus:ring-[#C9B896]/40";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F7F3EE]">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#5C0A0A]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[#C9B896]/25 blur-3xl" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
              className="relative mx-auto mb-4 h-14 w-14 overflow-hidden rounded-2xl shadow-lg shadow-[#5C0A0A]/25"
            >
              <Image
                src="/logo.png"
                alt="Maikada"
                fill
                className="object-cover"
                sizes="56px"
                priority
              />
            </motion.div>
            <h1 className="text-3xl font-bold tracking-tight text-[#1C1412]">
              {isBn ? "ফিরে আসুন" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-[#6B5E58]">
              {isBn
                ? "মাইকাদা অ্যাকাউন্টে সাইন ইন করুন"
                : "Sign in to your Maikada account"}
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="rounded-3xl border border-[#E8DFD8] bg-white/90 p-6 shadow-xl shadow-[#5C0A0A]/10 backdrop-blur-md sm:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600"
                >
                  {error}
                </motion.p>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1412]">
                  {isBn ? "ইমেইল" : "Email"}
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B896]" />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1412]">
                  {isBn ? "পাসওয়ার্ড" : "Password"}
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B896]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    minLength={8}
                    placeholder={
                      isBn ? "পাসওয়ার্ড লিখুন" : "Enter your password"
                    }
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#C9B896] hover:text-[#5C0A0A]"
                    aria-label={
                      showPassword
                        ? isBn
                          ? "পাসওয়ার্ড লুকান"
                          : "Hide password"
                        : isBn
                          ? "পাসওয়ার্ড দেখান"
                          : "Show password"
                    }
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-4 w-4" />
                    ) : (
                      <FiEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#5C0A0A]/25 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading
                  ? isBn
                    ? "সাইন ইন হচ্ছে..."
                    : "Signing in..."
                  : isBn
                    ? "সাইন ইন"
                    : "Sign In"}
              </motion.button>
            </form>

            <p className="mt-6 text-center text-sm text-[#6B5E58]">
              {isBn ? "অ্যাকাউন্ট নেই?" : "Don't have an account?"}{" "}
              <Link
                href="/signup"
                className="font-semibold text-[#5C0A0A] hover:underline"
              >
                {isBn ? "সাইন আপ" : "Sign Up"}
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}