export const LOCAL_PROFILE_ID = "local-profile";

export type ActiveProfileContext = {
  profileId: string;
  authUserId: string | null;
  mode: "local" | "authenticated";
};

/**
 * Current profile resolution is intentionally centralized behind this helper.
 *
 * Today the app runs in local-only mode and always resolves to a single
 * seeded profile. When we add Supabase/Auth later, this function becomes the
 * only place that needs to map the authenticated user/session to a profileId.
 */
export async function getActiveProfileContext(): Promise<ActiveProfileContext> {
  return {
    profileId: LOCAL_PROFILE_ID,
    authUserId: null,
    mode: "local"
  };
}

export async function getActiveProfileId() {
  return (await getActiveProfileContext()).profileId;
}
