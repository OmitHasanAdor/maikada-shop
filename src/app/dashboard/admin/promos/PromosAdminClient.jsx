"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getAdminPromos,
  createPromo,
  updatePromo,
  deletePromo,
} from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

const empty = {
  code: "",
  type: "fixed",
  value: "",
  minOrder: "0",
  maxDiscount: "0",
  label: "",
  isActive: true,
  expiresAt: "",
};

export default function PromosAdminClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAdminPromos();
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(e.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setForm(empty);
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      toast.error(isBn ? "কোড লাগবে" : "Code required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value) || 0,
        minOrder: Number(form.minOrder) || 0,
        maxDiscount: Number(form.maxDiscount) || 0,
        label: form.label || form.code,
        isActive: form.isActive,
        expiresAt: form.expiresAt || null,
      };
      if (editId) {
        await updatePromo(editId, payload);
        toast.success(isBn ? "আপডেট" : "Updated");
      } else {
        await createPromo(payload);
        toast.success(isBn ? "প্রোমো যোগ" : "Promo created");
      }
      reset();
      await load();
    } catch (err) {
      toast.error(err.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (p) => {
    setEditId(p._id);
    setForm({
      code: p.code || "",
      type: p.type || "fixed",
      value: String(p.value ?? ""),
      minOrder: String(p.minOrder ?? 0),
      maxDiscount: String(p.maxDiscount ?? 0),
      label: p.label || "",
      isActive: p.isActive !== false,
      expiresAt: p.expiresAt
        ? new Date(p.expiresAt).toISOString().slice(0, 10)
        : "",
    });
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deletePromo(deleteId);
      toast.success(isBn ? "মুছে ফেলা হয়েছে" : "Deleted");
      setDeleteId(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Failed");
    } finally {
      setDeleting(false);
    }
  };

  const toggleActive = async (p) => {
    try {
      await updatePromo(p._id, { isActive: !p.isActive });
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
        {isBn ? "প্রোমো কোড" : "Promo codes"}
      </h1>
      <p className="mt-1 text-sm text-[#6B5E58]">
        {isBn
          ? "চেকআউটে Apply করা কোড ও ডিসকাউন্ট"
          : "Codes customers apply at checkout"}
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm"
      >
        <h2 className="text-sm font-semibold text-[#1C1412]">
          {editId
            ? isBn
              ? "এডিট"
              : "Edit"
            : isBn
              ? "নতুন কোড"
              : "New code"}
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">Code *</label>
            <input
              className={input}
              value={form.code}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  code: e.target.value.toUpperCase(),
                }))
              }
              placeholder="WINTER100"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">Label</label>
            <input
              className={input}
              value={form.label}
              onChange={(e) =>
                setForm((f) => ({ ...f, label: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">
              {isBn ? "ধরন" : "Type"}
            </label>
            <select
              className={input}
              value={form.type}
              onChange={(e) =>
                setForm((f) => ({ ...f, type: e.target.value }))
              }
            >
              <option value="fixed">{isBn ? "ফিক্সড ৳" : "Fixed ৳"}</option>
              <option value="percent">
                {isBn ? "পার্সেন্ট %" : "Percent %"}
              </option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">
              {form.type === "percent" ? "Value %" : "Value ৳"}
            </label>
            <input
              type="number"
              min={0}
              className={input}
              value={form.value}
              onChange={(e) =>
                setForm((f) => ({ ...f, value: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">
              {isBn ? "মিন অর্ডার ৳" : "Min order ৳"}
            </label>
            <input
              type="number"
              min={0}
              className={input}
              value={form.minOrder}
              onChange={(e) =>
                setForm((f) => ({ ...f, minOrder: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">
              {isBn
                ? "ম্যাক্স ডিসকাউন্ট ৳ (শুধু %)"
                : "Max discount ৳ (% only)"}
            </label>
            <input
              type="number"
              min={0}
              className={input}
              value={form.maxDiscount}
              onChange={(e) =>
                setForm((f) => ({ ...f, maxDiscount: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#6B5E58]">
              {isBn ? "মেয়াদ (ঐচ্ছিক)" : "Expires (optional)"}
            </label>
            <input
              type="date"
              className={input}
              value={form.expiresAt}
              onChange={(e) =>
                setForm((f) => ({ ...f, expiresAt: e.target.value }))
              }
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-[#6B5E58]">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) =>
              setForm((f) => ({ ...f, isActive: e.target.checked }))
            }
          />
          Active
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] disabled:opacity-60"
          >
            {saving ? "..." : editId ? "Update" : isBn ? "সেভ" : "Save"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-[#E8DFD8] px-5 py-2.5 text-sm text-[#6B5E58]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E8DFD8] bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-[#C9B896]">Loading...</p>
        ) : list.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5E58]">
            {isBn ? "কোনো প্রোমো নেই" : "No promos yet"}
          </p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-[#F0E6E4] text-xs text-[#6B5E58]">
              <tr>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Value</th>
                <th className="px-3 py-2">Min</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id} className="border-t border-[#E8DFD8]">
                  <td className="px-3 py-2 font-semibold">{p.code}</td>
                  <td className="px-3 py-2 text-xs">{p.type}</td>
                  <td className="px-3 py-2 text-xs">
                    {p.type === "percent" ? `${p.value}%` : `৳${p.value}`}
                  </td>
                  <td className="px-3 py-2 text-xs">৳{p.minOrder || 0}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(p)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {p.isActive ? "Active" : "Off"}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(p)}
                        className="text-xs font-medium text-[#5C0A0A] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(p._id)}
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
        title={isBn ? "প্রোমো মুছবেন?" : "Delete promo?"}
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