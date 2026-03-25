import { Languages, Sparkles } from "lucide-react";

import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export async function Header() {
  const { dictionary } = await getDictionary();

  return (
    <header className="sticky top-0 z-30 px-4 pt-4">
      <div className="app-panel glass-ring mx-auto flex max-w-6xl items-center justify-between rounded-[2rem] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-2.5 text-primary shadow-[0_10px_24px_rgba(104,168,255,0.18)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-muted">{dictionary.common.appTagline}</p>
            <h1 className="text-lg font-semibold tracking-tight text-gradient">{dictionary.common.appName}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-2xl border border-stroke bg-white/[0.045] px-3 py-2 text-sm text-muted sm:flex">
            <Languages className="h-4 w-4" />
            {dictionary.common.language}
          </div>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
