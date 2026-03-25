export const widgetCatalog = [
  { key: "calories-progress", size: "md" },
  { key: "protein-progress", size: "sm" },
  { key: "carbs-progress", size: "sm" },
  { key: "fat-progress", size: "sm" },
  { key: "meals-summary", size: "lg" },
  { key: "macros-breakdown", size: "md" },
  { key: "weekly-trend", size: "lg" },
  { key: "quick-favorites", size: "sm" },
  { key: "quick-recents", size: "sm" },
  { key: "remaining-goal", size: "md" }
] as const;

export type WidgetCatalogKey = (typeof widgetCatalog)[number]["key"];
