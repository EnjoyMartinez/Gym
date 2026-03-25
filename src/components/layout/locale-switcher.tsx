"use client";

import { useRouter } from "next/navigation";

import { Select } from "@/components/ui/select";
import { DEFAULT_LOCALE, type AppLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useLocale } from "@/hooks/use-locale";

export function LocaleSwitcher() {
  const router = useRouter();
  const { locale, updateLocale } = useLocale();
  const { t } = useTranslations();
  const languageLabels: Record<AppLocale, string> = {
    es: t.common.spanish,
    gl: t.common.galician
  };

  return (
    <div className="w-24">
      <Select
        aria-label={t.settings.languageSelector}
        value={locale ?? DEFAULT_LOCALE}
        onChange={(event) => {
          updateLocale(event.target.value as AppLocale);
          router.refresh();
        }}
      >
        {Object.entries(languageLabels).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  );
}
