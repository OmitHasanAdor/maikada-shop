import Link from "next/link";
import { headers } from "next/headers";
import {
  FiPackage,
  FiHeart,
  FiMapPin,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "Dashboard",
};

async function getOptionalUser() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session?.user || null;
  } catch {
    return null;
  }
}

const links = [
  {
    href: "/track-order",
    titleEn: "Track order",
    titleBn: "অর্ডার ট্র্যাক",
    descEn: "Enter your order ID to see status",
    descBn: "অর্ডার আইডি দিয়ে স্ট্যাটাস দেখুন",
    icon: FiMapPin,
  },
  {
    href: "/dashboard/buyer/orders",
    titleEn: "My orders",
    titleBn: "আমার অর্ডার",
    descEn: "Order history (when signed in)",
    descBn: "অর্ডার হিস্টোরি (সাইন ইন থাকলে)",
    icon: FiPackage,
  },
  {
    href: "/wishlist",
    titleEn: "Wishlist",
    titleBn: "উইশলিস্ট",
    descEn: "Saved products on this device",
    descBn: "এই ডিভাইসে সেভ করা পণ্য",
    icon: FiHeart,
  },
  {
    href: "/cart",
    titleEn: "Cart",
    titleBn: "কার্ট",
    descEn: "Items ready for COD checkout",
    descBn: "COD চেকআউটের জন্য প্রস্তুত",
    icon: FiShoppingBag,
  },
  {
    href: "/dashboard/buyer/profile",
    titleEn: "Profile",
    titleBn: "প্রোফাইল",
    descEn: "Name & contact (optional account)",
    descBn: "নাম ও যোগাযোগ (ঐচ্ছিক অ্যাকাউন্ট)",
    icon: FiUser,
  },
  {
    href: "/products",
    titleEn: "Continue shopping",
    titleBn: "কেনাকাটা চালিয়ে যান",
    descEn: "Browse burkha, hijab & more",
    descBn: "বোরখা, হিজাব ও আরও দেখুন",
    icon: FiPackage,
  },
];

export default async function BuyerDashboardPage() {
  const user = await getOptionalUser();
  const name = user?.name || null;

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-6 sm:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#5C0A0A]">
          {name ? `Hello, ${name}` : "My account"}
        </h1>
        <p className="mt-1 text-sm text-[#6B5E58]">
          {user
            ? "Track orders, wishlist and profile."
            : "No login required — track orders with your order ID. Sign in is optional."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm transition hover:border-[#C9B896] hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5C0A0A] text-[#FAF7F2]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#1C1412] group-hover:text-[#5C0A0A]">
                {item.titleEn}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B5E58]">
                {item.descEn}
              </p>
            </Link>
          );
        })}
      </div>

      {!user && (
        <p className="mt-8 text-center text-sm text-[#6B5E58]">
          Have an account?{" "}
          <Link
            href="/signin"
            className="font-semibold text-[#5C0A0A] hover:underline"
          >
            Sign in
          </Link>
        </p>
      )}
    </div>
  );
}