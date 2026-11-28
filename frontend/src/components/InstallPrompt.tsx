"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!event) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-paddy-200 bg-white px-4 py-3 text-sm shadow-soft">
      <Download className="h-5 w-5 shrink-0 text-paddy-600" aria-hidden="true" />
      <p className="flex-1 text-paddy-900">Install AgriMitra AI on this device for quicker access.</p>
      <Button
        className="min-h-9 px-3"
        onClick={async () => {
          await event.prompt();
          setEvent(null);
        }}
      >
        Install
      </Button>
      <button onClick={() => setEvent(null)} aria-label="Dismiss" className="rounded-md p-1 text-paddy-900/60 hover:bg-paddy-50">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
