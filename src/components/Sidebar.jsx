"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  FiHome,
  FiPackage,
  FiTag,
  FiShoppingBag,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiHeart,
  FiUser,
  FiBarChart2,
} from "react-icons/fi";
import { GiClothes } from "react-icons/gi";

const menuItems = {
  admin: [
    { name: "Dashboard", href: "/dashboard/admin", icon: FiHome },
    { name: "Products", href: "/dashboard/admin/products", icon: FiPackage },
    // { name: "Categories", href: "/dashboard/admin/categories", icon: FiTag },
    { name: "Orders", href: "/dashboard/admin/orders", icon: FiShoppingBag },
    { name: "Customers", href: "/dashboard/admin/customers", icon: FiUsers },
    // { name: "Analytics", href: "/dashboard/admin/analytics", icon: FiBarChart2 },
    // { name: "Settings", href: "/dashboard/admin/settings", icon: FiSettings },
  ],
  buyer: [
    { name: "Dashboard", href: "/dashboard/buyer", icon: FiHome },
    { name: "My Orders", href: "/dashboard/buyer/orders", icon: FiShoppingBag },
    { name: "Wishlist", href: "/dashboard/buyer/wishlist", icon: FiHeart },
    { name: "Profile", href: "/dashboard/buyer/profile", icon: FiUser },
  ],
};

const Sidebar = ({ role = "buyer", userName = "User", userEmail = "" }) => {
  const pathname = usePathname();
  const items = menuItems[role] || menuItems.buyer;
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            router.push("/signin");
          },
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  return (
    <aside className="flex w-full min-h-screen flex-col border-r border-rose-100 bg-white md:w-64">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-rose-100 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 shadow-md">
          <GiClothes className="text-lg text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Maikada</h2>
          <p className="text-xs capitalize text-rose-500">{role} Panel</p>
        </div>
      </div>

      {/* User Info */}
      <div className="border-b border-rose-100 px-5 py-4">
        <p className="truncate text-sm font-semibold text-gray-800">{userName}</p>
        <p className="mt-0.5 truncate text-xs text-gray-500">{userEmail}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const isActive =
            item.href === `/dashboard/${role}`
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-rose-400 to-pink-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-rose-50"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-rose-100 px-3 py-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
        >
          <FiLogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;