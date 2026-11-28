import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="border-t border-paddy-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-sm text-paddy-900/70">Your Intelligent Farming Companion</p>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-paddy-900/65">
          AgriMitra AI gives model-based predictions from photos. They are not confirmed diagnoses. Confirm with your
          local agricultural officer or Krishi Vigyan Kendra before treating your crop.
        </p>
      </div>
    </footer>
  );
}
