"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Loader2, Sparkles } from "lucide-react";
import { explainDetection, type ExplainDetectionResult } from "@/services/api";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Lang } from "@/types";

interface Props {
  disease: string;
  confidence: number;
  autoPlay?: boolean;
}

export function VoiceExplanationPlayer({ disease, confidence, autoPlay = true }: Props) {
  const { lang, setLang } = useLanguage();
  const [activeLang, setActiveLang] = useState<Lang>(lang);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [explanation, setExplanation] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRequested = useRef(false);
  const cachedAudios = useRef<Record<string, ExplainDetectionResult>>({});

  useEffect(() => {
    setActiveLang(lang);
  }, [lang]);

  // Load and optionally play explanation whenever disease or activeLang changes
  useEffect(() => {
    if (!disease) return;
    let cancelled = false;

    async function loadAndPlay(shouldPlay: boolean) {
      stopAudio();
      const cacheKey = `${disease}-${activeLang}`;
      if (cachedAudios.current[cacheKey]) {
        const cached = cachedAudios.current[cacheKey];
        setExplanation(cached.explanation_text);
        if (shouldPlay && cached.audio_chunks_base64?.length > 0) {
          playAudioChunks(cached.audio_chunks_base64, cached.audio_mime);
        }
        return;
      }

      setLoading(true);
      try {
        const res = await explainDetection({
          disease,
          confidence,
          language: activeLang,
        });

        if (cancelled) return;
        cachedAudios.current[cacheKey] = res;
        setExplanation(res.explanation_text);

        if (shouldPlay && res.audio_chunks_base64 && res.audio_chunks_base64.length > 0) {
          playAudioChunks(res.audio_chunks_base64, res.audio_mime);
        }
      } catch {
        // Fallback friendly text
        if (activeLang === "te") {
          setExplanation("తెగులు నిర్ధారణ పూర్తయింది. పూర్తి వివరాలు మరియు నివారణల కోసం క్రింది గమనికలను పరిశీలించండి.");
        } else if (activeLang === "hi") {
          setExplanation("रोग का पता लगाने का कार्य पूरा हो गया है। पूरी जानकारी और रोकथाम के लिए नीचे दिए गए विवरण देखें।");
        } else {
          setExplanation("Disease detection completed. Please review the recommended precautions and remedies below.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAndPlay(autoPlay);

    return () => {
      cancelled = true;
      stopAudio();
    };
  }, [disease, confidence, activeLang]);

  async function playAudioChunks(chunks: string[], mime: string) {
    stopRequested.current = false;
    setPlaying(true);
    try {
      for (const chunk of chunks) {
        if (stopRequested.current) break;
        const audio = new Audio(`data:${mime || "audio/wav"};base64,${chunk}`);
        audioRef.current = audio;
        await new Promise<void>((resolve) => {
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          audio.play().catch(() => resolve());
        });
      }
    } finally {
      setPlaying(false);
    }
  }

  function stopAudio() {
    stopRequested.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlaying(false);
  }

  function handleSpeakerClick() {
    if (playing) {
      stopAudio();
    } else {
      const cacheKey = `${disease}-${activeLang}`;
      if (cachedAudios.current[cacheKey]?.audio_chunks_base64?.length) {
        playAudioChunks(
          cachedAudios.current[cacheKey].audio_chunks_base64,
          cachedAudios.current[cacheKey].audio_mime
        );
      } else {
        // Fetch and play
        setLoading(true);
        explainDetection({ disease, confidence, language: activeLang })
          .then((res) => {
            cachedAudios.current[cacheKey] = res;
            setExplanation(res.explanation_text);
            if (res.audio_chunks_base64?.length) {
              playAudioChunks(res.audio_chunks_base64, res.audio_mime);
            }
          })
          .finally(() => setLoading(false));
      }
    }
  }

  function handleLanguageChange(newLang: Lang) {
    setActiveLang(newLang);
    setLang(newLang);
    const cacheKey = `${disease}-${newLang}`;
    if (cachedAudios.current[cacheKey]?.audio_chunks_base64?.length) {
      stopAudio();
      setExplanation(cachedAudios.current[cacheKey].explanation_text);
      playAudioChunks(
        cachedAudios.current[cacheKey].audio_chunks_base64,
        cachedAudios.current[cacheKey].audio_mime
      );
    } else {
      stopAudio();
      setLoading(true);
      explainDetection({ disease, confidence, language: newLang })
        .then((res) => {
          cachedAudios.current[cacheKey] = res;
          setExplanation(res.explanation_text);
          if (res.audio_chunks_base64?.length) {
            playAudioChunks(res.audio_chunks_base64, res.audio_mime);
          }
        })
        .finally(() => setLoading(false));
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Speaker Trigger Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSpeakerClick}
            disabled={loading}
            className={`group relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md transition-all active:scale-95 ${
              playing
                ? "bg-rose-600 hover:bg-rose-700 shadow-rose-900/20"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/20"
            }`}
            title={playing ? "Stop voice explanation" : "Listen to voice explanation"}
          >
            {/* Pulsing ring when playing */}
            {playing && (
              <span className="absolute -inset-1 rounded-2xl border-2 border-rose-400 animate-ping opacity-75" />
            )}
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin text-white" />
            ) : playing ? (
              <VolumeX className="h-6 w-6 text-white" />
            ) : (
              <Volume2 className="h-6 w-6 text-white" />
            )}
          </button>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                AI Voice Advisor (Sarvam AI)
              </span>
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs text-gray-700 font-medium">
              {playing
                ? "Speaking diagnosis & precautions..."
                : loading
                ? "Generating voice explanation..."
                : "Tap speaker to hear diagnosis, precautions & remedies"}
            </p>
          </div>
        </div>

        {/* Right: Language switch pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => handleLanguageChange("te")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              activeLang === "te"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white/80 text-gray-700 border border-gray-200 hover:bg-white"
            }`}
          >
            తెలుగు
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange("hi")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              activeLang === "hi"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white/80 text-gray-700 border border-gray-200 hover:bg-white"
            }`}
          >
            हिंदी
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange("en")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              activeLang === "en"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white/80 text-gray-700 border border-gray-200 hover:bg-white"
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Spoken Text Display Box */}
      {explanation && (
        <div className="mt-3 rounded-xl border border-emerald-200/60 bg-white/90 p-3 text-xs leading-relaxed text-gray-800 shadow-2xs">
          <p className="font-sans font-medium text-emerald-950">
            {explanation}
          </p>
        </div>
      )}
    </div>
  );
}
