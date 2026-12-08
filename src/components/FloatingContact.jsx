"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { FiX, FiMessageCircle, FiPhone } from "react-icons/fi";
import { FaWhatsapp, FaFacebookMessenger } from "react-icons/fa";

const items = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: "https://wa.me/message/SEOQM2FP4BPQF1",
    external: true,
    icon: FaWhatsapp,
    className: "bg-[#5C0A0A] text-[#FAF7F2] hover:bg-[#7A1212]",
  },
  {
    id: "messenger",
    label: "Messenger",
    href: "https://m.me/maikada",
    external: true,
    icon: FaFacebookMessenger,
    className: "bg-[#5C0A0A] text-[#FAF7F2] hover:bg-[#7A1212]",
  },
  {
    id: "contact",
    label: "Contact Us",
    href: "/contact",
    external: false,
    icon: FiPhone,
    className: "bg-[#5C0A0A] text-[#FAF7F2] hover:bg-[#7A1212]",
  },
];

export default function FloatingContact() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-4 z-[90] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open &&
          items.map((item, i) => {
            const Icon = item.icon;
            const content = (
              <motion.span
                initial={{ opacity: 0, y: 12, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ delay: i * 0.05, duration: 0.2 }}
                className="group flex items-center gap-2"
              >
                {/* tooltip label */}
                <span className="pointer-events-none hidden rounded-lg bg-[#1C1412] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:inline">
                  {item.label}
                </span>
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full shadow-lg shadow-[#5C0A0A]/25 transition ${item.className}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </motion.span>
            );

            if (item.external) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                >
                  {content}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                aria-label={item.label}
                onClick={() => setOpen(false)}
              >
                {content}
              </Link>
            );
          })}
      </AnimatePresence>

      {/* Main toggle */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close contact menu" : "Open contact menu"}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#5C0A0A] to-[#7A1212] text-[#FAF7F2] shadow-xl shadow-[#5C0A0A]/35 sm:h-14 sm:w-14"
      >
        {open ? (
          <FiX className="h-6 w-6" />
        ) : (
          <FiMessageCircle className="h-6 w-6" />
        )}
      </motion.button>
    </div>
  );
}