# 🛍️ Maikada — Modest Fashion E-commerce

A bilingual (বাংলা / English) modest fashion storefront built with **Next.js App Router**, featuring a warm **deep maroon + off-white + champagne gold** aesthetic. Complete with product browsing, cart, wishlist, COD checkout, order tracking, and an admin dashboard.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🎨 Customer-facing
- **Bilingual UI** — Bengali (বাংলা) & English toggle via `LanguageContext`
- **Product catalog** — category filters (Burkha, Hijab, Niqab, Outfits), search, sorting
- **Product detail page** — multi-image gallery, color/size picker, quantity control, stock awareness
- **Cart** — guest + authenticated cart, quantity update, item removal
- **Wishlist** — save/unsave products, synced per user
- **COD checkout** — cash-on-delivery flow with phone/address collection
- **Order tracking** — status timeline (Pending → Confirmed → Shipped → Delivered)
- **Order success page** — shows order ID, track link, continue shopping

### 🔧 Admin dashboard (`/dashboard/admin`)
- **Stats overview** — total products, orders, pending orders, low stock
- **Product management** — full CRUD with bilingual fields, image URLs, flags (Featured / New Arrival / Best Seller)
- **Order management** — inline status updates with coloured badges
- **Role-based access** — `requireRole("admin")` guard on layout

### 🌐 Theme system
| Colour | Hex | Usage |
|--------|-----|-------|
| Deep Maroon | `#5C0A0A` | Headings, primary buttons, active states |
| Darker Maroon | `#7A1212` | Gradient ends, hover states |
| Champagne Gold | `#C9B896` | Accents, icons, borders, skeletons |
| Off-White | `#FAF7F2` | Text on maroon, secondary surfaces |
| Warm Bg | `#FBF8F1` | Page backgrounds |
| Muted Brown | `#6B5E58` | Body text, secondary labels |
| Beige Border | `#E8DFD8` | Dividers, card borders |

---

## 🧱 Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | **Next.js 15** (App Router, RSC) |
| Styling | **Tailwind CSS v4** |
| Animations | **motion/react** (Framer Motion successor) |
| Icons | **react-icons** (`fi` set) |
| Auth | **Better Auth** |
| Notifications | **react-hot-toast** |

---
