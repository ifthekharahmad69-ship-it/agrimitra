"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase";
import type { Lang } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", password: "" });
  const [preferred, setPreferred] = useState<Lang>(lang);
  const [error, setError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return setError("Supabase is not configured.");
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.full_name, phone: form.phone, preferred_language: preferred },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setBusy(false);
    if (error) return setError(error.message);
    setLang(preferred);
    if (data.session) router.replace("/dashboard");
    else setConfirmEmail(true);
  }

  if (confirmEmail) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-paddy-900">Check your email</h1>
        <p className="text-paddy-900/75">
          We sent a confirmation link to <strong>{form.email}</strong>. Open it, then log in.
        </p>
        <Link href="/login" className="inline-block font-medium text-paddy-700 hover:underline">
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold text-paddy-900">Create your account</h1>
      <p className="mt-1 text-sm text-paddy-900/65">Free for farmers. Your photos and chats stay private to you.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Full name" name="full_name" autoComplete="name" required value={form.full_name} onChange={set("full_name")} />
        <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
        <Field label="Email" name="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required hint="At least 8 characters." value={form.password} onChange={set("password")} />
        <div className="space-y-1.5">
          <label htmlFor="pref" className="block text-sm font-medium text-paddy-900">
            Preferred language
          </label>
          <select
            id="pref"
            value={preferred}
            onChange={(e) => setPreferred(e.target.value as Lang)}
            className="min-h-11 w-full rounded-lg border border-paddy-200 bg-white px-3 text-base"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-5 text-sm text-paddy-900/70">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-paddy-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
