import type { MeasurementType, MealType } from "@prisma/client";

export type FoodOption = {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  measurementType: MeasurementType;
  baseAmount: number;
  baseUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  servingOptions: {
    id: string;
    label: string;
    measurementType: MeasurementType;
    amount: number;
    unit: string;
    gramsEquivalent: number | null;
    millilitersEq: number | null;
    isDefault: boolean;
  }[];
};

export type RecipeFormItem = {
  id?: string;
  foodId: string;
  quantity: number;
  unit: string;
  gramsEquivalent?: number | null;
  millilitersEq?: number | null;
};

export type DayMealCard = {
  id: string;
  consumedAt: string;
  mealType: MealType;
  customMealLabel: string | null;
  notes: string | null;
  isFavorite: boolean;
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  items: {
    id: string;
    nameSnapshot: string;
    quantity: number;
    unit: string;
    caloriesSnapshot: number;
    proteinSnapshot: number;
    carbsSnapshot: number;
    fatSnapshot: number;
    fiberSnapshot: number | null;
  }[];
};
