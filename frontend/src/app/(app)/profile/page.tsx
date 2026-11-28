"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Notice } from "@/components/ui/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase";
import { addCrop, deleteCrop, getProfile, listCrops, updateProfile } from "@/services/api";
import type { Crop, Lang } from "@/types";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { t, setLang } = useLanguage();
  const [form, setForm] = useState({ full_name: "", phone: "", location: "", preferred_language: "en" as Lang });
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropForm, setCropForm] = useState({ crop_name: "Rice", variety: "", planting_date: "", location: "" });
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [cropMsg, setCropMsg] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    getProfile()
      .then((p) =>
        setForm({
          full_name: p.full_name ?? "",
          phone: p.phone ?? "",
          location: p.location ?? "",
          preferred_language: p.preferred_language,
        }),
      )
      .catch((e: Error) => setMsg({ tone: "error", text: e.message }));
    listCrops().then(setCrops).catch(() => {});
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const p = await updateProfile(form);
      setLang(p.preferred_language);
      setMsg({ tone: "success", text: "Profile saved." });
    } catch (err) {
      setMsg({ tone: "error", text: err instanceof Error ? err.message : "Could not save." });
    }
  }

  async function submitCrop(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setCropMsg(null);
    try {
      await addCrop({ user_id: user.id, ...cropForm });
      setCropForm({ crop_name: "Rice", variety: "", planting_date: "", location: "" });
      setCrops(await listCrops());
    } catch (err) {
      setCropMsg(err instanceof Error ? err.message : "Could not add the crop.");
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const { error } = (await getSupabase()?.auth.updateUser({ password: newPassword })) ?? { error: new Error("Supabase is not configured.") };
    setPwMsg(error ? { tone: "error", text: error.message } : { tone: "success", text: "Password changed." });
    if (!error) setNewPassword("");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold text-paddy-900">{t("nav.profile")}</h1>

      <section className="rounded-2xl border border-paddy-100 bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-paddy-900">About you</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" name="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Field label="Location (village, district)" name="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <div className="space-y-1.5">
            <label htmlFor="lang" className="block text-sm font-medium text-paddy-900">
              Preferred language
            </label>
            <select id="lang" value={form.preferred_language} onChange={(e) => setForm({ ...form, preferred_language: e.target.value as Lang })} className="min-h-11 w-full rounded-lg border border-paddy-200 bg-white px-3">
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-3 sm:col-span-2">
            {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
            <Button type="submit">{t("common.save")}</Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-paddy-100 bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-paddy-900">Farm and crops</h2>
        {crops.length > 0 && (
          <ul className="mt-4 divide-y divide-paddy-100">
            {crops.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-paddy-900">
                    {c.crop_name}
                    {c.variety ? ` · ${c.variety}` : ""}
                  </p>
                  <p className="text-sm text-paddy-900/65">
                    {[c.location, c.planting_date && `Planted ${new Date(c.planting_date).toLocaleDateString()}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  aria-label={`Remove ${c.crop_name}`}
                  onClick={async () => {
                    await deleteCrop(c.id).catch(() => {});
                    setCrops(await listCrops());
                  }}
                  className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submitCrop} className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Crop" name="crop_name" required value={cropForm.crop_name} onChange={(e) => setCropForm({ ...cropForm, crop_name: e.target.value })} />
          <Field label="Variety" name="variety" value={cropForm.variety} onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })} />
          <Field label="Planting date" name="planting_date" type="date" value={cropForm.planting_date} onChange={(e) => setCropForm({ ...cropForm, planting_date: e.target.value })} />
          <Field label="Field location" name="crop_location" value={cropForm.location} onChange={(e) => setCropForm({ ...cropForm, location: e.target.value })} />
          <div className="space-y-3 sm:col-span-2">
            {cropMsg && <Notice tone="error">{cropMsg}</Notice>}
            <Button type="submit" variant="secondary">
              Add crop
            </Button>
            <p className="text-xs text-paddy-900/60">Disease detection currently supports rice only.</p>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-paddy-100 bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-paddy-900">Account settings</h2>
        <p className="mt-1 text-sm text-paddy-900/70">Signed in as {user?.email}</p>
        <form onSubmit={changePassword} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="New password" name="new_password" type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <Button type="submit" variant="secondary" disabled={newPassword.length < 8}>
            Change password
          </Button>
        </form>
        {pwMsg && (
          <div className="mt-3">
            <Notice tone={pwMsg.tone}>{pwMsg.text}</Notice>
          </div>
        )}
        <div className="mt-5 border-t border-paddy-100 pt-5">
          <Button variant="danger" onClick={() => signOut()}>
            {t("nav.logout")}
          </Button>
        </div>
      </section>
    </div>
  );
}
