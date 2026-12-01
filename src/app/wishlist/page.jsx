"use client";

import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

export default function WishlistPage() {
  const { wishlist, ready, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#FBF8F1]">
        <p className="text-sm text-rose-400">Loading wishlist...</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FBF8F1] px-4">
        <FiHeart className="mb-4 h-12 w-12 text-rose-200" />
        <h1 className="text-xl font-bold text-gray-800">Wishlist is empty</h1>
        <p className="mt-2 text-sm text-gray-500">Save items you love for later.</p>
        <Link
          href="/products"
          className="mt-6 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-md"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Wishlist{" "}
          <span className="text-base font-normal text-gray-400">
            ({wishlist.length})
          </span>
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm"
            >
              <Link href={`/products/${item.slug}`} className="relative block aspect-[3/4] bg-rose-50">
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
                  className="line-clamp-2 text-sm font-semibold text-gray-800 hover:text-rose-500"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  ৳{Number(item.price).toLocaleString()}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        _id: item.id,
                        slug: item.slug,
                        name: { en: item.name },
                        regularPrice: item.price,
                        discountPrice: 0,
                        images: [item.image],
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 py-2 text-xs font-semibold text-white"
                  >
                    <FiShoppingBag className="h-3.5 w-3.5" />
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.id)}
                    className="rounded-xl border border-rose-100 p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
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