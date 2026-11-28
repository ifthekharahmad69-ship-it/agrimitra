"use client";

import { useState } from "react";
import { X, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  trigger?: React.ReactNode;
}

export function ProjectOverviewModal({ trigger }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} className="cursor-pointer inline-flex">
          {trigger}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
        >
          <Info className="h-3.5 w-3.5" />
          <span>About System</span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            {/* Modal Dialog Card (Exact styling from reference image) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-2xl rounded-2xl bg-[#231f41] p-6 sm:p-8 text-white shadow-2xl border border-white/10 z-10"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight text-white">
                  Multilingual Crop Disease Management Recommendation System
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:text-white transition-colors"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Problem Statement Content */}
              <div className="mt-6 space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#b4aedb]">
                <p>
                  Farmers face difficulties in identifying crop diseases and selecting appropriate disease-management
                  methods due to limited access to reliable agricultural information and expert guidance. Dependence on
                  neighbouring farmers, local pesticide distributors, and sellers often results in inconsistent
                  recommendations and inappropriate pesticide usage.
                </p>
                <p>
                  Language barriers and limited access to region-specific agricultural resources further restrict
                  farmers from understanding disease symptoms, treatment options, preventive measures, and recommended
                  farming practices.
                </p>
                <p>
                  These challenges highlight the need for an intelligent multilingual recommendation system that
                  provides reliable, crop-specific disease-management guidance in farmers&apos; native languages.
                </p>
              </div>

              {/* Bottom Actions */}
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-[#3c3668] px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#4b4480] transition-colors active:scale-95"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
