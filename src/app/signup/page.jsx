"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff } from "react-icons/fi";
import { GiClothes } from "react-icons/gi";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name");
    const email = formData.get("email");
    const phone = formData.get("phone");
    const password = formData.get("password");

    const { error: authError } = await authClient.signUp.email({
      name,
      email,
      password,
      phone, // needs additionalFields in auth.js
    });

    setLoading(false);

    if (authError) {
      setError(authError.message || "Sign up failed");
      return;
    }

    router.push("/");
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FBF8F1]">
      {/* Glow orbs */}
      <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-pink-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 top-1/2 h-36 w-36 rounded-full bg-rose-200/50 blur-2xl" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-rose-400 to-pink-500 shadow-lg shadow-rose-300/50"
            >
              <GiClothes className="text-2xl text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-800">
              Create Account
            </h1>
            <p className="mt-2 text-sm text-rose-500/80">
              Join Maikada — modest fashion, made simple
            </p>
          </div>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="rounded-3xl border border-rose-100 bg-white/80 p-6 shadow-xl shadow-rose-100/60 backdrop-blur-md sm:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600"
                >
                  {error}
                </motion.p>
              )}

              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-300" />
                  <input
                    type="text"
                    name="name"
                    required
                    minLength={2}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-rose-100 bg-rose-50/40 py-3 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-200"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Email
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-300" />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-rose-100 bg-rose-50/40 py-3 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-200"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-300" />
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-rose-100 bg-rose-50/40 py-3 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-300" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-rose-100 bg-rose-50/40 py-3 pl-10 pr-11 text-sm text-gray-800 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-300 hover:text-rose-500"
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
                className="mt-2 w-full rounded-xl bg-linear-to-r from-rose-400 to-pink-500 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200/60 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Creating account..." : "Create Account"}
              </motion.button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-semibold text-rose-500 hover:text-rose-600 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}