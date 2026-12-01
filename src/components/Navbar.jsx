"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiHeart,
  FiSearch,
  FiUser,
} from "react-icons/fi";
import { GiClothes } from "react-icons/gi";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/products" },
  { name: "Burkha", href: "/products?category=burkha" },
  { name: "Hijab", href: "/products?category=hijab" },
  { name: "Niqab", href: "/products?category=niqab" },
  { name: "Outfits", href: "/products?category=outfits" },
];

const Navbar = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  const { totalItems } = useCart();
  const { totalWish } = useWishlist();

  useEffect(() => {
    setMounted(true);
  }, []);

  // focus input when search opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // close search on route change
  useEffect(() => {
    setSearchOpen(false);
    setOpen(false);
  }, [pathname, searchParams]);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/products") {
      return pathname === "/products" && !searchParams.get("category");
    }
    if (href.includes("category=")) {
      const category = href.split("category=")[1];
      return (
        pathname === "/products" && searchParams.get("category") === category
      );
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  const cartActive = pathname === "/cart";
  const wishActive = pathname === "/wishlist";

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    setOpen(false);
    router.push(`/products?search=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/80 bg-[#FBF8F1]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 shadow-md shadow-rose-200/50">
            <GiClothes className="text-lg text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-800">
            Maikada
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className="relative px-3 py-2 text-sm font-medium text-gray-600 transition hover:text-rose-500"
              >
                <span className={active ? "text-rose-500" : ""}>
                  {link.name}
                </span>
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-gradient-to-r from-rose-400 to-pink-500"
                    initial={{ width: "70%" }}
                    animate={{ width: "40%" }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 28,
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Search toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className={`rounded-xl p-2.5 transition ${
              searchOpen
                ? "bg-rose-50 text-rose-500"
                : "text-gray-600 hover:bg-rose-50 hover:text-rose-500"
            }`}
            aria-label="Search"
          >
            {searchOpen ? (
              <FiX className="h-5 w-5" />
            ) : (
              <FiSearch className="h-5 w-5" />
            )}
          </button>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            className={`relative rounded-xl p-2.5 transition ${
              wishActive
                ? "bg-rose-50 text-rose-500"
                : "text-gray-600 hover:bg-rose-50 hover:text-rose-500"
            }`}
            aria-label="Wishlist"
          >
            <FiHeart
              className={`h-5 w-5 ${wishActive ? "fill-current" : ""}`}
            />
            {mounted && totalWish > 0 ? (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {totalWish}
              </span>
            ) : null}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className={`relative rounded-xl p-2.5 transition ${
              cartActive
                ? "bg-rose-50 text-rose-500"
                : "text-gray-600 hover:bg-rose-50 hover:text-rose-500"
            }`}
            aria-label="Cart"
          >
            <FiShoppingBag className="h-5 w-5" />
            {mounted && totalItems > 0 ? (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            ) : null}
          </Link>

          <Link
            href="/signin"
            className="hidden rounded-xl p-2.5 text-gray-600 transition hover:bg-rose-50 hover:text-rose-500 sm:inline-flex"
            aria-label="Account"
          >
            <FiUser className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl p-2.5 text-gray-600 transition hover:bg-rose-50 hover:text-rose-500 md:hidden"
            aria-label="Menu"
          >
            {open ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Search bar panel */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-rose-100 bg-white"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:px-6 lg:px-8"
            >
              <FiSearch className="h-5 w-5 shrink-0 text-rose-300" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hijab, burkha, outfits..."
                className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-rose-100 bg-[#FBF8F1] md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-rose-50 text-rose-500"
                        : "text-gray-600 hover:bg-rose-50/60"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  cartActive ? "bg-rose-50 text-rose-500" : "text-gray-600"
                }`}
              >
                Cart
                {mounted && totalItems > 0 ? ` (${totalItems})` : ""}
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  wishActive ? "bg-rose-50 text-rose-500" : "text-gray-600"
                }`}
              >
                Wishlist
                {mounted && totalWish > 0 ? ` (${totalWish})` : ""}
              </Link>
              <Link
                href="/signin"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-rose-500"
              >
                Sign In
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;