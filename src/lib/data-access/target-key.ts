export type TargetKeyKind = "food" | "recipe" | "meal";

/**
 * Centralized key generation keeps local favorites/recents aligned with a
 * future sync model. If cloud sync is added later, this is the right seam for
 * swapping to stable remote identifiers or versioned keys.
 */
export function buildTargetKey(kind: TargetKeyKind, entityId: string) {
  return `${kind}:${entityId}`;
}
