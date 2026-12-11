"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { FiX } from "react-icons/fi";

const STORAGE_KEY = "maikada_welcome_day";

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
      if (localStorage.getItem(STORAGE_KEY) === todayKey()) return;
      setOpen(true);
    } catch {
      setOpen(true);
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
            className="relative z-10 w-full max-w-[340px] overflow-hidden rounded-2xl bg-transparent shadow-2xl sm:max-w-[380px]"
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-2 top-2 z-20 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm"
              aria-label="Close"
            >
              <FiX className="h-5 w-5" />
            </button>

            {/* No crop — full poster */}
            <Image
              src="/winter-sale-popup.png"
              alt="Maikada Winter Sale"
              width={760}
              height={960}
              className="h-auto w-full rounded-2xl"
              sizes="380px"
              priority
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}