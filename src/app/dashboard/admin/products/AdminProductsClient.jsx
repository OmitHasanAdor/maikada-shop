"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiSearch, FiPlus } from "react-icons/fi";
import { getProducts, deleteProduct } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

const CATEGORIES = [
  { key: "", labelEn: "All", labelBn: "সব" },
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
  const searchParams = useSearchParams();
  const lowStockOnly = searchParams.get("lowStock") === "1";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(e.message || (isBn ? "লোড ব্যর্থ" : "Load failed"));
    } finally {
      setLoading(false);
    }
  }, [isBn]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (category && p.category !== category) return false;

      const stock = getListStock(p);
      if (lowStockOnly && stock > 10) return false;

      const s = q.trim().toLowerCase();
      if (!s) return true;

      const blob = [
        p.productCode,
        p.slug,
        p.name?.en,
        p.name?.bn,
        typeof p.name === "string" ? p.name : "",
        p.category,
        p.subcategory,
        p._id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return blob.includes(s);
    });
  }, [products, q, category, lowStockOnly]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteId);
      setProducts((prev) => prev.filter((p) => p._id !== deleteId));
      toast.success(isBn ? "মুছে ফেলা হয়েছে" : "Deleted");
      setDeleteId(null);
    } catch (e) {
      toast.error(e.message || "Failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "পণ্য" : "Products"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            {isBn
              ? "কোড, নাম, স্লাগ দিয়ে সার্চ"
              : "Search by code, name, slug"}
            {lowStockOnly
              ? isBn
                ? " · কম স্টক"
                : " · low stock"
              : ""}
          </p>
        </div>
        <Link
          href="/dashboard/admin/products/add"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-md"
        >
          <FiPlus className="h-4 w-4" />
          {isBn ? "নতুন পণ্য" : "Add product"}
        </Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B896]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              isBn
                ? "প্রোডাক্ট কোড, নাম, slug..."
                : "Product code, name, slug..."
            }
            className="w-full rounded-xl border border-[#E8DFD8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#C9B896]/40"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-[#E8DFD8] bg-white px-3 py-2.5 text-sm text-[#5C0A0A] outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c.key || "all"} value={c.key}>
              {isBn ? c.labelBn : c.labelEn}
            </option>
          ))}
        </select>
        {lowStockOnly && (
          <Link
            href="/dashboard/admin/products"
            className="text-sm font-medium text-[#5C0A0A] underline"
          >
            {isBn ? "সব পণ্য" : "Show all"}
          </Link>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "লোড হচ্ছে..." : "Loading..."}
        </p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD8] bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn ? "কোনো পণ্য নেই" : "No products found"}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFD8] bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#F0E6E4] text-xs uppercase tracking-wider text-[#6B5E58]">
              <tr>
                <th className="px-4 py-3">Img</th>
                <th className="px-4 py-3">{isBn ? "নাম" : "Name"}</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">{isBn ? "দাম" : "Price"}</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3">{isBn ? "অ্যাকশন" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const id = p._id;
                const img = getListImage(p);
                const price = getListPrice(p);
                const stock = getListStock(p);
                const name = p.name?.en || p.name || p.slug;

                return (
                  <tr key={id || p.slug} className="border-t border-[#E8DFD8]">
                    <td className="px-4 py-3">
                      {img ? (
                        <div className="relative h-12 w-10 overflow-hidden rounded-lg border border-[#E8DFD8]">
                          <Image
                            src={img}
                            alt={name}
                            fill
                            className="object-cover"
                            sizes="40px"
                            unoptimized
                          />
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#5C0A0A]">{name}</p>
                      <p className="text-[11px] text-[#6B5E58]">
                        {p.category}
                        {p.slug ? ` · ${p.slug}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {p.productCode || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#5C0A0A]">
                      ৳{Number(price).toLocaleString()}
                    </td>
                    <td
                      className={`px-4 py-3 text-xs font-medium ${
                        stock <= 10 ? "text-amber-700" : "text-emerald-700"
                      }`}
                    >
                      {stock}
                    </td>
                    <td className="px-4 py-3 text-[10px] text-[#6B5E58]">
                      {[
                        p.isFeatured && (isBn ? "ফিচার্ড" : "Featured"),
                        p.isNewArrival && (isBn ? "নতুন" : "New"),
                        p.isBestSeller && (isBn ? "বেস্ট" : "Best"),
                        p.isActive === false && (isBn ? "অফ" : "Off"),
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
            ? "এটি বাতিল করা যাবে না।"
            : "This cannot be undone."
        }
        confirmLabel={isBn ? "মুছুন" : "Delete"}
        cancelLabel={isBn ? "বাতিল" : "Cancel"}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteId(null)}
      />
    </div>
  );
}