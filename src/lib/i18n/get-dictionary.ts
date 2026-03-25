import { cookies } from "next/headers";

import { DEFAULT_LOCALE, type AppLocale, LOCALE_COOKIE, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";

export async function getDictionary() {
  const cookieStore = await cookies();
  const locale = cookieStore.get(LOCALE_COOKIE)?.value as AppLocale | undefined;
  const safeLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;

  return {
    locale: safeLocale,
    dictionary: dictionaries[safeLocale]
  };
}
