"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sun,
  CloudSun,
  Wind,
  Droplets,
  Sprout,
  Activity,
  Layers,
  Thermometer,
  Send,
  Plus,
  Minus,
  Maximize2,
  ScanSearch,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  Bot,
} from "lucide-react";
import { diseaseLabel, percent } from "@/lib/diseases";
import { sendChat } from "@/services/api";

export default function DashboardPage() {
  // Interactive state for dashboard widgets
  const [autoWatering, setAutoWatering] = useState(true);
  const [phAuto, setPhAuto] = useState(true);
  const [sensorLogOpen, setSensorLogOpen] = useState(true);
  const [mapZoom, setMapZoom] = useState(1);
  const [selectedArea, setSelectedArea] = useState("Area 1: Rice Field");

  // AI Assistant interactive state
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string; list?: string[] }>>([
    {
      role: "user",
      text: "Give me recommendation for Area 1 (Rice Field)",
    },
    {
      role: "assistant",
      text: "Sure, here are my recommendations for your Area 1 (Rice Field):",
      list: [
        "Monitor soil moisture over next 48 hours",
        "Maintain current fertilization level",
        "Prepare for mid-season pest inspection",
        "Keep the water auto-watering on",
        "Please check again after 2 days",
      ],
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  async function handleSend() {
    if (!inputMessage.trim() || isTyping) return;
    const userText = inputMessage.trim();
    setInputMessage("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setIsTyping(true);

    try {
      const res = await sendChat({ message: userText, language: "en" });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Based on Area 1 crop telemetry: Moisture is 68% and temp is 24°C. Conditions are optimal for rice tillering stage. Keep monitoring leaf tips for blight or hispa signs.`,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Mobile Greeting (Inspired by Image 1) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Field Sensors Connected
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-gray-900 sm:text-3xl">
            Halo, Maria!
          </h1>
          <p className="text-sm text-gray-600">
            Welcome back to AgriMitra · Smart Monitoring & Crop Health
          </p>
        </div>

        {/* Quick Detect Button (Image 1 banner) */}
        <Link
          href="/detect"
          className="group inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-3 text-white shadow-md shadow-emerald-900/15 transition-all hover:from-emerald-700 hover:to-green-700 active:scale-[0.98]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
            <ScanSearch className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-100">AI Leaf Diagnostics</p>
            <p className="font-semibold leading-none">Detect Crop Disease</p>
          </div>
          <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Main Dashboard Grid - Exact Layout to Image 3 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN (7 Cols): Weather, Key Metrics, Watering & pH */}
        <div className="space-y-5 lg:col-span-7">
          {/* Weather & Date Card */}
          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="grid items-center gap-4 sm:grid-cols-[1.2fr_1fr]">
              <div className="flex items-center gap-4">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 via-sky-100 to-blue-50 text-amber-500 shadow-inner">
                  <CloudSun className="h-10 w-10 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-gray-900">Partly Cloudy</h3>
                  <p className="text-2xl font-serif font-medium tracking-tight text-gray-800">
                    16 <span className="text-sm font-sans font-normal text-gray-500">March 2026</span>
                  </p>
                </div>
              </div>

              {/* Weather Chips */}
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 border border-gray-100">
                  <Thermometer className="h-4 w-4 text-orange-500" />
                  <span>Temperature</span>
                  <span className="font-bold text-gray-900">24 °C</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 border border-gray-100">
                  <Wind className="h-4 w-4 text-sky-500" />
                  <span>Wind</span>
                  <span className="font-bold text-gray-900">3 m/s</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 border border-gray-100">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  <span>Humidity</span>
                  <span className="font-bold text-gray-900">80 %</span>
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Pair 1: Plant Health & Active Crop Zones */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Plant Health */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50">
                  <Sprout className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-gray-600">Plant Health</span>
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-4xl font-normal text-gray-900">95%</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Excellent
                </span>
              </div>
            </div>

            {/* Active Crop Zones */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50">
                  <Layers className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-gray-600">Active Crop Zones</span>
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-4xl font-normal text-gray-900">9</span>
                <span className="text-sm text-gray-500">Zones</span>
                <span className="text-xs font-semibold text-emerald-600">+2 from yesterday</span>
              </div>
            </div>
          </div>

          {/* Soil Nutrient Status Card with Wedge Gradient */}
          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-800">Soil Nutrient Status</h4>
                <p className="text-xs text-gray-500">Balanced nutrient composition</p>
              </div>
              <span className="text-sm font-semibold text-emerald-600">Optimal</span>
            </div>

            {/* Stylized wedge bar matching Image 3 */}
            <div className="mt-3 relative h-5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full bg-gradient-to-r from-emerald-100 via-emerald-400 to-emerald-700 transition-all duration-700"
                style={{ width: "78%", clipPath: "polygon(0 80%, 100% 0, 100% 100%, 0% 100%)" }}
              />
            </div>
          </div>

          {/* Auto Watering & pH Balancer */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Auto Watering */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Droplets className="h-4 w-4" />
                </div>
                <button
                  onClick={() => setAutoWatering(!autoWatering)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoWatering ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoWatering ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
              <h4 className="mt-3 text-base font-semibold text-gray-900">Auto Watering</h4>
              <p className="text-xs text-gray-500">Watering every 3 hours</p>
              <div className="mt-2 text-xs font-semibold text-blue-600">
                {autoWatering ? "Status: Active (Next in 42 min)" : "Status: Paused"}
              </div>
            </div>

            {/* pH Balancer */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Activity className="h-4 w-4" />
                </div>
                <button
                  onClick={() => setPhAuto(!phAuto)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    phAuto ? "bg-purple-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      phAuto ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">pH Balancer</h4>
                  <p className="text-xs text-gray-500">Status: Stable</p>
                </div>
                <span className="font-serif text-3xl font-normal text-gray-900">6.4</span>
              </div>
            </div>
          </div>

          {/* Fertilizer Application Level Spectrum */}
          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-800">Fertilizer Application Level</h4>
                <p className="text-xs text-gray-500">Current dosage intensity</p>
              </div>
              <span className="text-sm font-semibold text-gray-800">Moderate - High</span>
            </div>

            {/* Color spectrum density bars */}
            <div className="mt-4 flex h-6 w-full items-center gap-[2px]">
              {Array.from({ length: 50 }).map((_, i) => {
                const ratio = i / 50;
                let bg = "bg-emerald-500";
                if (ratio < 0.25) bg = "bg-rose-500";
                else if (ratio < 0.5) bg = "bg-amber-500";
                else if (ratio < 0.75) bg = "bg-lime-500";

                const isIndicator = i === 38;
                return (
                  <div
                    key={i}
                    className={`h-full flex-1 rounded-[1px] transition-all ${bg} ${
                      isIndicator ? "relative ring-2 ring-emerald-950 scale-y-125 z-10" : "opacity-85"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): Satellite Map, Growth Analytics, AI Assistant */}
        <div className="space-y-5 lg:col-span-5">
          {/* Interactive Satellite Field Map (Image 3 Top Right) */}
          <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-gray-900 shadow-lg">
            <div
              className="relative aspect-[16/12] w-full overflow-hidden transition-transform duration-500"
              style={{ transform: `scale(${mapZoom})` }}
            >
              {/* High-res aerial rice paddy fields */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
                alt="Satellite paddy fields"
                className="h-full w-full object-cover opacity-90"
              />

              {/* Delineated zone overlay */}
              <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 400 300">
                <polygon
                  points="210,60 340,30 380,180 250,220"
                  fill="rgba(16, 185, 129, 0.25)"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <circle cx="300" cy="110" r="6" fill="#ffffff" stroke="#10b981" strokeWidth="3" />
              </svg>
            </div>

            {/* Map Controls */}
            <div className="absolute right-3 top-3 flex flex-col gap-1 z-10">
              <button
                onClick={() => setMapZoom((z) => Math.min(z + 0.15, 1.45))}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/60 text-white backdrop-blur-md hover:bg-black/80"
                title="Zoom in"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                onClick={() => setMapZoom((z) => Math.max(z - 0.15, 0.9))}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/60 text-white backdrop-blur-md hover:bg-black/80"
                title="Zoom out"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>

            {/* Floating Glass Zone Card */}
            <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-white/20 bg-emerald-950/80 p-4 text-white shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display text-base font-bold text-white">{selectedArea}</h4>
                  <div className="mt-1 flex gap-4 text-[11px] text-emerald-200/80">
                    <span>Planting: 24 Aug 25</span>
                    <span>Harvest: 12 Dec 25</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-emerald-300">Crop Health</span>
                  <p className="font-serif text-lg font-bold text-emerald-400">87%</p>
                </div>
              </div>

              {/* Crop health bar */}
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-900/60">
                <div className="h-full w-[87%] bg-gradient-to-r from-emerald-400 to-green-300" />
              </div>

              {/* Sensor Log Accordion */}
              <div className="mt-3 border-t border-white/10 pt-2.5">
                <button
                  onClick={() => setSensorLogOpen(!sensorLogOpen)}
                  className="flex w-full items-center justify-between text-xs font-medium text-emerald-200 hover:text-white"
                >
                  <span>Sensor Log Telemetry</span>
                  {sensorLogOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                {sensorLogOpen && (
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                    <div className="rounded-lg bg-black/30 p-2">
                      <p className="text-emerald-300/70">Temperature</p>
                      <p className="font-bold text-white">24 °C</p>
                    </div>
                    <div className="rounded-lg bg-black/30 p-2">
                      <p className="text-emerald-300/70">Humidity</p>
                      <p className="font-bold text-white">80 %</p>
                    </div>
                    <div className="rounded-lg bg-black/30 p-2">
                      <p className="text-emerald-300/70">Soil Moisture</p>
                      <p className="font-bold text-white">68 %</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Growth Analytics Radial Gauge (Image 3 Bottom Center) */}
          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div>
              <h4 className="font-display text-base font-bold text-gray-900">Growth Analytics</h4>
              <p className="text-xs text-gray-500">Strong nutrient balance</p>
            </div>

            {/* SVG Semi-Circle Radial Gauge */}
            <div className="relative mt-2 flex flex-col items-center">
              <svg className="w-56 h-32" viewBox="0 0 200 110">
                {/* Background arc */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                {/* Value arc 87% */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="url(#growthGradient)"
                  strokeWidth="16"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 * (1 - 0.87)}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="growthGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#86efac" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Gauge Center Text */}
              <div className="absolute bottom-2 text-center">
                <span className="font-serif text-4xl font-normal text-gray-900">87%</span>
                <p className="text-xs font-medium text-gray-500">Growth Level</p>
              </div>
            </div>

            {/* Min / Max / Avg stats */}
            <div className="mt-4 grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 pt-3 text-center text-xs">
              <div>
                <p className="font-bold text-gray-900">92</p>
                <p className="text-gray-500">Max</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">72</p>
                <p className="text-gray-500">Min</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">64</p>
                <p className="text-gray-500">Avg</p>
              </div>
            </div>
          </div>

          {/* AI Assistant Card (Image 3 Bottom Right) */}
          <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
            {/* Gradient Header */}
            <div className="bg-gradient-to-r from-amber-100/90 via-emerald-100/80 to-teal-100/90 px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-emerald-800" />
                <h4 className="font-display text-sm font-bold text-emerald-950">AI Assistant</h4>
              </div>
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded-full">
                Online
              </span>
            </div>

            {/* Chat Messages */}
            <div className="max-h-64 space-y-3 overflow-y-auto p-4 text-xs">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-2.5 ${
                      m.role === "user"
                        ? "bg-emerald-700 text-white rounded-br-none"
                        : "bg-gray-50 text-gray-800 border border-gray-100 rounded-bl-none"
                    }`}
                  >
                    <p className="leading-relaxed">{m.text}</p>
                    {m.list && (
                      <ul className="mt-2 space-y-1 pl-1 text-[11px] leading-relaxed text-gray-700">
                        {m.list.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-center gap-1.5 text-gray-400 text-xs italic">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="border-t border-gray-100 p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2 rounded-2xl bg-gray-50 px-3 py-1.5 border border-gray-200/80 focus-within:border-emerald-500 focus-within:bg-white"
              >
                <Plus className="h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Ask anything..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="w-full bg-transparent text-xs text-gray-800 placeholder-gray-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-600 text-white disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
              <p className="mt-1 text-[10px] text-center text-gray-400">
                AI Assistant can make mistakes. Please double check.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
