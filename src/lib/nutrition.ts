export type MacroSnapshot = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
};

export function emptyMacros(): MacroSnapshot {
  return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
}

export function sumMacros(items: MacroSnapshot[]) {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
      fiber: acc.fiber + item.fiber
    }),
    emptyMacros()
  );
}

export function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function scaleFoodMacros(
  base: { calories: number; protein: number; carbs: number; fat: number; fiber: number | null; baseAmount: number },
  amount: number
) {
  const ratio = amount / base.baseAmount;

  return {
    calories: round(base.calories * ratio, 0),
    protein: round(base.protein * ratio),
    carbs: round(base.carbs * ratio),
    fat: round(base.fat * ratio),
    fiber: round((base.fiber ?? 0) * ratio)
  };
}
