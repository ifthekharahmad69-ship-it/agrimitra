"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  Loader2,
  X,
  Zap,
  RotateCw,
  Image as ImageIcon,
  ChevronRight,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Props {
  file: File | null;
  onFile: (file: File | null) => void;
  onSubmit: () => void;
  uploading: boolean;
  progress: number;
  analysing: boolean;
  children?: React.ReactNode;
}

export function LeafUploader({ file, onFile, onSubmit, uploading, progress, analysing, children }: Props) {
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      // Fallback to native mobile camera input if webcam permissions are denied or desktop has no camera
      cameraInputRef.current?.click();
    }
  }

  function stopCamera() {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }

  function capturePhoto() {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `leaf-capture-${Date.now()}.jpg`, { type: "image/jpeg" });
        stopCamera();
        accept(capturedFile);
      },
      "image/jpeg",
      0.92,
    );
  }

  function accept(f: File | undefined) {
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError("Please choose a JPEG, PNG or WebP photo.");
    if (f.size > MAX_BYTES) return setError("This photo is larger than 10 MB. Choose a smaller one.");
    setError(null);
    onFile(f);
  }

  const busy = uploading || analysing;

  return (
    <div className="space-y-4">
      <input
        ref={pickRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => accept(e.target.files?.[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => accept(e.target.files?.[0])}
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Main View: Camera Viewfinder or Upload Area */}
      {!preview && !cameraActive && (
        <div className="relative mx-auto max-w-md overflow-hidden rounded-[2.5rem] border border-emerald-900/10 bg-white shadow-xl">
          {/* Top LeafDoctor Onboarding Visual (Image 1 Screen 1) */}
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-emerald-50 via-emerald-100/40 to-white p-6 flex flex-col items-center justify-center text-center">
            {/* Organic curve accent */}
            <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-emerald-300/20 blur-2xl" />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?auto=format&fit=crop&w=600&q=80"
              alt="Leaf scanner preview"
              className="h-32 w-32 rounded-full object-cover shadow-lg border-4 border-white"
            />
            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Real-Time Rice Leaf Diagnostics</span>
            </div>
          </div>

          <div className="p-6 text-center space-y-4">
            <h3 className="font-display text-xl font-bold text-gray-900">
              Deteksi Tanaman, Lindungi Hasil Panen!
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed max-w-xs mx-auto">
              Scan rice leaf diseases in seconds using high-precision EfficientNet AI. Point your camera or pick a photo.
            </p>

            {/* Big Action Button (Image 1 CTA: Mulai Deteksi Sekarang) */}
            <button
              type="button"
              onClick={startCamera}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition-all hover:from-emerald-700 hover:to-green-700 active:scale-[0.98]"
            >
              <Camera className="h-5 w-5" />
              <span>Mulai Deteksi Sekarang</span>
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Secondary Option: Choose from Gallery */}
            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => pickRef.current?.click()}
                className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Choose photo from gallery</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Camera Viewfinder (Image 1 Screen 2) */}
      {cameraActive && !preview && (
        <div className="relative mx-auto max-w-md overflow-hidden rounded-[2.5rem] bg-black shadow-2xl">
          {/* Top Viewfinder Controls */}
          <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between text-white">
            <button
              type="button"
              onClick={stopCamera}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setFlashActive(!flashActive)}
              className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                flashActive ? "bg-amber-400 text-black" : "bg-black/40 text-white"
              }`}
            >
              <Zap className="h-5 w-5" />
            </button>
          </div>

          {/* Video Stream Container */}
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-black flex items-center justify-center">
            <video ref={videoRef} playsInline autoPlay muted className="h-full w-full object-cover" />

            {/* Viewfinder Target Box with Rounded Glowing Corners (Image 1 Screen 2) */}
            <div className="absolute inset-x-8 inset-y-16 pointer-events-none flex flex-col justify-between">
              {/* Top Corners */}
              <div className="flex justify-between">
                <div className="h-10 w-10 border-t-4 border-l-4 border-white/90 rounded-tl-2xl shadow-sm" />
                <div className="h-10 w-10 border-t-4 border-r-4 border-white/90 rounded-tr-2xl shadow-sm" />
              </div>

              {/* Scanning Laser Line */}
              <div className="relative w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-pulse" />

              {/* Bottom Corners */}
              <div className="flex justify-between">
                <div className="h-10 w-10 border-b-4 border-l-4 border-white/90 rounded-bl-2xl shadow-sm" />
                <div className="h-10 w-10 border-b-4 border-r-4 border-white/90 rounded-br-2xl shadow-sm" />
              </div>
            </div>

            {/* Target Guidance Prompt (Image 1 Text) */}
            <div className="absolute bottom-28 inset-x-0 text-center pointer-events-none">
              <span className="rounded-full bg-black/50 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md">
                Pastikan objek berada di dalam kotak
              </span>
            </div>

            {/* Floating Live AI Detection Preview Pill (Image 1 Screen 2 bottom card) */}
            <div className="absolute bottom-24 inset-x-6 z-10 flex items-center justify-between rounded-2xl border border-white/20 bg-black/60 p-3 text-white backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl overflow-hidden bg-emerald-900 border border-emerald-400/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?auto=format&fit=crop&w=200&q=80"
                    alt="Rice sample"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11px] text-white/70">Tanaman terdeteksi: Padi</p>
                  <p className="text-xs font-bold text-white">Target Leaf Ready</p>
                </div>
              </div>
              <div className="rounded-full bg-emerald-500/30 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                AI Ready
              </div>
            </div>
          </div>

          {/* Bottom Camera Controls (Image 1 Screen 2) */}
          <div className="relative z-20 flex items-center justify-around bg-black/90 px-6 py-6 border-t border-white/10">
            {/* Gallery Picker (Left) */}
            <button
              type="button"
              onClick={() => pickRef.current?.click()}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
              title="Pick from gallery"
            >
              <ImageIcon className="h-5 w-5" />
            </button>

            {/* Large Green Shutter Button (Center) */}
            <button
              type="button"
              onClick={capturePhoto}
              className="relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-transparent p-1 shadow-2xl active:scale-95 transition-transform"
            >
              <div className="h-full w-full rounded-full bg-gradient-to-br from-emerald-500 to-green-600 shadow-inner" />
            </button>

            {/* Flip Camera / File Input (Right) */}
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
              title="Switch camera"
            >
              <RotateCw className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Captured / Uploaded Leaf Preview */}
      {preview && (
        <div className="relative mx-auto max-w-md overflow-hidden rounded-[2.5rem] border border-gray-200 bg-white shadow-xl">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Selected leaf preview" className="h-full w-full object-contain" />

            {!busy && (
              <button
                type="button"
                onClick={() => onFile(null)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            {analysing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 backdrop-blur-sm text-white">
                <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                <p className="font-display font-semibold text-base">Analysing leaf with ML Model…</p>
                <p className="text-xs text-white/70">Checking 10 rice leaf conditions</p>
              </div>
            )}
          </div>

          <div className="p-6 space-y-4">
            {children}
            {error && <Notice tone="error">{error}</Notice>}
            <button
              type="button"
              disabled={busy}
              onClick={onSubmit}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 hover:from-emerald-700 hover:to-green-700 disabled:opacity-50"
            >
              {busy ? "Checking with ML Model…" : "Lihat Hasil Diagnosis Sekarang"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
