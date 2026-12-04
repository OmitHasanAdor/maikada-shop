"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORIES = [
  { key: "burkha", labelEn: "Burkha", labelBn: "বোরকা" },
  { key: "hijab", labelEn: "Hijab", labelBn: "হিজাব" },
  { key: "niqab", labelEn: "Niqab", labelBn: "নিকাব" },
  { key: "outfits", labelEn: "Outfits", labelBn: "আউটফিট" },
  { key: "accessories", labelEn: "Accessories", labelBn: "অ্যাক্সেসরিজ" },
];

const emptyForm = {
  nameEn: "",
  nameBn: "",
  slug: "",
  productCode: "",
  category: "burkha",
  subcategory: "",
  descriptionEn: "",
  descriptionBn: "",
  regularPrice: "",
  discountPrice: "0",
  images: "",
  colors: "",
  sizes: "",
  fabric: "",
  stock: "0",
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
};

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function toPayload(form) {
  return {
    name: { en: form.nameEn.trim(), bn: form.nameBn.trim() },
    slug: form.slug.trim() || slugify(form.nameEn),
    productCode: form.productCode.trim(),
    category: form.category,
    subcategory: form.subcategory.trim(),
    description: {
      en: form.descriptionEn.trim(),
      bn: form.descriptionBn.trim(),
    },
    regularPrice: Number(form.regularPrice) || 0,
    discountPrice: Number(form.discountPrice) || 0,
    images: form.images
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    colors: form.colors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    sizes: form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    fabric: form.fabric.trim(),
    stock: Number(form.stock) || 0,
    isFeatured: !!form.isFeatured,
    isNewArrival: !!form.isNewArrival,
    isBestSeller: !!form.isBestSeller,
  };
}

function fromProduct(p) {
  return {
    nameEn: p.name?.en || "",
    nameBn: p.name?.bn || "",
    slug: p.slug || "",
    productCode: p.productCode || "",
    category: p.category || "burkha",
    subcategory: p.subcategory || "",
    descriptionEn: p.description?.en || "",
    descriptionBn: p.description?.bn || "",
    regularPrice: String(p.regularPrice ?? ""),
    discountPrice: String(p.discountPrice ?? "0"),
    images: (p.images || [])
      .map((img) => (typeof img === "string" ? img : img?.url))
      .filter(Boolean)
      .join("\n"),
    colors: (p.colors || []).join(", "),
    sizes: (p.sizes || []).join(", "),
    fabric: p.fabric || "",
    stock: String(p.stock ?? "0"),
    isFeatured: !!p.isFeatured,
    isNewArrival: !!p.isNewArrival,
    isBestSeller: !!p.isBestSeller,
  };
}

export default function AdminProductsClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const catLabel = (key) => {
    const found = CATEGORIES.find((c) => c.key === key);
    return found ? (isBn ? found.labelBn : found.labelEn) : key;
  };

  const load = () => {
    setLoading(true);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setOpen(true);
    setError("");
  };

  const openEdit = (p) => {
    setEditId(p._id);
    setForm(fromProduct(p));
    setOpen(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = toPayload(form);
      if (!payload.name.en || !payload.productCode) {
        const msg = isBn
          ? "নাম (EN) ও প্রোডাক্ট কোড আবশ্যক"
          : "Name (EN) and product code are required";
        setError(msg);
        toast.error(msg);
        return;
      }
      if (editId) {
        await updateProduct(editId, payload);
        toast.success(isBn ? "পণ্য আপডেট হয়েছে" : "Product updated");
      } else {
        await createProduct({
          ...payload,
          createdAt: new Date().toISOString(),
        });
        toast.success(isBn ? "পণ্য তৈরি হয়েছে" : "Product created");
      }
      setOpen(false);
      setForm(emptyForm);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
      toast.error(err.message || (isBn ? "সেভ ব্যর্থ" : "Save failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmMsg = isBn
      ? "এই পণ্যটি মুছে ফেলবেন?"
      : "Delete this product?";
    if (!confirm(confirmMsg)) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success(isBn ? "পণ্য মুছে ফেলা হয়েছে" : "Product deleted");
    } catch (err) {
      setError(err.message);
      toast.error(err.message || (isBn ? "মুছতে ব্যর্থ" : "Delete failed"));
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
              ? "তৈরি করুন, সম্পাদনা করুন ও ইনভেন্টরি ম্যানেজ করুন"
              : "Create, edit and manage inventory"}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/25 transition hover:opacity-95"
        >
          {isBn ? "+ পণ্য যোগ করুন" : "+ Add product"}
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-[#5C0A0A]/20 bg-[#5C0A0A]/5 px-4 py-3 text-sm text-[#5C0A0A]">
          {error}
        </p>
      )}

      {/* Form panel */}
      {open && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-[#C9B896]/40 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#5C0A0A]">
              {editId
                ? isBn
                  ? "পণ্য সম্পাদনা"
                  : "Edit product"
                : isBn
                  ? "নতুন পণ্য"
                  : "New product"}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-[#6B5E58] hover:text-[#5C0A0A]"
            >
              {isBn ? "বন্ধ" : "Close"}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={isBn ? "নাম (EN) *" : "Name (EN) *"} name="nameEn" value={form.nameEn} onChange={onChange} required />
            <Field label={isBn ? "নাম (BN)" : "Name (BN)"} name="nameBn" value={form.nameBn} onChange={onChange} />
            <Field label={isBn ? "স্লাগ" : "Slug"} name="slug" value={form.slug} onChange={onChange} placeholder={isBn ? "খালি রাখলে নাম থেকে তৈরি হবে" : "auto from name if empty"} />
            <Field label={isBn ? "প্রোডাক্ট কোড *" : "Product code *"} name="productCode" value={form.productCode} onChange={onChange} required />

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {isBn ? "ক্যাটাগরি" : "Category"}
              </label>
              <select
                name="category"
                value={form.category}
                onChange={onChange}
                className="w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none focus:ring-2 focus:ring-[#C9B896]/40"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {isBn ? c.labelBn : c.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <Field label={isBn ? "সাবক্যাটাগরি" : "Subcategory"} name="subcategory" value={form.subcategory} onChange={onChange} />
            <Field label={isBn ? "নিয়মিত মূল্য *" : "Regular price *"} name="regularPrice" type="number" value={form.regularPrice} onChange={onChange} required />
            <Field label={isBn ? "ডিসকাউন্ট মূল্য" : "Discount price"} name="discountPrice" type="number" value={form.discountPrice} onChange={onChange} />
            <Field label={isBn ? "স্টক *" : "Stock *"} name="stock" type="number" value={form.stock} onChange={onChange} required />
            <Field label={isBn ? "কাপড়" : "Fabric"} name="fabric" value={form.fabric} onChange={onChange} />
            <Field
              label={isBn ? "রঙ (কমা দিয়ে)" : "Colors (comma separated)"}
              name="colors"
              value={form.colors}
              onChange={onChange}
              placeholder={isBn ? "কালো, নেভি" : "Black, Navy"}
            />
            <Field
              label={isBn ? "সাইজ (কমা দিয়ে)" : "Sizes (comma separated)"}
              name="sizes"
              value={form.sizes}
              onChange={onChange}
              placeholder="52, 54, 56, 58"
            />

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {isBn ? "বিবরণ (EN)" : "Description (EN)"}
              </label>
              <textarea
                name="descriptionEn"
                value={form.descriptionEn}
                onChange={onChange}
                rows={2}
                className="w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none focus:ring-2 focus:ring-[#C9B896]/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {isBn ? "বিবরণ (BN)" : "Description (BN)"}
              </label>
              <textarea
                name="descriptionBn"
                value={form.descriptionBn}
                onChange={onChange}
                rows={2}
                className="w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none focus:ring-2 focus:ring-[#C9B896]/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
                {isBn
                  ? "ছবির URL (প্রতি লাইনে একটি)"
                  : "Image URLs (one per line)"}
              </label>
              <textarea
                name="images"
                value={form.images}
                onChange={onChange}
                rows={3}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none focus:ring-2 focus:ring-[#C9B896]/40"
              />
            </div>

            <div className="flex flex-wrap gap-4 sm:col-span-2">
              <Check label={isBn ? "ফিচার্ড" : "Featured"} name="isFeatured" checked={form.isFeatured} onChange={onChange} />
              <Check label={isBn ? "নতুন" : "New arrival"} name="isNewArrival" checked={form.isNewArrival} onChange={onChange} />
              <Check label={isBn ? "বেস্ট সেলার" : "Best seller"} name="isBestSeller" checked={form.isBestSeller} onChange={onChange} />
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-md shadow-[#5C0A0A]/25 transition hover:opacity-95 disabled:opacity-60"
            >
              {saving
                ? isBn
                  ? "সেভ হচ্ছে..."
                  : "Saving..."
                : editId
                  ? isBn
                    ? "আপডেট"
                    : "Update"
                  : isBn
                    ? "তৈরি করুন"
                    : "Create"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[#C9B896]/40 px-5 py-2.5 text-sm text-[#6B5E58] transition hover:border-[#C9B896] hover:text-[#5C0A0A]"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-sm text-[#C9B896]">
          {isBn ? "পণ্য লোড হচ্ছে..." : "Loading products..."}
        </p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#C9B896]/40 bg-white py-16 text-center text-sm text-[#6B5E58]">
          {isBn
            ? "কোনো পণ্য নেই। “পণ্য যোগ করুন”-এ ক্লিক করুন।"
            : "No products. Click “Add product”."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#C9B896]/40 bg-white shadow-sm">
          <table className="w-full min-w-200 text-left text-sm">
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
                  {isBn ? "ট্যাগ" : "Flags"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isBn ? "অ্যাকশন" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const img =
                  typeof p.images?.[0] === "string"
                    ? p.images[0]
                    : p.images?.[0]?.url;
                const price =
                  p.discountPrice > 0 ? p.discountPrice : p.regularPrice;
                const displayName =
                  (isBn ? p.name?.bn : p.name?.en) ||
                  p.name?.en ||
                  p.name?.bn ||
                  "—";
                return (
                  <tr
                    key={p._id}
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
                            {p.productCode}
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
                          Number(p.stock) <= 0
                            ? "font-medium text-[#7A1212]"
                            : "text-emerald-700"
                        }
                      >
                        {p.stock ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[10px] text-[#6B5E58]">
                      {[
                        p.isFeatured && (isBn ? "ফিচার্ড" : "Featured"),
                        p.isNewArrival && (isBn ? "নতুন" : "New"),
                        p.isBestSeller && (isBn ? "বেস্ট" : "Best"),
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="text-xs text-[#6B5E58] hover:text-[#5C0A0A]"
                        >
                          {isBn ? "দেখুন" : "View"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="text-xs font-medium text-[#5C0A0A] hover:underline"
                        >
                          {isBn ? "সম্পাদনা" : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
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
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required, placeholder }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none placeholder:text-[#6B5E58]/60 focus:ring-2 focus:ring-[#C9B896]/40"
      />
    </div>
  );
}

function Check({ label, name, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-[#6B5E58]">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="rounded border-[#C9B896] text-[#5C0A0A] focus:ring-[#C9B896]/40"
      />
      {label}
    </label>
  );
}