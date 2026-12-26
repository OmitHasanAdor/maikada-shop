"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { getProducts, deleteProduct } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

const CATEGORIES = [
  { key: "burkha", labelEn: "Burkha", labelBn: "বোরকা" },
  { key: "hijab", labelEn: "Hijab", labelBn: "হিজাব" },
  { key: "niqab", labelEn: "Niqab", labelBn: "নিকাব" },
  { key: "outfits", labelEn: "Outfits", labelBn: "আউটফিট" },
  { key: "accessories", labelEn: "Accessories", labelBn: "অ্যাক্সেসরিজ" },
];

function getListPrice(p) {
  const pricing = p.pricing || p;
  const regular = Number(pricing.regularPrice) || 0;
  const discount = Number(pricing.discountPrice) || 0;
  if (discount > 0 && discount < regular) return discount;
  return regular;
}

function getListImage(p) {
  if (Array.isArray(p.colors) && p.colors.length) {
    const imgs = p.colors[0].images || [];
    const front = imgs.find((im) => im.angle === "front") || imgs[0];
    if (front) return typeof front === "string" ? front : front.url;
  }
  if (p.images?.length) {
    const img = p.images[0];
    return typeof img === "string" ? img : img?.url;
  }
  return "";
}

function getListStock(p) {
  if (Array.isArray(p.colors) && p.colors.length) {
    return p.colors.reduce((s, c) => s + (Number(c.stock) || 0), 0);
  }
  return Number(p.stock) || 0;
}

export default function AdminProductsClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const catLabel = (key) => {
    const found = CATEGORIES.find((c) => c.key === key);
    return found ? (isBn ? found.labelBn : found.labelEn) : key;
  };

  const load = () => {
    setLoading(true);
    setError("");
    getProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((e) => {
        setError(e.message);
        toast.error(
          isBn ? "পণ্য লোড করতে ব্যর্থ" : "Failed to load products"
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteId);
      setProducts((prev) => prev.filter((p) => p._id !== deleteId));
      toast.success(isBn ? "পণ্য মুছে ফেলা হয়েছে" : "Product deleted");
      setDeleteId(null);
    } catch (err) {
      setError(err.message);
      toast.error(err.message || (isBn ? "মুছতে ব্যর্থ" : "Delete failed"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "পণ্য" : "Products"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "মাল্টিকালার · Cloudinary · এড / এডিট / ডিলিট"
              : "Multi-color · Cloudinary · add / edit / delete"}
          </p>
        </div>
        <Link
          href="/dashboard/admin/products/add"
          className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/25 transition hover:opacity-95"
        >
          {isBn ? "+ পণ্য যোগ করুন" : "+ Add product"}
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-sm text-[#5C0A0A]">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "পণ্য লোড হচ্ছে..." : "Loading products..."}
        </p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#C9B896]/40 bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn ? (
            <>
              কোনো পণ্য নেই।{" "}
              <Link
                href="/dashboard/admin/products/add"
                className="font-semibold text-[#5C0A0A] underline"
              >
                পণ্য যোগ করুন
              </Link>
            </>
          ) : (
            <>
              No products.{" "}
              <Link
                href="/dashboard/admin/products/add"
                className="font-semibold text-[#5C0A0A] underline"
              >
                Add product
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C9B896]/40 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD8] bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-[#6B5E58]">
                <th className="px-4 py-3 font-medium">
                  {isBn ? "পণ্য" : "Product"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "ক্যাটাগরি" : "Category"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "মূল্য" : "Price"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "স্টক" : "Stock"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "রঙ" : "Colors"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "ট্যাগ" : "Flags"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অ্যাকশন" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const img = getListImage(p);
                const price = getListPrice(p);
                const stock = getListStock(p);
                const colorCount = Array.isArray(p.colors)
                  ? p.colors.length
                  : 0;
                const displayName =
                  (isBn ? p.name?.bn : p.name?.en) ||
                  p.name?.en ||
                  p.name?.bn ||
                  "—";
                const id = p._id;

                return (
                  <tr
                    key={id}
                    className="border-b border-[#E8DFD8] last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-[#FBF8F1]">
                          {img ? (
                            <Image
                              src={img}
                              alt=""
                              fill
                              unoptimized
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-medium text-[#5C0A0A]">
                            {displayName}
                          </p>
                          <p className="text-xs text-[#6B5E58]">
                            {p.productCode || p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6B5E58]">
                      {catLabel(p.category)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#5C0A0A]">
                      ৳{Number(price || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          stock <= 0
                            ? "font-medium text-[#7A1212]"
                            : "text-emerald-700"
                        }
                      >
                        {stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#6B5E58]">
                      {colorCount > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          {p.colors.slice(0, 4).map((c) => (
                            <span
                              key={c.code || c.hex}
                              className="inline-block h-3.5 w-3.5 rounded-full border border-white shadow-sm"
                              style={{
                                backgroundColor: c.hex || "#ccc",
                              }}
                              title={c.name?.en || c.code}
                            />
                          ))}
                          {colorCount > 4 ? (
                            <span className="text-[10px]">
                              +{colorCount - 4}
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-[10px] text-[#6B5E58]">
                      {[
                        p.isFeatured && (isBn ? "ফিচার্ড" : "Featured"),
                        p.isNewArrival && (isBn ? "নতুন" : "New"),
                        p.isBestSeller && (isBn ? "বেস্ট" : "Best"),
                        p.isActive === false && (isBn ? "ইনঅ্যাক্টিভ" : "Off"),
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="text-xs text-[#6B5E58] hover:text-[#5C0A0A]"
                          target="_blank"
                        >
                          {isBn ? "দেখুন" : "View"}
                        </Link>
                        <Link
                          href={`/dashboard/admin/products/${id}/edit`}
                          className="text-xs font-medium text-[#5C0A0A] hover:underline"
                        >
                          {isBn ? "সম্পাদনা" : "Edit"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(id)}
                          className="text-xs font-medium text-[#7A1212] hover:underline"
                        >
                          {isBn ? "মুছুন" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!deleteId}
        title={isBn ? "পণ্য মুছবেন?" : "Delete product?"}
        message={
          isBn
            ? "এটি বাতিল করা যাবে না। পণ্যটি স্থায়ীভাবে মুছে যাবে।"
            : "This cannot be undone. The product will be permanently deleted."
        }
        confirmLabel={isBn ? "হ্যাঁ, মুছুন" : "Yes, delete"}
        cancelLabel={isBn ? "না" : "Cancel"}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteId(null)}
      />
    </div>
  );
}