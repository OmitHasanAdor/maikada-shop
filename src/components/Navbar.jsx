"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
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
  FiLogOut,
  FiLayout,
  FiPackage,
} from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";
import { authClient } from "@/lib/auth-client";

const copy = {
  en: {
    home: "Home",
    shop: "Shop",
    burkha: "Burkha",
    hijab: "Hijab",
    niqab: "Niqab",
    outfits: "Outfits",
    searchPh: "Search hijab, burkha, outfits...",
    search: "Search",
    cart: "Cart",
    wishlist: "Wishlist",
    signIn: "Sign In",
    dashboard: "Dashboard",
    myOrders: "My Orders",
    trackOrder: "Track Order",
    signOut: "Sign Out",
  },
  bn: {
    home: "হোম",
    shop: "শপ",
    burkha: "বোরখা",
    hijab: "হিজাব",
    niqab: "নিকাব",
    outfits: "আউটফিট",
    searchPh: "হিজাব, বোরখা, আউটফিট খুঁজুন...",
    search: "খুঁজুন",
    cart: "কার্ট",
    wishlist: "উইশলিস্ট",
    signIn: "সাইন ইন",
    dashboard: "ড্যাশবোর্ড",
    myOrders: "আমার অর্ডার",
    trackOrder: "অর্ডার ট্র্যাক",
    signOut: "সাইন আউট",
  },
};

const Navbar = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const inputRef = useRef(null);
  const accountRef = useRef(null);

  const { totalItems } = useCart();
  const { totalWish } = useWishlist();
  const { lang, setLang } = useLanguage();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = user?.role || "buyer";
  const isAdmin = role === "admin";
  const isLoggedIn = Boolean(user);

  const t = copy[lang] || copy.en;

  const navLinks = [
    { name: t.home, href: "/" },
    { name: t.shop, href: "/products" },
    { name: t.burkha, href: "/products?category=burkha" },
    { name: t.hijab, href: "/products?category=hijab" },
    { name: t.niqab, href: "/products?category=niqab" },
    { name: t.outfits, href: "/products?category=outfits" },
  ];

  const dashboardHref = isAdmin ? "/dashboard/admin" : "/dashboard/buyer";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    setSearchOpen(false);
    setOpen(false);
    setAccountOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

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

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setAccountOpen(false);
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const iconBtn = (active) =>
    `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition sm:h-10 sm:w-10 ${
      active
        ? "bg-[#F0E6E4] text-[#5C0A0A]"
        : "text-[#6B5E58] hover:bg-[#F0E6E4] hover:text-[#5C0A0A]"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8DFD8]/90 bg-[#F7F3EE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-2.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="relative block h-7 w-[104px] shrink-0 sm:h-8 sm:w-[132px] md:h-9 md:w-[150px]"
          aria-label="Maikada Home"
        >
          <Image
            src="/logo.svg"
            alt="Maikada"
            fill
            priority
            className="object-contain object-left"
            sizes="(max-width: 640px) 104px, (max-width: 768px) 132px, 150px"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="relative whitespace-nowrap px-2.5 py-2 text-sm font-medium text-[#6B5E58] transition hover:text-[#5C0A0A] xl:px-3"
              >
                <span className={active ? "text-[#5C0A0A]" : ""}>
                  {link.name}
                </span>
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#5C0A0A] to-[#C9B896]"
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
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {/* EN / BN - Hidden on small mobile screens to keep top bar clean */}
          <div className="mr-1 hidden items-center rounded-lg border border-[#E8DFD8] bg-white/80 p-0.5 text-[11px] font-semibold sm:flex">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-2 py-1 transition ${
                lang === "en"
                  ? "bg-[#5C0A0A] text-[#FAF7F2]"
                  : "text-[#6B5E58] hover:text-[#5C0A0A]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("bn")}
              className={`rounded-md px-2 py-1 transition ${
                lang === "bn"
                  ? "bg-[#5C0A0A] text-[#FAF7F2]"
                  : "text-[#6B5E58] hover:text-[#5C0A0A]"
              }`}
            >
              বাং
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className={iconBtn(searchOpen)}
            aria-label="Search"
          >
            {searchOpen ? (
              <FiX className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            ) : (
              <FiSearch className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            )}
          </button>

          <Link
            href="/wishlist"
            className={`relative ${iconBtn(wishActive)}`}
            aria-label="Wishlist"
          >
            <FiHeart
              className={`h-[18px] w-[18px] sm:h-5 sm:w-5 ${
                wishActive ? "fill-current" : ""
              }`}
            />
            {mounted && totalWish > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5C0A0A] px-1 text-[9px] font-bold text-white sm:text-[10px]">
                {totalWish}
              </span>
            ) : null}
          </Link>

          <Link
            href="/cart"
            className={`relative ${iconBtn(cartActive)}`}
            aria-label="Cart"
          >
            <FiShoppingBag className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            {mounted && totalItems > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5C0A0A] px-1 text-[9px] font-bold text-white sm:text-[10px]">
                {totalItems}
              </span>
            ) : null}
          </Link>

          {/* Account */}
          <div className="relative hidden sm:block" ref={accountRef}>
            {!mounted || isPending ? (
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#C9B896]">
                <FiUser className="h-5 w-5" />
              </span>
            ) : isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className={iconBtn(accountOpen)}
                  aria-label="Account"
                >
                  <FiUser className="h-5 w-5" />
                </button>
                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-[#E8DFD8] bg-white py-1 shadow-lg shadow-[#5C0A0A]/10"
                    >
                      <p className="truncate border-b border-[#E8DFD8] px-3 py-2 text-xs text-[#6B5E58]">
                        {user?.email || user?.name}
                      </p>

                      <Link
                        href={dashboardHref}
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-3 py-2.5 text-sm text-[#1C1412] hover:bg-[#F0E6E4]"
                      >
                        <FiLayout className="h-4 w-4 text-[#5C0A0A]" />
                        {t.dashboard}
                      </Link>

                      {!isAdmin && (
                        <>
                          <Link
                            href="/dashboard/buyer/orders"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2 px-3 py-2.5 text-sm text-[#1C1412] hover:bg-[#F0E6E4]"
                          >
                            <FiPackage className="h-4 w-4 text-[#5C0A0A]" />
                            {t.myOrders}
                          </Link>
                          <Link
                            href="/track-order"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2 px-3 py-2.5 text-sm text-[#1C1412] hover:bg-[#F0E6E4]"
                          >
                            <FiPackage className="h-4 w-4 text-[#C9B896]" />
                            {t.trackOrder}
                          </Link>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <FiLogOut className="h-4 w-4" />
                        {t.signOut}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                href="/signin"
                className={iconBtn(false)}
                aria-label="Sign in"
              >
                <FiUser className="h-5 w-5" />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`${iconBtn(open)} lg:hidden`}
            aria-label="Menu"
          >
            {open ? (
              <FiX className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            ) : (
              <FiMenu className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Search */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#E8DFD8] bg-white"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:px-6 lg:px-8"
            >
              <FiSearch className="h-5 w-5 shrink-0 text-[#C9B896]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPh}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#1C1412] outline-none placeholder:text-[#6B5E58]/70"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] sm:px-4"
              >
                {t.search}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[#E8DFD8] bg-[#F7F3EE] lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              {/* Language toggle for mobile inside menu */}
              <div className="mb-2 flex w-fit items-center rounded-lg border border-[#E8DFD8] bg-white p-1 text-xs font-semibold sm:hidden">
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`rounded-md px-3 py-1.5 transition ${
                    lang === "en"
                      ? "bg-[#5C0A0A] text-[#FAF7F2]"
                      : "text-[#6B5E58]"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang("bn")}
                  className={`rounded-md px-3 py-1.5 transition ${
                    lang === "bn"
                      ? "bg-[#5C0A0A] text-[#FAF7F2]"
                      : "text-[#6B5E58]"
                  }`}
                >
                  বাংলা
                </button>
              </div>

              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-[#F0E6E4] text-[#5C0A0A]"
                        : "text-[#6B5E58] hover:bg-[#F0E6E4]/70"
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
                  cartActive ? "bg-[#F0E6E4] text-[#5C0A0A]" : "text-[#6B5E58]"
                }`}
              >
                {t.cart}
                {mounted && totalItems > 0 ? ` (${totalItems})` : ""}
              </Link>

              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  wishActive ? "bg-[#F0E6E4] text-[#5C0A0A]" : "text-[#6B5E58]"
                }`}
              >
                {t.wishlist}
                {mounted && totalWish > 0 ? ` (${totalWish})` : ""}
              </Link>

              <Link
                href="/track-order"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#6B5E58]"
              >
                {t.trackOrder}
              </Link>

              {mounted && !isPending && isLoggedIn && (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-[#5C0A0A]"
                  >
                    {t.dashboard}
                  </Link>
                  {!isAdmin && (
                    <Link
                      href="/dashboard/buyer/orders"
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-4 py-3 text-sm font-medium text-[#5C0A0A]"
                    >
                      {t.myOrders}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      handleSignOut();
                    }}
                    className="rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600"
                  >
                    {t.signOut}
                  </button>
                </>
              )}

              {mounted && !isPending && !isLoggedIn && (
                <Link
                  href="/signin"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-[#5C0A0A]"
                >
                  {t.signIn}
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;