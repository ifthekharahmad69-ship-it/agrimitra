"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Notice } from "@/components/ui/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSupabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { session, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return setError("Supabase is not configured.");
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace("/dashboard");
  }

  if (!loading && !session) {
    return (
      <Notice tone="warn">
        This reset link is missing or has expired. Request a new one from the “Forgot password” page.
      </Notice>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold text-paddy-900">Choose a new password</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Saving…" : "Save new password"}
        </Button>
      </form>
    </>
  );
}
