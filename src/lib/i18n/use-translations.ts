"use client";

import { dictionaries } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { useLocale } from "@/hooks/use-locale";

export function useTranslations() {
  const { locale } = useLocale();
  const safeLocale = locale ?? DEFAULT_LOCALE;

  return {
    locale: safeLocale,
    t: dictionaries[safeLocale]
  };
}
