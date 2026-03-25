import type { Route } from "next";

export type NavItem = {
  href: Route;
  label: string;
  icon: "home" | "history" | "plus" | "book" | "settings";
};

export type MetricKey = "calories" | "protein" | "carbs" | "fat";
