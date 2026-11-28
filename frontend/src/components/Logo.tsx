import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#265c2f" />
      <path d="M9 22c0-8 5-13 14-13 0 9-5 14-13 14z" fill="#f3f8ee" />
      <path d="M9.5 22.5 20 12" stroke="#265c2f" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 font-display text-lg font-semibold text-paddy-900">
      <LogoMark />
      <span>AgriMitra AI</span>
    </Link>
  );
}
