"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiPackage,
  FiShoppingBag,
  FiUsers,
  FiBarChart2,
  FiHeart,
  FiUser,
  FiMapPin,
  FiGrid,
} from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

const adminItems = [
  {
    href: "/dashboard/admin",
    icon: FiHome,
    label: { en: "Home", bn: "হোম" },
    match: "exact",
  },
  {
    href: "/dashboard/admin/products",
    icon: FiPackage,
    label: { en: "Products", bn: "প্রোডাক্ট" },
    match: "prefix",
  },
  {
    href: "/dashboard/admin/orders",
    icon: FiShoppingBag,
    label: { en: "Orders", bn: "অর্ডার" },
    match: "prefix",
  },
  {
    href: "/dashboard/admin/customers",
    icon: FiUsers,
    label: { en: "Customers", bn: "কাস্টমার" },
    match: "prefix",
  },
  {
    href: "/dashboard/admin/marketing",
    icon: FiBarChart2,
    label: { en: "Ads", bn: "মার্কেটিং" },
    match: "prefix",
  },
];

/** Shop + buyer: Cart ও Track একসাথে */
const mainItems = [
  {
    href: "/",
    icon: FiHome,
    label: { en: "Home", bn: "হোম" },
    match: "exact",
  },
  {
    href: "/products",
    icon: FiGrid,
    label: { en: "Shop", bn: "শপ" },
    match: "products",
  },
  {
    href: "/cart",
    icon: FiShoppingBag,
    label: { en: "Cart", bn: "কার্ট" },
    match: "exact",
    badge: true,
  },
  {
    href: "/track-order",
    icon: FiMapPin,
    label: { en: "Track", bn: "ট্র্যাক" },
    match: "exact",
  },
  {
    href: "/wishlist",
    icon: FiHeart,
    label: { en: "Wish", bn: "উইশ" },
    match: "exact",
  },
  {
    href: "/dashboard/buyer",
    icon: FiUser,
    label: { en: "Account", bn: "অ্যাকাউন্ট" },
    match: "account",
  },
];

function isItemActive(pathname, item) {
  if (item.match === "exact") {
    return pathname === item.href;
  }
  if (item.match === "products") {
    return (
      pathname === "/products" || pathname.startsWith("/products/")
    );
  }
  if (item.match === "account") {
    // শুধু buyer dashboard — Home (/) কে অ্যাক্টিভ করবে না
    return (
      pathname === "/dashboard/buyer" ||
      pathname.startsWith("/dashboard/buyer/")
    );
  }
  if (item.match === "prefix") {
    if (item.href === "/dashboard/admin") {
      return pathname === "/dashboard/admin";
    }
    return (
      pathname === item.href || pathname.startsWith(item.href + "/")
    );
  }
  return pathname === item.href;
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { totalItems } = useCart();

  const isAdmin = pathname.startsWith("/dashboard/admin");
  const items = isAdmin ? adminItems : mainItems;

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex justify-center px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] md:hidden"
      aria-label="Mobile"
    >
      {/* চওড়া পিল */}
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-0.5 rounded-full border border-white/10 bg-[#1C1412]/90 px-1.5 py-1 shadow-lg shadow-black/30 backdrop-blur-xl">
        {items.map((item) => {
          const active = isItemActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full px-1.5 py-1.5 transition ${
                active
                  ? "bg-[#FAF7F2] text-[#5C0A0A]"
                  : "text-[#E8DFD8]/75"
              }`}
            >
              <span className="relative shrink-0">
                <Icon className="h-4 w-4" />
                {item.badge && totalItems > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#5C0A0A] px-0.5 text-[8px] font-bold text-white">
                    {totalItems > 9 ? "9+" : totalItems}
                  </span>
                )}
              </span>
              {active && (
                <span className="max-w-[2.8rem] truncate text-[10px] font-semibold leading-none">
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