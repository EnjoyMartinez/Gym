"use client";

import { useEffect, useState } from "react";

import { DEFAULT_LOCALE, LOCALE_COOKIE, type AppLocale } from "@/lib/i18n/config";

export function useLocale() {
  const [locale, setLocale] = useState<AppLocale>(DEFAULT_LOCALE);

  useEffect(() => {
    const match = document.cookie
      .split("; ")
      .find((item) => item.startsWith(`${LOCALE_COOKIE}=`))
      ?.split("=")[1] as AppLocale | undefined;

    if (match) {
      setLocale(match);
    }
  }, []);

  const updateLocale = (nextLocale: AppLocale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    setLocale(nextLocale);
  };

  return { locale, updateLocale };
}
