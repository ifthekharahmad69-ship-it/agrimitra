"use client";

import { Notice } from "@/components/ui/Field";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Shown when Supabase env vars are missing, so nothing pretends to be connected. */
export function SetupNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <Notice tone="warn">
      Supabase is not connected. Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
      <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>frontend/.env.local</code>, then restart the dev server.
    </Notice>
  );
}
