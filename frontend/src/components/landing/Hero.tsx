"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Zap, TrendingUp, ArrowRight, ShieldCheck, Cpu, Sprout } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function Hero() {
  const { t } = useLanguage();

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#12411c] via-[#0d2f14] to-[#071c0c] text-white">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-green-400/10 blur-3xl" />

      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 md:pb-28 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Column: Headline and Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-6"
          >
            {/* IoT Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-300 backdrop-blur-md">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>IoT-Powered Agriculture</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              Smart Farming for <br />
              <span className="bg-gradient-to-r from-emerald-200 via-green-100 to-white bg-clip-text text-transparent">
                Sustainable Growth
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
              Monitor crops, track weather, optimize yields with real-time IoT sensors. Data-driven insights for modern agriculture.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/detect"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#ea580c] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/40 transition-all hover:from-[#ea580c] hover:to-[#c2410c] hover:shadow-orange-900/60 active:scale-[0.98]"
              >
                <span>Scan Rice Leaf</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-[0.98]"
              >
                <span>Explore Solutions</span>
              </Link>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-8 sm:gap-8">
              <div>
                <p className="font-display text-2xl font-bold text-white sm:text-3xl">50K+</p>
                <p className="mt-0.5 text-xs text-emerald-200/70 sm:text-sm">Active Farms</p>
              </div>
              <div className="border-l border-white/15 pl-4 sm:pl-8">
                <p className="font-display text-2xl font-bold text-white sm:text-3xl">98%</p>
                <p className="mt-0.5 text-xs text-emerald-200/70 sm:text-sm">Satisfaction Rate</p>
              </div>
              <div className="border-l border-white/15 pl-4 sm:pl-8">
                <p className="font-display text-2xl font-bold text-white sm:text-3xl">30%</p>
                <p className="mt-0.5 text-xs text-emerald-200/70 sm:text-sm">Yield Increase</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Visual Card with Floating Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            {/* Glowing card border */}
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-white/10 to-white/5 p-2 shadow-2xl backdrop-blur-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                {/* High quality lush rice crop imagery */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?auto=format&fit=crop&w=1200&q=80"
                  alt="Lush green smart rice crops"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>

              {/* Floating Stat Pill (exact to Image 2) */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="absolute -bottom-3 left-6 flex items-center gap-3.5 rounded-2xl border border-emerald-900/10 bg-white/95 px-5 py-3.5 shadow-2xl backdrop-blur-md sm:bottom-4 sm:left-8"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-gray-900 leading-none">+32%</p>
                  <p className="mt-1 text-xs font-medium text-gray-600">Yield This Season</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
