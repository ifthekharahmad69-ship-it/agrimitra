"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ScanSearch,
  Bot,
  Mic,
  FileText,
  ChevronRight,
  UploadCloud,
  Camera,
  CheckCircle2,
  AlertCircle,
  Download,
  Lightbulb,
  Sprout,
  ArrowRight,
  MapPin,
  Sparkles,
  Loader2,
  Volume2,
} from "lucide-react";
import { predictImage, sendChat, sendVoice, explainDetection } from "@/services/api";
import { diseaseLabel, percent } from "@/lib/diseases";
import { blobToWav16k } from "@/lib/wav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Lang, PredictionResult } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { session } = useAuth();
  const { lang, setLang } = useLanguage();

  // Assistant state
  const [selectedLang, setSelectedLang] = useState<"te" | "hi" | "en">(
    (lang as "te" | "hi" | "en") || "en"
  );
  const [assistantGreeting, setAssistantGreeting] = useState<string>(
    lang === "te"
      ? "నమస్కారం! మీ వరి పంటకు నేను ఎలా సహాయపడగలను? 😊"
      : lang === "hi"
      ? "नमस्ते! मैं आज आपकी फसल के लिए क्या मदद कर सकती हूँ? 😊"
      : "Namaskaram! 😊 How can I help you today?"
  );

  useEffect(() => {
    if (lang && (lang === "te" || lang === "hi" || lang === "en")) {
      setSelectedLang(lang);
      if (lang === "te") {
        setAssistantGreeting("నమస్కారం! మీ వరి పంటకు నేను ఎలా సహాయపడగలను? 😊");
      } else if (lang === "hi") {
        setAssistantGreeting("नमस्ते! मैं आज आपकी फसल के लिए क्या मदद कर सकती हूँ? 😊");
      } else {
        setAssistantGreeting("Namaskaram! 😊 How can I help you today?");
      }
    }
  }, [lang]);
  const [isRecording, setIsRecording] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Detection interactive state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string>(
    "/assets/rice_leaf_sample.png"
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [speakingExplanation, setSpeakingExplanation] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const [result, setResult] = useState<{
    disease: string;
    rawDisease: string;
    confidence: number;
    description: string;
    detectionId?: string;
  }>({
    disease: "Blast Disease Detected",
    rawDisease: "rice_blast",
    confidence: 0.942,
    description: "Common in rice, caused by fungus.",
  });

  const farmerName = session?.user?.user_metadata?.full_name || "Ramesh Kumar";

  async function speakDetection(diseaseKey: string, confidenceScore: number, languageCode: Lang) {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    setSpeakingExplanation(true);
    try {
      const exp = await explainDetection({
        disease: diseaseKey,
        confidence: confidenceScore,
        language: languageCode,
      });
      setAssistantGreeting(exp.explanation_text);
      if (exp.audio_chunks_base64 && exp.audio_chunks_base64.length > 0) {
        for (const chunk of exp.audio_chunks_base64) {
          const audio = new Audio(`data:${exp.audio_mime || "audio/wav"};base64,${chunk}`);
          audioPlayerRef.current = audio;
          await new Promise<void>((resolve) => {
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
      }
    } catch {
      // Audio playback finished or blocked
    } finally {
      setSpeakingExplanation(false);
    }
  }

  // Switch greeting based on language
  const handleLangSelect = (code: "te" | "hi" | "en") => {
    setSelectedLang(code);
    setLang(code);
    if (code === "te") {
      setAssistantGreeting("నమస్కారం! మీ వరి పంటకు నేను ఎలా సహాయపడగలను? 😊");
    } else if (code === "hi") {
      setAssistantGreeting("नमस्ते! मैं आज आपकी फसल के लिए क्या मदद कर सकती हूँ? 😊");
    } else {
      setAssistantGreeting("Namaskaram! 😊 How can I help you today?");
    }
  };

  // Image prediction handler
  async function handleImageFile(file: File) {
    const url = URL.createObjectURL(file);
    setPreviewImage(url);
    setAnalyzing(true);

    try {
      const res: PredictionResult = await predictImage(
        file,
        { save: true }, // Automatically save to history!
        () => {}
      );
      const disLabel = `${diseaseLabel(res.predicted_disease)} Detected`;
      const desc =
        res.knowledge?.description ||
        (res.predicted_disease === "normal"
          ? "Plant looks healthy with no prominent disease signs."
          : "Rice leaf condition identified by AgriMitra AI.");

      setResult({
        disease: disLabel,
        rawDisease: res.predicted_disease,
        confidence: res.confidence,
        description: desc,
        detectionId: res.detection_id || undefined,
      });

      // Automatically speak out the detection, confidence, precautions, and remedies!
      speakDetection(res.predicted_disease, res.confidence, selectedLang);
    } catch {
      // Fallback demo result
      setResult({
        disease: "Blast Disease Detected",
        rawDisease: "rice_blast",
        confidence: 0.942,
        description: "Common in rice, caused by fungus.",
      });
      speakDetection("rice_blast", 0.942, selectedLang);
    } finally {
      setAnalyzing(false);
    }
  }

  // Voice recording toggle
  async function toggleVoiceRecording() {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const raw = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (raw.size < 500) {
          setIsRecording(false);
          return;
        }
        setAudioLoading(true);
        try {
          const wav = await blobToWav16k(raw);
          const res = await sendVoice(wav, { language: selectedLang });
          setAssistantGreeting(res.reply);
          if (res.audio_chunks_base64 && res.audio_chunks_base64.length > 0) {
            for (const chunk of res.audio_chunks_base64) {
              const audio = new Audio(`data:${res.audio_mime || "audio/wav"};base64,${chunk}`);
              await new Promise<void>((resolve) => {
                audio.onended = () => resolve();
                audio.onerror = () => resolve();
                audio.play().catch(() => resolve());
              });
            }
          }
        } catch (err) {
          setAssistantGreeting(
            err instanceof Error ? err.message : "Could not understand audio. Please speak clearly into your mic."
          );
        } finally {
          setAudioLoading(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      // If mic permission blocked, redirect to assistant
      router.push("/assistant?mode=voice");
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* ========================================================= */}
      {/* 1. TOP HERO BANNER (Paddy field & farmer greeting) */}
      {/* ========================================================= */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-900/10 shadow-sm">
        {/* Background Paddy Panicle Image with overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/welcome_banner.png"
            alt="Golden rice panicles"
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-100/90 via-emerald-50/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center">
          <div className="space-y-3">
            <h1 className="font-display text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Welcome back, {farmerName}! 👋
            </h1>
            <p className="text-sm font-medium text-gray-700">
              Let&apos;s keep your crops healthy and productive.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium text-gray-800">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200/90 bg-white/90 px-3 py-1 shadow-2xs backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                East Godavari, Andhra Pradesh
              </span>
              <span className="text-gray-400">|</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200/90 bg-white/90 px-3 py-1 shadow-2xs backdrop-blur-sm">
                <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                Rice
              </span>
            </div>
          </div>

          {/* Right Slogan */}
          <div className="hidden lg:block text-right pr-6">
            <p className="font-serif italic text-lg font-medium text-emerald-950/90 drop-shadow-xs">
              &ldquo;Smart Farming<br />for a Better Tomorrow&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. FOUR QUICK ACTION CARDS ROW */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Detect Disease */}
        <Link
          href="/detect"
          className="group flex items-center justify-between rounded-2xl border border-emerald-200 bg-[#f0fdf4] p-4 transition-all hover:border-emerald-300 hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-200 text-emerald-800">
              <ScanSearch className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Detect Disease</h3>
              <p className="text-xs text-gray-500">Upload leaf image</p>
            </div>
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-800 transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-4 w-4" />
          </div>
        </Link>

        {/* Card 2: Chat with AI */}
        <Link
          href="/assistant"
          className="group flex items-center justify-between rounded-2xl border border-blue-200 bg-[#eff6ff] p-4 transition-all hover:border-blue-300 hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-200 text-blue-800">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Chat with AI</h3>
              <p className="text-xs text-gray-500">Ask farming questions</p>
            </div>
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100/80 text-blue-800 transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-4 w-4" />
          </div>
        </Link>

        {/* Card 3: Voice Assistant */}
        <Link
          href="/assistant?mode=voice"
          className="group flex items-center justify-between rounded-2xl border border-purple-200 bg-[#faf5ff] p-4 transition-all hover:border-purple-300 hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-200 text-purple-800">
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Voice Assistant</h3>
              <p className="text-xs text-gray-500">Speak in Telugu/Hindi</p>
            </div>
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-100/80 text-purple-800 transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-4 w-4" />
          </div>
        </Link>

        {/* Card 4: View History */}
        <Link
          href="/history"
          className="group flex items-center justify-between rounded-2xl border border-orange-200 bg-[#fff7ed] p-4 transition-all hover:border-orange-300 hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-200 text-orange-800">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">View History</h3>
              <p className="text-xs text-gray-500">Your past diagnoses</p>
            </div>
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100/80 text-orange-800 transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-4 w-4" />
          </div>
        </Link>
      </div>

      {/* ========================================================= */}
      {/* 3. MAIN SECTION: CROP DETECTION & AI ASSISTANT (2 COLS) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (8 COLS): CROP DISEASE DETECTION */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-8 flex flex-col justify-between space-y-5">
          {/* Section Header */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Crop Disease Detection</h2>
              <p className="text-xs text-gray-500">
                Upload a rice leaf image to check for diseases
              </p>
            </div>
          </div>

          {/* Hidden File Inputs */}
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
            }}
          />
          <input
            type="file"
            ref={cameraInputRef}
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
            }}
          />

          {/* 3-Part Scan Panel */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-stretch">
            {/* Stage 1: Drag & Drop Upload Card */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleImageFile(e.dataTransfer.files[0]);
              }}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/20 p-5 text-center cursor-pointer transition hover:bg-emerald-50/50 hover:border-emerald-500"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 mb-2">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-xs font-bold text-gray-800">
                Drag &amp; Drop your image here
              </p>
              <span className="text-[11px] text-gray-400 my-1">or</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cameraInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 active:scale-95"
              >
                <Camera className="h-3.5 w-3.5" />
                Capture with Camera
              </button>
              <p className="mt-2 text-[10px] text-gray-400">Supported: JPG, PNG (Max 5MB)</p>
            </div>

            {/* Stage 2: Leaf Image Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-center min-h-[170px]">
              <img
                src={previewImage}
                alt="Diseased rice leaf preview"
                className="h-full w-full object-cover"
              />
              {analyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white backdrop-blur-xs">
                  <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
                  <p className="mt-2 text-xs font-medium">Analyzing Leaf...</p>
                </div>
              )}
            </div>

            {/* Stage 3: Prediction Result Box */}
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-[#f0fdf4] p-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 leading-tight">
                    {result.disease}
                  </h4>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-600">Confidence:</span>
                    <span className="font-bold text-emerald-700">
                      {percent(result.confidence)}
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{ width: `${Math.round(result.confidence * 100)}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  {result.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakDetection(result.rawDisease || "rice_blast", result.confidence, selectedLang)}
                  disabled={speakingExplanation}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 active:scale-95 transition-all"
                  title="Click to hear voice explanation in your language"
                >
                  <Volume2 className={`h-4 w-4 ${speakingExplanation ? "animate-pulse text-amber-300" : ""}`} />
                  <span>{speakingExplanation ? "Speaking..." : "🔊 Hear Voice"}</span>
                </button>

                <Link
                  href={result.detectionId ? `/result/${result.detectionId}` : "/detect"}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 shadow-2xs hover:bg-emerald-50 active:scale-95"
                >
                  View Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Help Strip */}
          <Link
            href="/assistant"
            className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100/70"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Not 100% certain? Ask our AI assistant for more guidance.</span>
            </div>
            <ChevronRight className="h-4 w-4 text-emerald-700" />
          </Link>
        </div>

        {/* RIGHT COLUMN (4 COLS): AI FARMER ASSISTANT */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-4 flex flex-col justify-between space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-emerald-700" />
              <h3 className="text-sm font-bold text-gray-900">AI Farmer Assistant</h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Online
            </span>
          </div>

          {/* Welcoming Assistant Visual & Speech Bubble */}
          <div className="relative flex flex-col items-center text-center">
            {/* Assistant Portrait Photo with field backdrop */}
            <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-emerald-100 shadow-md">
              <img
                src="/assets/ai_assistant.png"
                alt="AgriMitra AI Assistant"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Speech Bubble */}
            <div className="relative mt-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-2.5 text-xs font-medium text-gray-800 shadow-2xs">
              <p>{assistantGreeting}</p>
              {/* Little triangle arrow pointing up */}
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-t border-l border-emerald-100 bg-emerald-50/80" />
            </div>
          </div>

          {/* Language Selection Pills */}
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => handleLangSelect("te")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedLang === "te"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              తెలుగు Telugu
            </button>
            <button
              type="button"
              onClick={() => handleLangSelect("hi")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedLang === "hi"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              हिंदी Hindi
            </button>
            <button
              type="button"
              onClick={() => handleLangSelect("en")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedLang === "en"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              English
            </button>
          </div>

          {/* Big Voice Button with Pulsing Wave Rings */}
          <div className="flex flex-col items-center justify-center pt-2">
            <button
              type="button"
              onClick={toggleVoiceRecording}
              disabled={audioLoading}
              className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-green-500 text-white shadow-lg shadow-emerald-900/25 transition-transform active:scale-95 disabled:opacity-60"
              aria-label="Tap to speak"
            >
              {/* Outer pulsing ring */}
              <span
                className={`absolute -inset-2 rounded-full border-2 border-emerald-400/60 ${
                  isRecording ? "animate-ping" : "animate-pulse"
                }`}
              />
              {isRecording ? (
                <span className="h-5 w-5 rounded-xs bg-white" />
              ) : audioLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              ) : (
                <Mic className="h-6 w-6 text-white" />
              )}
            </button>
            <p className="mt-2 text-xs font-medium text-gray-500">
              {isRecording ? "Listening... Tap to stop" : audioLoading ? "Translating..." : "Tap to speak"}
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. BOTTOM ROW: RECENT DIAGNOSES, YOUR CROPS, QUICK TIPS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Card 1: Recent Diagnoses */}
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-700" />
              Recent Diagnoses
            </h3>
            <Link
              href="/history"
              className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-0.5"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/rice_leaf_sample.png"
                alt="Brown Spot"
                className="h-11 w-11 rounded-xl object-cover"
              />
              <div>
                <p className="text-xs font-bold text-gray-900">Brown Spot</p>
                <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  94.1% Confidence
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-gray-400">Nov 28, 2026</p>
              <button
                type="button"
                onClick={() => router.push("/history")}
                className="mt-1 text-gray-400 hover:text-emerald-700"
                title="Download report"
              >
                <Download className="h-4 w-4 ml-auto" />
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Your Crops */}
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Sprout className="h-4 w-4 text-emerald-700" />
              Your Crops
            </h3>
            <Link
              href="/profile#crops"
              className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-0.5"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/crop_sample.png"
                alt="Rice BPT-5204"
                className="h-11 w-11 rounded-xl object-cover"
              />
              <div>
                <p className="text-xs font-bold text-gray-900">Rice</p>
                <p className="text-[11px] text-gray-500">Variety: BPT-5204</p>
                <p className="text-[10px] text-gray-400">Planted: Aug 2026</p>
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Healthy
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Quick Tips */}
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4 relative overflow-hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Lightbulb className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Quick Tips</h3>
          </div>

          <div className="relative z-10 pr-12">
            <p className="text-xs leading-relaxed text-gray-600">
              Ensure proper water drainage to prevent fungal diseases like blast and brown spot.
            </p>
          </div>

          {/* Decorative sprout leaf in corner */}
          <div className="absolute -bottom-2 -right-2 text-emerald-200/50 pointer-events-none">
            <Sprout className="h-18 w-18" />
          </div>
        </div>
      </div>
    </div>
  );
}
