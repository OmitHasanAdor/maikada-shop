"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiUpload, FiArrowLeft } from "react-icons/fi";
import { uploadToCloudinary } from "@/lib/cloudinary";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyColor = () => ({
  nameEn: "",
  nameBn: "",
  code: "",
  hex: "#5C0A0A",
  images: { front: "", back: "", side: "" },
  /** { length: "M", bodySize: "22", stock: 4 } */
  inventory: [],
});

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseBodySizes(text) {
  return String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Build full long × chest grid; keep existing stock values */
function buildInventoryGrid(longSizes, bodyList, prevInventory = []) {
  const map = new Map(
    (prevInventory || []).map((r) => [
      `${r.length}__${r.bodySize}`,
      Number(r.stock) || 0,
    ])
  );
  const rows = [];
  for (const s of longSizes) {
    const len = s.label?.trim();
    if (!len) continue;
    for (const chest of bodyList) {
      rows.push({
        length: len,
        bodySize: String(chest),
        stock: map.get(`${len}__${chest}`) ?? 0,
      });
    }
  }
  return rows;
}

function sumStock(inventory) {
  return (inventory || []).reduce((s, r) => s + (Number(r.stock) || 0), 0);
}

export default function AddProductClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(null);

  const [form, setForm] = useState({
    nameEn: "",
    nameBn: "",
    slug: "",
    productCode: "",
    category: "burkha",
    subcategory: "full-cover",
    descEn: "",
    descBn: "",
    regularPrice: "",
    discountPrice: "",
    hijabAddonPrice: "0",
    hijabEnabled: true,
    fabricEn: "Premium Nida",
    fabricBn: "প্রিমিয়াম নিদা",
    lengthSizes: [
      { label: "M", length: "54" },
      { label: "L", length: "56" },
      { label: "XL", length: "58" },
      { label: "XXL", length: "60" },
    ],
    bodySizesText: "22, 23, 24, 25, 26",
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
  });

  const [colors, setColors] = useState([emptyColor()]);

  const setField = (key, value) => {
    setForm((p) => {
      const next = { ...p, [key]: value };
      if (key === "nameEn" && !p.slugManual) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  /** After long/chest list changes → refresh each color inventory grid */
  const syncInventories = (lengthSizes, bodySizesText) => {
    const bodyList = parseBodySizes(bodySizesText);
    setColors((prev) =>
      prev.map((c) => ({
        ...c,
        inventory: buildInventoryGrid(lengthSizes, bodyList, c.inventory),
      }))
    );
  };

  const setLengthSizes = (lengthSizes) => {
    setField("lengthSizes", lengthSizes);
    syncInventories(lengthSizes, form.bodySizesText);
  };

  const setBodySizesText = (text) => {
    setField("bodySizesText", text);
    syncInventories(form.lengthSizes, text);
  };

  const updateColor = (index, key, value) => {
    setColors((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      if (key === "nameEn" && !next[index].code) {
        next[index].code = slugify(value);
      }
      return next;
    });
  };

  const updateColorImage = (index, angle, url) => {
    setColors((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        images: { ...next[index].images, [angle]: url },
      };
      return next;
    });
  };

  const updateInventoryStock = (colorIndex, rowIndex, stock) => {
    setColors((prev) => {
      const next = [...prev];
      const inv = [...(next[colorIndex].inventory || [])];
      inv[rowIndex] = { ...inv[rowIndex], stock: Number(stock) || 0 };
      next[colorIndex] = { ...next[colorIndex], inventory: inv };
      return next;
    });
  };

  const ensureInventory = (colorIndex) => {
    setColors((prev) => {
      const c = prev[colorIndex];
      if (c.inventory?.length) return prev;
      const bodyList = parseBodySizes(form.bodySizesText);
      const next = [...prev];
      next[colorIndex] = {
        ...c,
        inventory: buildInventoryGrid(form.lengthSizes, bodyList, []),
      };
      return next;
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
      console.error(err);
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const buildPayload = () => {
    const regularPrice = Number(form.regularPrice) || 0;
    const discountPrice = Number(form.discountPrice) || 0;
    const hijabAddonPrice = Number(form.hijabAddonPrice) || 0;
    const bodyList = parseBodySizes(form.bodySizesText);

    return {
      name: { en: form.nameEn.trim(), bn: form.nameBn.trim() },
      slug: form.slug.trim() || slugify(form.nameEn),
      productCode: form.productCode.trim(),
      category: form.category,
      subcategory: form.subcategory,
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
          en: "All measurements are in inches.",
          bn: "সব মাপ ইঞ্চিতে।",
        },
      },
      colors: colors.map((c) => {
        const bodyList2 = parseBodySizes(form.bodySizesText);
        const inventory = (
          c.inventory?.length
            ? c.inventory
            : buildInventoryGrid(form.lengthSizes, bodyList2, [])
        ).map((r) => ({
          length: r.length,
          bodySize: String(r.bodySize),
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
          stock: sumStock(inventory),
          images: imgs,
          inventory,
        };
      }),
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      isBestSeller: form.isBestSeller,
      isActive: true,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // prevent double submit

    if (!form.nameEn.trim()) {
      toast.error("Name (EN) required");
      return;
    }
    if (!form.regularPrice) {
      toast.error("Regular price required");
      return;
    }
    if (colors.some((c) => !c.images.front)) {
      toast.error("Each color needs at least a front image");
      return;
    }

    setLoading(true);
    try {
      const payload = buildPayload();
      // IMPORTANT: template string, not tagged template
      const res = await fetch(`${API}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create product");
      }
      toast.success("Product created");
      router.push("/dashboard/admin/products");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Error");
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-[#E8DFD8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C9B896] focus:ring-2 focus:ring-[#C9B896]/25";
  const label = "mb-1 block text-xs font-semibold text-[#6B5E58]";

  return (
    <div className="min-h-screen bg-[#F7F3EE] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/admin/products"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[#5C0A0A] hover:underline"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to products
        </Link>

        <h1 className="text-2xl font-bold text-[#1C1412]">Add Product</h1>
        <p className="mt-1 text-sm text-[#6B5E58]">
          Multi-color · Long size + chest stock · Cloudinary · Hijab option
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Basic */}
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">Basic info</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Name (EN) *</label>
                <input
                  className={input}
                  value={form.nameEn}
                  onChange={(e) => setField("nameEn", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={label}>Name (BN)</label>
                <input
                  className={input}
                  value={form.nameBn}
                  onChange={(e) => setField("nameBn", e.target.value)}
                />
              </div>
              <div>
                <label className={label}>Slug</label>
                <input
                  className={input}
                  value={form.slug}
                  onChange={(e) => {
                    setForm((p) => ({
                      ...p,
                      slug: e.target.value,
                      slugManual: true,
                    }));
                  }}
                />
              </div>
              <div>
                <label className={label}>Product code</label>
                <input
                  className={input}
                  value={form.productCode}
                  onChange={(e) => setField("productCode", e.target.value)}
                  placeholder="MKD-26090"
                />
              </div>
              <div>
                <label className={label}>Category</label>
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
                <label className={label}>Subcategory</label>
                <input
                  className={input}
                  value={form.subcategory}
                  onChange={(e) => setField("subcategory", e.target.value)}
                />
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Description (EN)</label>
                <textarea
                  className={input}
                  rows={4}
                  value={form.descEn}
                  onChange={(e) => setField("descEn", e.target.value)}
                  placeholder="Line breaks are kept on the product page"
                />
              </div>
              <div>
                <label className={label}>Description (BN)</label>
                <textarea
                  className={input}
                  rows={4}
                  value={form.descBn}
                  onChange={(e) => setField("descBn", e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">Pricing</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={label}>Regular *</label>
                <input
                  type="number"
                  className={input}
                  value={form.regularPrice}
                  onChange={(e) => setField("regularPrice", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={label}>Discount</label>
                <input
                  type="number"
                  className={input}
                  value={form.discountPrice}
                  onChange={(e) => setField("discountPrice", e.target.value)}
                />
              </div>
              <div>
                <label className={label}>Hijab addon ৳</label>
                <input
                  type="number"
                  className={input}
                  value={form.hijabAddonPrice}
                  onChange={(e) => setField("hijabAddonPrice", e.target.value)}
                  disabled={!form.hijabEnabled}
                />
              </div>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-[#1C1412]">
              <input
                type="checkbox"
                checked={form.hijabEnabled}
                onChange={(e) => setField("hijabEnabled", e.target.checked)}
              />
              Hijab optional (with / without)
            </label>
          </section>

          {/* Fabric & long sizes */}
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#1C1412]">
              Fabric & sizes
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Fabric (EN)</label>
                <input
                  className={input}
                  value={form.fabricEn}
                  onChange={(e) => setField("fabricEn", e.target.value)}
                />
              </div>
              <div>
                <label className={label}>Fabric (BN)</label>
                <input
                  className={input}
                  value={form.fabricBn}
                  onChange={(e) => setField("fabricBn", e.target.value)}
                />
              </div>
            </div>

            <p className={`${label} mt-4`}>
              Long size (label + inch) — e.g. M = 54&quot;
            </p>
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
                      setLengthSizes(
                        form.lengthSizes.filter((_, j) => j !== i)
                      )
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
              <label className={label}>
                Chest / ½ body (comma separated inches)
              </label>
              <input
                className={input}
                value={form.bodySizesText}
                onChange={(e) => setBodySizesText(e.target.value)}
                placeholder="22, 23, 24, 25, 26"
              />
              <p className="mt-1 text-[11px] text-[#6B5E58]">
                Stock is set per Long size × Chest for each color below.
              </p>
            </div>
          </section>

          {/* Colors */}
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1C1412]">
                Colors, images & stock
              </h2>
              <button
                type="button"
                onClick={() => {
                  const bodyList = parseBodySizes(form.bodySizesText);
                  setColors((p) => [
                    ...p,
                    {
                      ...emptyColor(),
                      inventory: buildInventoryGrid(
                        form.lengthSizes,
                        bodyList,
                        []
                      ),
                    },
                  ]);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5C0A0A] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <FiPlus /> Color
              </button>
            </div>

            <div className="space-y-6">
              {colors.map((c, index) => {
                const inv =
                  c.inventory?.length > 0
                    ? c.inventory
                    : buildInventoryGrid(
                        form.lengthSizes,
                        parseBodySizes(form.bodySizesText),
                        []
                      );
                const total = sumStock(inv);

                return (
                  <div
                    key={index}
                    className="rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 p-4"
                    onFocus={() => ensureInventory(index)}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-bold text-[#5C0A0A]">
                        Color #{index + 1}
                        <span className="ml-2 font-normal text-[#6B5E58]">
                          Total stock: {total}
                        </span>
                      </p>
                      {colors.length > 1 && (
                        <button
                          type="button"
                          className="text-xs text-red-600"
                          onClick={() =>
                            setColors((p) => p.filter((_, j) => j !== index))
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={label}>Name EN *</label>
                        <input
                          className={input}
                          value={c.nameEn}
                          onChange={(e) =>
                            updateColor(index, "nameEn", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div>
                        <label className={label}>Name BN</label>
                        <input
                          className={input}
                          value={c.nameBn}
                          onChange={(e) =>
                            updateColor(index, "nameBn", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className={label}>Code</label>
                        <input
                          className={input}
                          value={c.code}
                          onChange={(e) =>
                            updateColor(index, "code", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className={label}>Hex</label>
                        <input
                          type="color"
                          className="h-10 w-full cursor-pointer rounded-xl border border-[#E8DFD8]"
                          value={c.hex}
                          onChange={(e) =>
                            updateColor(index, "hex", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    {/* Images */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {["front", "back", "side"].map((angle) => (
                        <div key={angle}>
                          <p className={`${label} capitalize`}>
                            {angle} {angle === "front" ? "*" : ""}
                          </p>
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
                            </div>
                          ) : null}
                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#C9B896] bg-white px-2 py-2 text-xs text-[#5C0A0A]">
                            <FiUpload className="h-3.5 w-3.5" />
                            {uploading === `${index}-${angle}`
                              ? "Uploading..."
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

                    {/* Stock matrix: Long × Chest */}
                    <div className="mt-4">
                      <p className={label}>
                        Stock by Long size × Chest
                      </p>
                      <div className="overflow-x-auto rounded-xl border border-[#E8DFD8] bg-white">
                        <table className="min-w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#E8DFD8] bg-[#F7F3EE] text-[#6B5E58]">
                              <th className="px-3 py-2 font-semibold">Long</th>
                              <th className="px-3 py-2 font-semibold">Chest</th>
                              <th className="px-3 py-2 font-semibold">Stock</th>
                            </tr>
                          </thead>
                          <tbody>
                            {inv.map((row, ri) => (
                              <tr
                                key={`${row.length}-${row.bodySize}-${ri}`}
                                className="border-b border-[#E8DFD8]/80"
                              >
                                <td className="px-3 py-1.5 font-medium text-[#1C1412]">
                                  {row.length}
                                </td>
                                <td className="px-3 py-1.5 text-[#6B5E58]">
                                  {row.bodySize}&quot;
                                </td>
                                <td className="px-3 py-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    className="w-20 rounded-lg border border-[#E8DFD8] px-2 py-1 text-sm outline-none focus:border-[#C9B896]"
                                    value={row.stock}
                                    onChange={(e) => {
                                      ensureInventory(index);
                                      updateInventoryStock(
                                        index,
                                        ri,
                                        e.target.value
                                      );
                                    }}
                                    onFocus={() => ensureInventory(index)}
                                  />
                                </td>
                              </tr>
                            ))}
                            {inv.length === 0 && (
                              <tr>
                                <td
                                  colSpan={3}
                                  className="px-3 py-3 text-[#6B5E58]"
                                >
                                  Add long sizes &amp; chest list above first.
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

          {/* Flags */}
          <section className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-[#1C1412]">Flags</h2>
            <div className="flex flex-wrap gap-4 text-sm">
              {[
                ["isFeatured", "Featured"],
                ["isNewArrival", "New arrival"],
                ["isBestSeller", "Best seller"],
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
            disabled={loading || !!uploading}
            className="w-full rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-3.5 text-sm font-semibold text-[#FAF7F2] shadow-md disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create product"}
          </button>
        </form>
      </div>
    </div>
  );
}