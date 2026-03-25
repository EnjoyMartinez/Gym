export const SUPPORTED_LOCALES = ["es", "gl"] as const;
export const DEFAULT_LOCALE = "es";
export const LOCALE_COOKIE = "gym-locale";

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
