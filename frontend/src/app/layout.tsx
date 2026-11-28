import type { Metadata, Viewport } from "next";
import "@fontsource-variable/figtree";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/noto-sans-telugu";
import "@fontsource-variable/noto-sans-devanagari";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: { default: "AgriMitra AI: Your Intelligent Farming Companion", template: "%s | AgriMitra AI" },
  description:
    "Photograph a rice leaf to get a model-based disease prediction, then ask a multilingual farming assistant what it means.",
  applicationName: "AgriMitra AI",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "AgriMitra AI", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#265c2f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col">
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
