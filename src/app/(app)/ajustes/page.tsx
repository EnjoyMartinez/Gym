import { SettingsClient } from "@/components/settings/settings-client";
import { getSettingsBundle } from "@/lib/data";

export default async function SettingsPage() {
  const profile = await getSettingsBundle();

  if (!profile) {
    return null;
  }

  return <SettingsClient profile={profile as never} />;
}
