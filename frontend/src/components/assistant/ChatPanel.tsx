"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { VoiceButton } from "./VoiceButton";
import { sendChat, sendVoice } from "@/services/api";
import type { VoiceReply } from "@/types";

interface Message {
  role: "user" | "assistant";
  text: string;
}

export function ChatPanel({ detectionId }: { detectionId?: string }) {
  const { lang, t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const conversationId = useRef<string>(crypto.randomUUID());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRequested = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  useEffect(() => () => audioRef.current?.pause(), []);

  async function playChunks(reply: VoiceReply) {
    stopRequested.current = false;
    setPlaying(true);
    for (const chunk of reply.audio_chunks_base64) {
      if (stopRequested.current) break;
      const audio = new Audio(`data:${reply.audio_mime};base64,${chunk}`);
      audioRef.current = audio;
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
    }
    setPlaying(false);
  }

  function stopAudio() {
    stopRequested.current = true;
    audioRef.current?.pause();
    setPlaying(false);
  }

  async function ask(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setError(null);
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: message }]);
    try {
      const res = await sendChat({ message, language: lang, conversation_id: conversationId.current, detection_id: detectionId });
      setMessages((m) => [...m, { role: "assistant", text: res.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The assistant could not answer. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onVoice(wav: Blob) {
    setError(null);
    setBusy(true);
    try {
      const res = await sendVoice(wav, { language: lang, conversation_id: conversationId.current, detection_id: detectionId });
      setMessages((m) => [...m, { role: "user", text: res.transcript }, { role: "assistant", text: res.reply }]);
      setBusy(false);
      await playChunks(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The voice assistant could not answer. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[calc(100dvh-13rem)] min-h-[28rem] flex-col rounded-2xl border border-paddy-100 bg-white shadow-soft md:h-[calc(100dvh-11rem)]">
      <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="mx-auto max-w-md space-y-2 py-10 text-center text-paddy-900/70">
            <p className="font-display text-xl font-semibold text-paddy-900">{t("assistant.title")}</p>
            <p>
              {detectionId
                ? "Ask what your result means, what to look for in the field, or how to prevent it."
                : "Ask about rice diseases, symptoms or prevention. Type below, or tap the microphone and speak."}
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-relaxed ${
                m.role === "user" ? "rounded-br-md bg-paddy-700 text-white" : "rounded-bl-md bg-paddy-50 text-paddy-900"
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}
        {busy && <p className="text-sm text-paddy-900/60">{t("voice.thinking")}</p>}
        <div ref={endRef} />
      </div>

      {error && (
        <div className="px-4 pb-2">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <div className="space-y-3 border-t border-paddy-100 p-4">
        <div className="flex items-center justify-center gap-4">
          <VoiceButton busy={busy} onRecorded={onVoice} onError={setError} />
          {playing && (
            <Button variant="secondary" onClick={stopAudio}>
              <VolumeX className="h-4 w-4" aria-hidden="true" />
              Stop audio
            </Button>
          )}
          {!playing && messages.length > 0 && <Volume2 className="h-5 w-5 text-paddy-900/30" aria-hidden="true" />}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = input;
            setInput("");
            ask(text);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("assistant.placeholder")}
            maxLength={1000}
            className="min-h-11 flex-1 rounded-xl border border-paddy-200 px-4 text-base"
          />
          <Button type="submit" disabled={busy || !input.trim()} aria-label={t("assistant.send")}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t("assistant.send")}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
