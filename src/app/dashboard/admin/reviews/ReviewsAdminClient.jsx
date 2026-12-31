"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { FiUpload } from "react-icons/fi";
import {
  getAdminReviews,
  createReview,
  updateReview,
  deleteReview,
  getProducts,
} from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

const empty = {
  productId: "",
  productSlug: "",
  productName: "",
  customerName: "",
  rating: 5,
  text: "",
  images: [],
  isApproved: true,
  sortOrder: 0,
};

export default function ReviewsAdminClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [list, setList] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [reviews, prods] = await Promise.all([
        getAdminReviews(),
        getProducts().catch(() => []),
      ]);
      setList(Array.isArray(reviews) ? reviews : []);
      setProducts(Array.isArray(prods) ? prods : []);
    } catch (e) {
      toast.error(e.message || "Load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onProductPick = (slug) => {
    const p = products.find((x) => x.slug === slug);
    if (!p) {
      setForm((f) => ({
        ...f,
        productSlug: slug,
        productId: "",
        productName: "",
      }));
      return;
    }
    setForm((f) => ({
      ...f,
      productSlug: p.slug,
      productId: p._id || "",
      productName: p.name?.en || p.name || "",
    }));
  };

  const onImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setForm((f) => ({ ...f, images: [...(f.images || []), url] }));
      toast.success(isBn ? "ইমেজ আপলোড" : "Image uploaded");
    } catch {
      toast.error(isBn ? "আপলোড ব্যর্থ" : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (idx) => {
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== idx),
    }));
  };

  const reset = () => {
    setForm(empty);
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.productSlug) {
      toast.error(isBn ? "প্রোডাক্ট বেছে নিন" : "Select a product");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        rating: Number(form.rating) || 5,
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editId) {
        await updateReview(editId, payload);
        toast.success(isBn ? "আপডেট হয়েছে" : "Updated");
      } else {
        await createReview(payload);
        toast.success(isBn ? "রিভিউ যোগ" : "Review added");
      }
      reset();
      await load();
    } catch (err) {
      toast.error(err.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (r) => {
    setEditId(r._id);
    setForm({
      productId: r.productId || "",
      productSlug: r.productSlug || "",
      productName: r.productName || "",
      customerName: r.customerName || "",
      rating: r.rating || 5,
      text: r.text || "",
      images: r.images || [],
      isApproved: r.isApproved !== false,
      sortOrder: r.sortOrder || 0,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteReview(deleteId);
      toast.success(isBn ? "মুছে ফেলা হয়েছে" : "Deleted");
      setDeleteId(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Failed");
    } finally {
      setDeleting(false);
    }
  };

  const toggleApprove = async (r) => {
    try {
      await updateReview(r._id, { isApproved: !r.isApproved });
      await load();
    } catch (e) {
      toast.error(e.message || "Failed");
    }
  };

  const input =
    "w-full rounded-xl border border-[#C9B896]/40 bg-[#FBF8F1]/80 px-3 py-2.5 text-sm text-[#5C0A0A] outline-none focus:ring-2 focus:ring-[#C9B896]/40";

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-[#5C0A0A]">
        {isBn ? "রিভিউ ম্যানেজ" : "Manage Reviews"}
      </h1>
      <p className="mt-1 text-sm text-[#6B5E58]">
        {isBn
          ? "Messenger স্ক্রিনশট আপলোড করে প্রোডাক্টে দেখান"
          : "Upload chat screenshots and show on product pages"}
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm"
      >
        <h2 className="text-sm font-semibold text-[#1C1412]">
          {editId
            ? isBn
              ? "রিভিউ এডিট"
              : "Edit review"
            : isBn
              ? "নতুন রিভিউ"
              : "New review"}
        </h2>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
            {isBn ? "প্রোডাক্ট *" : "Product *"}
          </label>
          <select
            className={input}
            value={form.productSlug}
            onChange={(e) => onProductPick(e.target.value)}
            required
          >
            <option value="">
              {isBn ? "সিলেক্ট করুন" : "Select product"}
            </option>
            {products.map((p) => (
              <option key={p._id || p.slug} value={p.slug}>
                {p.name?.en || p.slug}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
              {isBn ? "কাস্টমার নাম" : "Customer name"}
            </label>
            <input
              className={input}
              value={form.customerName}
              onChange={(e) =>
                setForm((f) => ({ ...f, customerName: e.target.value }))
              }
              placeholder="Sadiya"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
              {isBn ? "রেটিং (১–৫)" : "Rating (1–5)"}
            </label>
            <input
              type="number"
              min={1}
              max={5}
              className={input}
              value={form.rating}
              onChange={(e) =>
                setForm((f) => ({ ...f, rating: e.target.value }))
              }
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#6B5E58]">
            {isBn ? "টেক্সট (ঐচ্ছিক)" : "Text (optional)"}
          </label>
          <textarea
            rows={2}
            className={input}
            value={form.text}
            onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B5E58]">
            {isBn ? "স্ক্রিনশট / ছবি" : "Screenshot / images"}
          </label>
          <p className="mb-2 text-[11px] text-[#6B5E58]">
            {isBn
              ? "Messenger বা WhatsApp রিভিউ স্ক্রিনশট আপলোড করুন (Cloudinary)"
              : "Upload Messenger / WhatsApp review screenshots (Cloudinary)"}
          </p>

          <label
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 transition ${
              uploading
                ? "border-[#C9B896] bg-[#F0E6E4]/50 opacity-70"
                : "border-[#C9B896]/60 bg-[#FBF8F1] hover:border-[#5C0A0A] hover:bg-[#F0E6E4]/40"
            }`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#5C0A0A] text-[#FAF7F2] shadow-md">
              {uploading ? (
                <span className="text-xs font-bold">...</span>
              ) : (
                <FiUpload className="h-5 w-5" />
              )}
            </span>
            <span className="text-sm font-semibold text-[#5C0A0A]">
              {uploading
                ? isBn
                  ? "আপলোড হচ্ছে..."
                  : "Uploading..."
                : isBn
                  ? "ছবি বেছে নিন / আপলোড করুন"
                  : "Choose image / Upload"}
            </span>
            <span className="text-[11px] text-[#6B5E58]">
              JPG, PNG, WEBP ·{" "}
              {isBn ? "একাধিক যোগ করা যাবে" : "You can add multiple"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={onImage}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {(form.images || []).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(form.images || []).map((url, i) => (
                <div
                  key={url + i}
                  className="relative h-24 w-20 overflow-hidden rounded-xl border border-[#E8DFD8] bg-white shadow-sm"
                >
                  <Image
                    src={url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute right-1 top-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white"
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-[#6B5E58]">
          <input
            type="checkbox"
            checked={form.isApproved}
            onChange={(e) =>
              setForm((f) => ({ ...f, isApproved: e.target.checked }))
            }
          />
          {isBn ? "সাইটে দেখাবে (Approved)" : "Show on site (Approved)"}
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] disabled:opacity-60"
          >
            {saving
              ? "..."
              : editId
                ? isBn
                  ? "আপডেট"
                  : "Update"
                : isBn
                  ? "সেভ"
                  : "Save"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-[#E8DFD8] px-5 py-2.5 text-sm font-semibold text-[#6B5E58]"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E8DFD8] bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-[#C9B896]">Loading...</p>
        ) : list.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5E58]">
            {isBn ? "কোনো রিভিউ নেই" : "No reviews yet"}
          </p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#F0E6E4] text-xs text-[#6B5E58]">
              <tr>
                <th className="px-3 py-2">Img</th>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">★</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r._id} className="border-t border-[#E8DFD8]">
                  <td className="px-3 py-2">
                    {r.images?.[0] ? (
                      <div className="relative h-12 w-10 overflow-hidden rounded">
                        <Image
                          src={r.images[0]}
                          alt=""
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
                  <td className="px-3 py-2 text-xs">
                    {r.productName || r.productSlug}
                  </td>
                  <td className="px-3 py-2 text-xs">{r.customerName}</td>
                  <td className="px-3 py-2">{r.rating}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleApprove(r)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        r.isApproved
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {r.isApproved ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(r)}
                        className="text-xs font-medium text-[#5C0A0A] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(r._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={!!deleteId}
        title={isBn ? "রিভিউ মুছবেন?" : "Delete review?"}
        message={
          isBn ? "এটি বাতিল করা যাবে না।" : "This cannot be undone."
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