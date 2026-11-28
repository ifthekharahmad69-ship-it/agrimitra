import type { InputHTMLAttributes } from "react";

export function Field({
  label,
  hint,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-paddy-900">
        {label}
      </label>
      <input
        id={inputId}
        className="min-h-11 w-full rounded-lg border border-paddy-200 bg-white px-3 text-base text-paddy-900 placeholder:text-paddy-900/40 focus:border-paddy-600"
        {...props}
      />
      {hint && <p className="text-xs text-paddy-900/60">{hint}</p>}
    </div>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warn" | "error" | "success";
  children: React.ReactNode;
}) {
  const tones = {
    info: "border-paddy-200 bg-paddy-50 text-paddy-900",
    warn: "border-amber-300 bg-amber-50 text-amber-900",
    error: "border-red-300 bg-red-50 text-red-900",
    success: "border-paddy-300 bg-paddy-100 text-paddy-900",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}
