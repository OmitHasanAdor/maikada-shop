"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiUpload, FiArrowLeft } from "react-icons/fi";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { getProduct, updateProduct } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";

const emptyColor = () => ({
  nameEn: "",
  nameBn: "",
  code: "",
  hex: "#5C0A0A",
  images: { front: "", back: "", side: "" },
  lengthStock: [],
});

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseList(text) {
  return String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildLengthStock(longSizes, prev = []) {
  const map = new Map(
    (prev || []).map((r) => [String(r.length), Number(r.stock) || 0])
  );
  const rows = [];
  for (const s of longSizes) {
    const len = String(s.label || "").trim();
    if (!len) continue;
    rows.push({ length: len, stock: map.get(len) ?? 0 });
  }
  return rows;
}

/** Migrate old inventory [{length, bodySize, stock}] → sum by length */
function inventoryToLengthStock(inventory = []) {
  const map = new Map();
  for (const r of inventory) {
    const len = String(r.length || "");
    if (!len) continue;
    map.set(len, (map.get(len) || 0) + (Number(r.stock) || 0));
  }
  return [...map.entries()].map(([length, stock]) => ({ length, stock }));
}

function sumLengthStock(lengthStock) {
  return (lengthStock || []).reduce((s, r) => s + (Number(r.stock) || 0), 0);
}

/** Real chest values only — no fake defaults */
function extractBodySizesText(p) {
  const fromField = (p.bodySizes || [])
    .map((b) => {
      if (b == null) return "";
      if (typeof b === "string" || typeof b === "number") {
        return String(b).replace(/\s*inch$/i, "").trim();
      }
      const raw = b.value ?? b.chest ?? b.label ?? "";
      return String(raw)
        .replace(/\s*inch$/i, "")
        .trim();
    })
    .filter(Boolean);

  if (fromField.length) {
    return [...new Set(fromField)].join(", ");
  }

  const set = new Set();
  for (const c of p.colors || []) {
    for (const row of c.inventory || []) {
      const v = row.bodySize ?? row.chest;
      if (v != null && String(v).trim() !== "") {
        set.add(String(v).trim());
      }
    }
  }
  if (set.size) {
    return [...set]
      .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
      .join(", ");
  }

  return "";
}

function extractHijabSizesText(p) {
  const sizes = p.hijabOptions?.sizes || [];
  const labels = sizes
    .map((s) => {
      if (s == null) return "";
      if (typeof s === "string") return s;
      return s.label?.en || s.label?.bn || s.label || s.value || "";
    })
    .map((x) => String(x).trim())
    .filter(Boolean);
  return labels.length ? [...new Set(labels)].join(", ") : "";
}

function productToForm(p) {
  if (!p) return null;

  const pricing = p.pricing || {};

  const lengthSizesRaw = (p.lengthSizes || []).map((s) => ({
    label: String(s.label || "").trim(),
    length: String(s.length ?? "").trim(),
  }));
  const ls =
    lengthSizesRaw.filter((s) => s.label || s.length).length > 0
      ? lengthSizesRaw
      : [
          { label: "M", length: "54" },
          { label: "L", length: "56" },
          { label: "XL", length: "58" },
          { label: "XXL", length: "60" },
        ];

  const bodySizesText = extractBodySizesText(p);
  const hijabSizesText = extractHijabSizesText(p);

  const colors = (p.colors || []).map((c) => {
    const imgs = c.images || [];
    const byAngle = (angle) => {
      const found = imgs.find((im) => im?.angle === angle);
      if (found) return typeof found === "string" ? found : found.url || "";
      return "";
    };
    const list = imgs
      .map((im) => (typeof im === "string" ? im : im?.url || ""))
      .filter(Boolean);

    let lengthStock = [];
    if (Array.isArray(c.lengthStock) && c.lengthStock.length) {
      lengthStock = buildLengthStock(ls, c.lengthStock);
    } else if (Array.isArray(c.inventory) && c.inventory.length) {
      lengthStock = buildLengthStock(ls, inventoryToLengthStock(c.inventory));
    } else {
      lengthStock = buildLengthStock(ls, []);
    }

    return {
      nameEn: c.name?.en || "",
      nameBn: c.name?.bn || "",
      code: c.code || "",
      hex: c.hex || "#333333",
      images: {
        front: byAngle("front") || list[0] || "",
        back: byAngle("back") || list[1] || "",
        side: byAngle("side") || list[2] || "",
      },
      lengthStock,
    };
  });

  return {
    nameEn: p.name?.en || "",
    nameBn: p.name?.bn || "",
    slug: p.slug || "",
    productCode: p.productCode || "",
    category: p.category || "burkha",
    subcategory: p.subcategory || "",
    descEn: p.description?.en || "",
    descBn: p.description?.bn || "",
    regularPrice: String(pricing.regularPrice ?? p.regularPrice ?? ""),
    discountPrice: String(pricing.discountPrice ?? p.discountPrice ?? "0"),
    hijabAddonPrice: String(
      pricing.hijabAddonPrice ?? p.hijabAddonPrice ?? "0"
    ),
    hijabEnabled: Boolean(p.hijabOptions?.enabled ?? p.hijabOptional ?? false),
    hijabSizesText,
    fabricEn: p.fabric?.en || (typeof p.fabric === "string" ? p.fabric : ""),
    fabricBn: p.fabric?.bn || "",
    lengthSizes: ls,
    bodySizesText,
    isFeatured: !!p.isFeatured,
    isNewArrival: !!p.isNewArrival,
    isBestSeller: !!p.isBestSeller,
    isActive: p.isActive !== false,
    colors: colors.length ? colors : [emptyColor()],
  };
}

function buildPayload(form) {
  const regularPrice = Number(form.regularPrice) || 0;
  const discountPrice = Number(form.discountPrice) || 0;
  const hijabAddonPrice = Number(form.hijabAddonPrice) || 0;
  const bodyList = parseList(form.bodySizesText);
  const hijabSizeLabels = parseList(form.hijabSizesText);

  return {
    name: { en: form.nameEn.trim(), bn: form.nameBn.trim() },
    slug: form.slug.trim() || slugify(form.nameEn),
    productCode: form.productCode.trim(),
    category: form.category,
    subcategory: form.subcategory.trim(),
    description: { en: form.descEn.trim(), bn: form.descBn.trim() },
    pricing: {
      regularPrice,
      discountPrice,
      hijabAddonPrice,
      currency: "BDT",
    },
    regularPrice,
    discountPrice,
    hijabAddonPrice,
    hijabOptional: form.hijabEnabled,
    hijabOptions: {
      enabled: form.hijabEnabled,
      sizes: hijabSizeLabels.map((label) => ({
        value: slugify(label) || label,
        label: { en: label, bn: label },
      })),
      options: [
        {
          value: "without-hijab",
          label: { en: "Without Hijab", bn: "হিজাব ছাড়া" },
          additionalPrice: 0,
        },
        {
          value: "with-hijab",
          label: { en: "With Matching Hijab", bn: "ম্যাচিং হিজাবসহ" },
          additionalPrice: hijabAddonPrice,
        },
      ],
    },
    fabric: { en: form.fabricEn.trim(), bn: form.fabricBn.trim() },
    lengthSizes: form.lengthSizes.map((s) => ({
      label: s.label,
      length: Number(s.length) || s.length,
      unit: "inch",
    })),
    bodySizes: bodyList.map((v) => ({
      value: String(v),
      chest: Number(v) || v,
      unit: "inch",
      label: `${v} inch`,
    })),
    sizeGuide: {
      lengthLabel: { en: "Long size", bn: "লম্বা সাইজ" },
      bodyLabel: { en: "1/2 Chest", bn: "বুকের মাপ (অর্ধেক)" },
      unit: "inch",
      note: {
        en: "Stock is by long size. Chest is for fit selection only.",
        bn: "স্টক লম্বা সাইজ অনুযায়ী। চেস্ট শুধু মাপ বেছে নেওয়ার জন্য।",
      },
    },
    colors: form.colors.map((c) => {
      const lengthStock = (
        c.lengthStock?.length
          ? c.lengthStock
          : buildLengthStock(form.lengthSizes, [])
      ).map((r) => ({
        length: String(r.length),
        stock: Number(r.stock) || 0,
      }));
      const imgs = [];
      if (c.images.front)
        imgs.push({
          url: c.images.front,
          angle: "front",
          alt: { en: `${c.nameEn} front`, bn: `${c.nameBn} সামনে` },
        });
      if (c.images.back)
        imgs.push({
          url: c.images.back,
          angle: "back",
          alt: { en: `${c.nameEn} back`, bn: `${c.nameBn} পেছনে` },
        });
      if (c.images.side)
        imgs.push({
          url: c.images.side,
          angle: "side",
          alt: { en: `${c.nameEn} side`, bn: `${c.nameBn} পাশে` },
        });
      return {
        name: { en: c.nameEn.trim(), bn: c.nameBn.trim() },
        code: c.code.trim() || slugify(c.nameEn),
        hex: c.hex || "#333333",
        stock: sumLengthStock(lengthStock),
        lengthStock,
        images: imgs,
        inventory: [],
      };
    }),
    isFeatured: form.isFeatured,
    isNewArrival: form.isNewArrival,
    isBestSeller: form.isBestSeller,
    isActive: form.isActive,
    updatedAt: new Date().toISOString(),
  };
}

export default function EditProductClient({ productId }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [form, setForm] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getProduct(productId);
        if (!data) throw new Error("Product not found");
        if (!cancelled) setForm(productToForm(data));
      } catch (e) {
        toast.error(e.message || "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const setField = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const setLengthSizes = (lengthSizes) => {
    setForm((p) => ({
      ...p,
      lengthSizes,
      colors: p.colors.map((c) => ({
        ...c,
        lengthStock: buildLengthStock(lengthSizes, c.lengthStock),
      })),
    }));
  };

  const updateColor = (index, key, value) => {
    setForm((prev) => {
      const colors = [...prev.colors];
      colors[index] = { ...colors[index], [key]: value };
      if (key === "nameEn" && !colors[index].code) {
        colors[index].code = slugify(value);
      }
      return { ...prev, colors };
    });
  };

  const updateColorImage = (index, angle, url) => {
    setForm((prev) => {
      const colors = [...prev.colors];
      colors[index] = {
        ...colors[index],
        images: { ...colors[index].images, [angle]: url },
      };
      return { ...prev, colors };
    });
  };

  const updateLengthStock = (colorIndex, rowIndex, stock) => {
    setForm((prev) => {
      const colors = [...prev.colors];
      const ls = [...(colors[colorIndex].lengthStock || [])];
      ls[rowIndex] = { ...ls[rowIndex], stock: Number(stock) || 0 };
      colors[colorIndex] = { ...colors[colorIndex], lengthStock: ls };
      return { ...prev, colors };
    });
  };

  const handleUpload = async (index, angle, file) => {
    if (!file) return;
    const key = `${index}-${angle}`;
    setUploading(key);
    try {
      const url = await uploadToCloudinary(file);
      updateColorImage(index, angle, url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const runConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === "image") {
      updateColorImage(confirmAction.index, confirmAction.angle, "");
      toast.success("Image removed");
    }
    if (confirmAction.type === "color") {
      setForm((prev) => ({
        ...prev,
        colors: prev.colors.filter((_, j) => j !== confirmAction.index),
      }));
      toast.success("Color removed");
    }
    setConfirmAction(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form?.nameEn?.trim()) {
      toast.error("Name (EN) required");
      return;
    }
    if (form.colors.some((c) => !c.images?.front)) {
      toast.error("Each color needs a front image");
      return;
    }
    setSaving(true);
    try {
      await updateProduct(productId, buildPayload(form));
      toast.success("Product updated");
      router.push("/dashboard/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Update failed");
      setSaving(false);
    }
  };

  const input =
    "w-full rounded-xl border border-[#E8DFD8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/25";
  const labelCls = "mb-1 block text-xs font-semibold text-[#6B5E58]";

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center p-8 text-sm text-[#C9B896]">
        Loading product...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="p-8 text-center text-sm text-red-600">
        Product not found.{" "}
        <Link href="/dashboard/admin/products" className="underline">
          Back
        </Link>
      </div>
    );
  }

  const confirmTitle =
    confirmAction?.type === "color"
      ? "Remove this color?"
      : "Remove this image?";
  const confirmMessage =
    confirmAction?.type === "color"
      ? "This color and its images will be removed from the form. Save the product to apply."
      : `The ${confirmAction?.angle || ""} image will be cleared. Save the product to apply.`;

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/admin/products"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[#5C0A0A] hover:underline"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to products
        </Link>

        <h1 className="text-2xl font-bold text-[#1C1412]">Edit Product</h1>
        <p className="mt-1 font-mono text-xs text-[#6B5E58]">{productId}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">Basic info</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Name (EN) *</label>
                <input
                  className={input}
                  value={form.nameEn}
                  onChange={(e) => setField("nameEn", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Name (BN)</label>
                <input
                  className={input}
                  value={form.nameBn}
                  onChange={(e) => setField("nameBn", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Slug</label>
                <input
                  className={input}
                  value={form.slug}
                  onChange={(e) => setField("slug", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Product code</label>
                <input
                  className={input}
                  value={form.productCode}
                  onChange={(e) => setField("productCode", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select
                  className={input}
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                >
                  <option value="burkha">Burkha</option>
                  <option value="hijab">Hijab</option>
                  <option value="niqab">Niqab</option>
                  <option value="outfits">Outfits</option>
                  <option value="accessories">Accessories</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Subcategory</label>
                <input
                  className={input}
                  value={form.subcategory}
                  onChange={(e) => setField("subcategory", e.target.value)}
                />
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Description (EN)</label>
                <textarea
                  className={input}
                  rows={4}
                  value={form.descEn}
                  onChange={(e) => setField("descEn", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Description (BN)</label>
                <textarea
                  className={input}
                  rows={4}
                  value={form.descBn}
                  onChange={(e) => setField("descBn", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">
              Pricing & hijab
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Regular *</label>
                <input
                  type="number"
                  className={input}
                  value={form.regularPrice}
                  onChange={(e) => setField("regularPrice", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Discount</label>
                <input
                  type="number"
                  className={input}
                  value={form.discountPrice}
                  onChange={(e) => setField("discountPrice", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Hijab addon ৳</label>
                <input
                  type="number"
                  className={input}
                  value={form.hijabAddonPrice}
                  onChange={(e) => setField("hijabAddonPrice", e.target.value)}
                  disabled={!form.hijabEnabled}
                />
              </div>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.hijabEnabled}
                onChange={(e) => setField("hijabEnabled", e.target.checked)}
              />
              Hijab optional
            </label>
            {form.hijabEnabled && (
              <div className="mt-3">
                <label className={labelCls}>
                  Hijab sizes (comma separated)
                </label>
                <input
                  className={input}
                  value={form.hijabSizesText}
                  onChange={(e) => setField("hijabSizesText", e.target.value)}
                  placeholder="Free size, S, M, L"
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">
              Fabric & sizes
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Fabric (EN)</label>
                <input
                  className={input}
                  value={form.fabricEn}
                  onChange={(e) => setField("fabricEn", e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Fabric (BN)</label>
                <input
                  className={input}
                  value={form.fabricBn}
                  onChange={(e) => setField("fabricBn", e.target.value)}
                />
              </div>
            </div>

            <p className={`${labelCls} mt-4`}>Long size (label + inch)</p>
            <div className="space-y-2">
              {form.lengthSizes.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className={input}
                    placeholder="M"
                    value={s.label}
                    onChange={(e) => {
                      const lengthSizes = [...form.lengthSizes];
                      lengthSizes[i] = { ...s, label: e.target.value };
                      setLengthSizes(lengthSizes);
                    }}
                  />
                  <input
                    className={input}
                    placeholder="54"
                    value={s.length}
                    onChange={(e) => {
                      const lengthSizes = [...form.lengthSizes];
                      lengthSizes[i] = { ...s, length: e.target.value };
                      setLengthSizes(lengthSizes);
                    }}
                  />
                  <button
                    type="button"
                    className="rounded-xl border border-red-100 px-3 text-red-500"
                    onClick={() =>
                      setLengthSizes(form.lengthSizes.filter((_, j) => j !== i))
                    }
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="text-xs font-semibold text-[#5C0A0A]"
                onClick={() =>
                  setLengthSizes([
                    ...form.lengthSizes,
                    { label: "", length: "" },
                  ])
                }
              >
                + Add long size
              </button>
            </div>

            <div className="mt-4">
              <label className={labelCls}>
                Chest / ½ body (comma) — no stock
              </label>
              <input
                className={input}
                value={form.bodySizesText}
                onChange={(e) => setField("bodySizesText", e.target.value)}
                placeholder="22, 23, 24, 25, 26"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1C1412]">
                Colors, images & stock (by long size)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setField("colors", [
                    ...form.colors,
                    {
                      ...emptyColor(),
                      lengthStock: buildLengthStock(form.lengthSizes, []),
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#5C0A0A] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <FiPlus /> Color
              </button>
            </div>

            <div className="space-y-6">
              {form.colors.map((c, index) => {
                const ls =
                  c.lengthStock?.length > 0
                    ? c.lengthStock
                    : buildLengthStock(form.lengthSizes, []);
                const total = sumLengthStock(ls);

                return (
                  <div
                    key={index}
                    className="rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 p-4"
                  >
                    <div className="mb-3 flex justify-between">
                      <p className="text-xs font-bold text-[#5C0A0A]">
                        Color #{index + 1}
                        <span className="ml-2 font-normal text-[#6B5E58]">
                          Total stock: {total}
                        </span>
                      </p>
                      {form.colors.length > 1 && (
                        <button
                          type="button"
                          className="text-xs font-medium text-red-600 hover:underline"
                          onClick={() =>
                            setConfirmAction({ type: "color", index })
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Name EN</label>
                        <input
                          className={input}
                          value={c.nameEn}
                          onChange={(e) =>
                            updateColor(index, "nameEn", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Name BN</label>
                        <input
                          className={input}
                          value={c.nameBn}
                          onChange={(e) =>
                            updateColor(index, "nameBn", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Code</label>
                        <input
                          className={input}
                          value={c.code}
                          onChange={(e) =>
                            updateColor(index, "code", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Hex</label>
                        <input
                          type="color"
                          className="h-10 w-full rounded-xl border border-[#E8DFD8]"
                          value={c.hex}
                          onChange={(e) =>
                            updateColor(index, "hex", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {["front", "back", "side"].map((angle) => (
                        <div key={angle}>
                          <p className={`${labelCls} capitalize`}>{angle}</p>
                          {c.images[angle] ? (
                            <div className="relative mb-2 aspect-[3/4] overflow-hidden rounded-lg border border-[#E8DFD8] bg-white">
                              <Image
                                src={c.images[angle]}
                                alt={angle}
                                fill
                                className="object-cover"
                                sizes="120px"
                                unoptimized
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    type: "image",
                                    index,
                                    angle,
                                  })
                                }
                                className="absolute right-1 top-1 rounded-full bg-black/60 p-1.5 text-white hover:bg-red-600"
                                aria-label={`Remove ${angle}`}
                                title="Remove image"
                              >
                                <FiTrash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : null}
                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#C9B896] bg-white px-2 py-2 text-xs text-[#5C0A0A]">
                            <FiUpload className="h-3.5 w-3.5" />
                            {uploading === `${index}-${angle}`
                              ? "..."
                              : "Upload"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={!!uploading}
                              onChange={(e) =>
                                handleUpload(index, angle, e.target.files?.[0])
                              }
                            />
                          </label>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4">
                      <p className={labelCls}>Stock by long size</p>
                      <div className="overflow-x-auto rounded-xl border border-[#E8DFD8] bg-white">
                        <table className="min-w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#E8DFD8] bg-[#F7F3EE] text-[#6B5E58]">
                              <th className="px-3 py-2 font-semibold">
                                Long size
                              </th>
                              <th className="px-3 py-2 font-semibold">Stock</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ls.map((row, ri) => (
                              <tr
                                key={`${row.length}-${ri}`}
                                className="border-b border-[#E8DFD8]/80"
                              >
                                <td className="px-3 py-1.5 font-medium text-[#1C1412]">
                                  {row.length}
                                </td>
                                <td className="px-3 py-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    className="w-24 rounded-lg border border-[#E8DFD8] px-2 py-1 text-sm outline-none focus:border-[#C9B896]"
                                    value={row.stock}
                                    onChange={(e) =>
                                      updateLengthStock(
                                        index,
                                        ri,
                                        e.target.value
                                      )
                                    }
                                  />
                                </td>
                              </tr>
                            ))}
                            {ls.length === 0 && (
                              <tr>
                                <td
                                  colSpan={2}
                                  className="px-3 py-3 text-[#6B5E58]"
                                >
                                  Add long sizes above first.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-[#1C1412]">Flags</h2>
            <div className="flex flex-wrap gap-4 text-sm">
              {[
                ["isFeatured", "Featured"],
                ["isNewArrival", "New arrival"],
                ["isBestSeller", "Best seller"],
                ["isActive", "Active"],
              ].map(([key, lab]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) => setField(key, e.target.checked)}
                  />
                  {lab}
                </label>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={saving || !!uploading}
            className="w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-sm font-semibold text-[#FAF7F2] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Update product"}
          </button>
        </form>
      </div>

      <ConfirmModal
        open={!!confirmAction}
        title={confirmTitle}
        message={confirmMessage}
        confirmLabel="Yes, remove"
        cancelLabel="Cancel"
        onConfirm={runConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}