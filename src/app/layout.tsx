import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";

import "@/app/globals.css";

import { Providers } from "@/app/providers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { pwaConfig } from "@/lib/pwa/config";

export const metadata: Metadata = {
  title: "Gym Macros",
  description: "Web app premium para registrar comidas y controlar macros",
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
  themeColor: pwaConfig.themeColor,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = cookieStore.get(LOCALE_COOKIE)?.value;
  const safeLocale =
    locale && SUPPORTED_LOCALES.includes(locale as (typeof SUPPORTED_LOCALES)[number])
      ? locale
      : DEFAULT_LOCALE;

  return (
    <html lang={safeLocale} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
