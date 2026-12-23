"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { FiMenu } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const DashboardLayout = ({ children, role, userName, userEmail }) => {
  const [open, setOpen] = useState(false);
  const { lang } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EE] md:flex-row">
      <Sidebar
        role={role}
        userName={userName}
        userEmail={userEmail}
        open={open}
        onClose={() => setOpen(false)}
      />

      <div className="min-w-0 flex-1">
        {/* Mobile top bar — drawer (Reviews, Promos, Logout, etc.) */}
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#E8DFD8] bg-[#FFFCFA]/95 px-4 py-3 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl border border-[#E8DFD8] bg-white p-2 text-[#5C0A0A]"
            aria-label="Open menu"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-[#5C0A0A]">
            {role === "admin"
              ? lang === "bn"
                ? "অ্যাডমিন"
                : "Admin"
              : lang === "bn"
                ? "অ্যাকাউন্ট"
                : "Account"}
          </span>
        </div>

        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;