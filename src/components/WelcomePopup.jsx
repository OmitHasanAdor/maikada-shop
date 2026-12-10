"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { FiX } from "react-icons/fi";

const STORAGE_KEY = "maikada_welcome_day";

/** local YYYY-MM-DD */
function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (seen === todayKey()) return; // already shown today
      setOpen(true);
    } catch {
      setOpen(true); // private mode → still show once this session
    }
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, todayKey());
    } catch {
      /* ignore */
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close"
            onClick={close}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-2 top-2 z-20 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm"
              aria-label="Close"
            >
              <FiX className="h-5 w-5" />
            </button>

            {/* তোমার ইমেজ পাথ */}
            <div className="relative aspect-[4/5] w-full bg-[#F7F3EE]">
              <Image
                src="/welcome-popup.png"
                alt="Maikada"
                fill
                className="object-cover"
                sizes="400px"
                priority
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}