"use client";

import { motion, AnimatePresence } from "motion/react";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}) {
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
            onClick={loading ? undefined : onCancel}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative z-10 w-full max-w-sm rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-xl"
          >
            <h3 className="text-lg font-bold text-[#1C1412]">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E58]">
              {message}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="flex-1 rounded-xl border border-[#E8DFD8] py-2.5 text-sm font-semibold text-[#6B5E58] disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-2.5 text-sm font-semibold text-[#FAF7F2] disabled:opacity-60"
              >
                {loading ? "..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}