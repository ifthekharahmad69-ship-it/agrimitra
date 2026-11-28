"use client";

import { useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { blobToWav16k } from "@/lib/wav";

interface Props {
  disabled?: boolean;
  busy: boolean;
  onRecorded: (wav: Blob) => void;
  onError: (message: string) => void;
}

/** Large tap-to-speak microphone. Records, converts to WAV, hands the blob to the parent. */
export function VoiceButton({ disabled, busy, onRecorded, onError }: Props) {
  const { t } = useLanguage();
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return onError("This browser cannot record audio. Try typing your question instead.");
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        try {
          const raw = new Blob(chunksRef.current, { type: rec.mimeType });
          if (raw.size < 1000) return onError("No sound was recorded. Please try again.");
          onRecorded(await blobToWav16k(raw));
        } catch {
          onError("Could not process the recording. Please try again.");
        }
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
    } catch {
      onError("Microphone access was blocked. Allow the microphone in your browser settings, or type your question.");
    }
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  const label = busy ? t("voice.thinking") : recording ? t("voice.listening") : t("voice.tap");

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={recording ? stop : start}
        disabled={disabled || busy}
        aria-label={label}
        className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-soft transition-colors disabled:opacity-50 ${
          recording ? "animate-pulse bg-red-700" : "bg-paddy-700 hover:bg-paddy-800"
        }`}
      >
        {busy ? <Loader2 className="h-8 w-8 animate-spin" /> : recording ? <Square className="h-7 w-7" /> : <Mic className="h-8 w-8" />}
      </button>
      <p className="text-sm font-medium text-paddy-900" aria-live="polite">
        {label}
      </p>
    </div>
  );
}
