import { BottomNav } from "@/components/layout/bottom-nav";
import { Header } from "@/components/layout/header";
import { routes } from "@/lib/constants/routes";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const { dictionary } = await getDictionary();

  return (
    <div className="min-h-screen pb-28">
      <Header />
      <main className="mx-auto flex w-full max-w-6xl animate-float-in flex-col gap-5 px-4 pb-8 pt-5 md:gap-6 md:pt-6">{children}</main>
      <BottomNav
        items={[
          { href: routes.home, label: dictionary.nav.home, icon: "home" },
          { href: routes.history, label: dictionary.nav.history, icon: "history" },
          { href: routes.add, label: dictionary.nav.add, icon: "plus" },
          { href: routes.recipes, label: dictionary.nav.recipes, icon: "book" },
          { href: routes.settings, label: dictionary.nav.settings, icon: "settings" }
        ]}
      />
    </div>
  );
}
