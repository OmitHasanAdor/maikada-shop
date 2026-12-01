"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/lib/api";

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

const CATEGORIES = ["burkha", "hijab", "niqab", "outfits", "accessories"];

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

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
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
        throw new Error("Name (EN) and product code are required");
      }
      if (editId) {
        await updateProduct(editId, payload);
      } else {
        await createProduct({
          ...payload,
          createdAt: new Date().toISOString(),
        });
      }
      setOpen(false);
      setForm(emptyForm);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create, edit and manage inventory
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md"
        >
          + Add product
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Form modal-like panel */}
      {open && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">
              {editId ? "Edit product" : "New product"}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-gray-400 hover:text-gray-600"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name (EN) *" name="nameEn" value={form.nameEn} onChange={onChange} required />
            <Field label="Name (BN)" name="nameBn" value={form.nameBn} onChange={onChange} />
            <Field label="Slug" name="slug" value={form.slug} onChange={onChange} placeholder="auto from name if empty" />
            <Field label="Product code *" name="productCode" value={form.productCode} onChange={onChange} required />

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={onChange}
                className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <Field label="Subcategory" name="subcategory" value={form.subcategory} onChange={onChange} />
            <Field label="Regular price *" name="regularPrice" type="number" value={form.regularPrice} onChange={onChange} required />
            <Field label="Discount price" name="discountPrice" type="number" value={form.discountPrice} onChange={onChange} />
            <Field label="Stock *" name="stock" type="number" value={form.stock} onChange={onChange} required />
            <Field label="Fabric" name="fabric" value={form.fabric} onChange={onChange} />
            <Field
              label="Colors (comma separated)"
              name="colors"
              value={form.colors}
              onChange={onChange}
              placeholder="Black, Navy"
            />
            <Field
              label="Sizes (comma separated)"
              name="sizes"
              value={form.sizes}
              onChange={onChange}
              placeholder="52, 54, 56, 58"
            />

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Description (EN)
              </label>
              <textarea
                name="descriptionEn"
                value={form.descriptionEn}
                onChange={onChange}
                rows={2}
                className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Description (BN)
              </label>
              <textarea
                name="descriptionBn"
                value={form.descriptionBn}
                onChange={onChange}
                rows={2}
                className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Image URLs (one per line)
              </label>
              <textarea
                name="images"
                value={form.images}
                onChange={onChange}
                rows={3}
                placeholder="https://..."
                className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>

            <div className="flex flex-wrap gap-4 sm:col-span-2">
              <Check label="Featured" name="isFeatured" checked={form.isFeatured} onChange={onChange} />
              <Check label="New arrival" name="isNewArrival" checked={form.isNewArrival} onChange={onChange} />
              <Check label="Best seller" name="isBestSeller" checked={form.isBestSeller} onChange={onChange} />
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : editId ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-rose-100 px-5 py-2.5 text-sm text-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-sm text-rose-400">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-rose-100 bg-white py-16 text-center text-sm text-gray-500">
          No products. Click “Add product”.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-rose-100 bg-white shadow-sm">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-rose-50 bg-[#FBF8F1]/80 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium">Actions</th>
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
                return (
                  <tr
                    key={p._id}
                    className="border-b border-rose-50 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-rose-50">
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
                          <p className="font-medium text-gray-800">
                            {p.name?.en || "—"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {p.productCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600">
                      {p.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      ৳{Number(price || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          Number(p.stock) <= 0
                            ? "font-medium text-red-500"
                            : "text-emerald-600"
                        }
                      >
                        {p.stock ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[10px] text-gray-400">
                      {[
                        p.isFeatured && "Featured",
                        p.isNewArrival && "New",
                        p.isBestSeller && "Best",
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="text-xs text-gray-400 hover:text-rose-500"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="text-xs font-medium text-rose-500 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
                          className="text-xs font-medium text-red-500 hover:underline"
                        >
                          Delete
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
      <label className="mb-1 block text-xs font-medium text-gray-600">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-rose-100 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-200"
      />
    </div>
  );
}

function Check({ label, name, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-600">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="rounded border-rose-200 text-rose-500 focus:ring-rose-300"
      />
      {label}
    </label>
  );
}