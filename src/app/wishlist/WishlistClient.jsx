"use client";

import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiHeart, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function WishlistClient() {
  const { wishlist, ready, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { lang } = useLanguage();

  const handleAdd = (item) => {
    addToCart({
      _id: item.id,
      slug: item.slug,
      name: { en: item.name, bn: item.name },
      regularPrice: item.price,
      discountPrice: 0,
      images: item.image ? [item.image] : [],
    });
    toast.success(
      lang === "bn" ? "কার্টে যোগ হয়েছে" : "Added to cart"
    );
  };

  const handleRemove = (id) => {
    removeFromWishlist(id);
    toast.success(
      lang === "bn" ? "উইশলিস্ট থেকে সরানো হয়েছে" : "Removed from wishlist"
    );
  };

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
        <p className="text-sm text-[#C9B896]">
          {lang === "bn" ? "উইশলিস্ট লোড হচ্ছে..." : "Loading wishlist..."}
        </p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F7F3EE] px-4">
        <FiHeart className="mb-4 h-12 w-12 text-[#C9B896]" />
        <h1 className="text-xl font-bold text-[#1C1412]">
          {lang === "bn" ? "উইশলিস্ট খালি" : "Wishlist is empty"}
        </h1>
        <p className="mt-2 text-sm text-[#6B5E58]">
          {lang === "bn"
            ? "পছন্দের জিনিস পরে কেনার জন্য সেভ করুন।"
            : "Save items you love for later."}
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-md"
        >
          {lang === "bn" ? "প্রোডাক্ট দেখুন" : "Browse Products"}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3EE]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-[#1C1412]">
          {lang === "bn" ? "উইশলিস্ট" : "Wishlist"}{" "}
          <span className="text-base font-normal text-[#6B5E58]">
            ({wishlist.length})
          </span>
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#E8DFD8] bg-white shadow-sm"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative block aspect-[3/4] bg-[#F0E6E4]"
              >
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="25vw"
                  />
                )}
              </Link>
              <div className="p-3">
                <Link
                  href={`/products/${item.slug}`}
                  className="line-clamp-2 text-sm font-semibold text-[#1C1412] hover:text-[#5C0A0A]"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-[#1C1412]">
                  ৳{Number(item.price).toLocaleString()}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-2 text-xs font-semibold text-[#FAF7F2]"
                  >
                    <FiShoppingBag className="h-3.5 w-3.5" />
                    {lang === "bn" ? "যোগ" : "Add"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="rounded-xl border border-[#E8DFD8] p-2 text-[#6B5E58] hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}