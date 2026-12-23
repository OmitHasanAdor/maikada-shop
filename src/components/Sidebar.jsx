"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "motion/react";
import {
  FiHome,
  FiPackage,
  FiShoppingBag,
  FiUsers,
  FiLogOut,
  FiHeart,
  FiUser,
  FiBarChart2,
  FiX,
  FiMapPin,
  FiTag,
  FiStar,
} from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const menuItems = {
  admin: [
    {
      name: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
      href: "/dashboard/admin",
      icon: FiHome,
    },
    {
      name: { en: "Products", bn: "প্রোডাক্ট" },
      href: "/dashboard/admin/products",
      icon: FiPackage,
    },
    {
      name: { en: "Orders", bn: "অর্ডার" },
      href: "/dashboard/admin/orders",
      icon: FiShoppingBag,
    },
    {
      name: { en: "Customers", bn: "কাস্টমার" },
      href: "/dashboard/admin/customers",
      icon: FiUsers,
    },
    {
      name: { en: "Marketing", bn: "মার্কেটিং" },
      href: "/dashboard/admin/marketing",
      icon: FiBarChart2,
    },
        {
      name: { en: "Reviews", bn: "রিভিউ" },
      href: "/dashboard/admin/reviews",
      icon: FiStar
    },
    {
      name: { en: "Promos", bn: "প্রোমো" },
      href: "/dashboard/admin/promos",
      icon: FiTag
    },
  ],
  buyer: [
    {
      name: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
      href: "/dashboard/buyer",
      icon: FiHome,
    },
    {
      name: { en: "My Orders", bn: "আমার অর্ডার" },
      href: "/dashboard/buyer/orders",
      icon: FiShoppingBag,
    },
    {
      name: { en: "Wishlist", bn: "উইশলিস্ট" },
      href: "/wishlist",
      icon: FiHeart,
    },
    {
      name: { en: "Track Order", bn: "অর্ডার ট্র্যাক" },
      href: "/track-order",
      icon: FiMapPin,
    },
    {
      name: { en: "Profile", bn: "প্রোফাইল" },
      href: "/dashboard/buyer/profile",
      icon: FiUser,
    },

  ],
};

const Sidebar = ({
  role = "buyer",
  userName = "User",
  userEmail = "",
  open = false,
  onClose = () => { },
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t } = useLanguage();
  const items = menuItems[role] || menuItems.buyer;

  const handleLogout = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success(
              lang === "bn" ? "সফলভাবে লগ আউট" : "Logged out successfully"
            );
            onClose();
            router.push("/signin");
          },
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error(lang === "bn" ? "লগ আউট ব্যর্থ" : "Failed to logout");
    }
  };

  const Nav = (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-[#E8DFD8] px-4 py-4 sm:px-6">
        <Link href="/" onClick={onClose} className="flex min-w-0 items-center gap-3">
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl shadow-md shadow-[#5C0A0A]/20">
            <Image
              src="/logo.png"
              alt="Maikada"
              fill
              className="object-cover"
              sizes="40px"
            />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#1C1412]">Maikada</h2>
            <p className="text-xs capitalize text-[#5C0A0A]">
              {role === "admin"
                ? lang === "bn"
                  ? "অ্যাডমিন প্যানেল"
                  : "Admin Panel"
                : lang === "bn"
                  ? "বায়ার প্যানেল"
                  : "Buyer Panel"}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-[#6B5E58] hover:bg-[#F0E6E4] md:hidden"
          aria-label="Close menu"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-[#E8DFD8] px-5 py-4">
        <p className="truncate text-sm font-semibold text-[#1C1412]">
          {userName}
        </p>
        <p className="mt-0.5 truncate text-xs text-[#6B5E58]">{userEmail}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const isActive =
            item.href === `/dashboard/${role}`
              ? pathname === item.href
              : pathname === item.href ||
              pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          const label = t(item.name);

          return (
            <Link key={item.href} href={item.href} onClick={onClose}>
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive
                    ? "bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/20"
                    : "text-[#6B5E58] hover:bg-[#F0E6E4]"
                  }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E8DFD8] px-3 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <FiLogOut className="h-5 w-5" />
          <span>{lang === "bn" ? "লগ আউট" : "Logout"}</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-[#E8DFD8] bg-white md:flex">
        {Nav}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(288px,88vw)] flex-col bg-white shadow-xl md:hidden"
            >
              {Nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;