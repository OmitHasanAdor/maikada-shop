"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiPackage,
  FiShoppingBag,
  FiUsers,
  FiBarChart2,
  FiStar,
  FiTag,
  FiHeart,
  FiUser,
  FiMapPin,
} from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const adminItems = [
  {
    href: "/dashboard/admin",
    icon: FiHome,
    label: { en: "Home", bn: "হোম" },
    exact: true,
  },
  {
    href: "/dashboard/admin/products",
    icon: FiPackage,
    label: { en: "Products", bn: "প্রোডাক্ট" },
  },
  {
    href: "/dashboard/admin/orders",
    icon: FiShoppingBag,
    label: { en: "Orders", bn: "অর্ডার" },
  },
  {
    href: "/dashboard/admin/customers",
    icon: FiUsers,
    label: { en: "Customers", bn: "কাস্টমার" },
  },
  {
    href: "/dashboard/admin/marketing",
    icon: FiBarChart2,
    label: { en: "Marketing", bn: "মার্কেটিং" },
  },
];

const buyerItems = [
  {
    href: "/dashboard/buyer",
    icon: FiHome,
    label: { en: "Home", bn: "হোম" },
    exact: true,
  },
  {
    href: "/dashboard/buyer/orders",
    icon: FiShoppingBag,
    label: { en: "Orders", bn: "অর্ডার" },
  },
  {
    href: "/track-order",
    icon: FiMapPin,
    label: { en: "Track", bn: "ট্র্যাক" },
  },
  {
    href: "/wishlist",
    icon: FiHeart,
    label: { en: "Wishlist", bn: "উইশ" },
  },
  {
    href: "/dashboard/buyer/profile",
    icon: FiUser,
    label: { en: "Profile", bn: "প্রোফাইল" },
  },
];

export default function DashboardMobileNav({ role = "buyer" }) {
  const pathname = usePathname();
  const { lang, t } = useLanguage();
  const items = role === "admin" ? adminItems : buyerItems;

  const isActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + "/");
  };

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
      aria-label="Dashboard"
    >
      <div className="pointer-events-auto flex max-w-md items-center gap-0.5 rounded-full border border-[#E8DFD8]/80 bg-[#1C1412]/85 px-1.5 py-1.5 shadow-2xl shadow-black/25 backdrop-blur-xl">
        {items.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-full px-3 py-2.5 transition ${
                active
                  ? "bg-[#FAF7F2] text-[#5C0A0A] shadow-sm"
                  : "text-[#E8DFD8]/80 hover:text-[#FAF7F2]"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
              {active && (
                <span className="max-w-[4.5rem] truncate text-xs font-semibold">
                  {t(item.label)}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}