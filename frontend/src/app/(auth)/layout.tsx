import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SetupNotice } from "@/components/SetupNotice";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paddy-50">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <LanguageSwitcher />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:items-center">
        <div className="w-full max-w-md space-y-4">
          <SetupNotice />
          <div className="rounded-2xl border border-paddy-100 bg-white p-6 shadow-soft sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
