type SeedServingOption = {
  label: string;
  measurementType: "mass" | "volume" | "unit";
  amount: number;
  unit: string;
  gramsEquivalent?: number;
  millilitersEq?: number;
  sortOrder: number;
  isDefault?: boolean;
};

type SeedFood = {
  slug: string;
  name: string;
  category: string;
  measurementType: "mass" | "volume" | "unit";
  baseAmount: number;
  baseUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  isLiquid?: boolean;
  servingOptions: SeedServingOption[];
};

export const commonFoods: SeedFood[] = [
  {
    slug: "platano",
    name: "Plátano",
    category: "Fruta",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 89,
    protein: 1.1,
    carbs: 22.8,
    fat: 0.3,
    fiber: 2.6,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 unidad mediana", measurementType: "unit", amount: 1, unit: "unidad", gramsEquivalent: 118, sortOrder: 1 }
    ]
  },
  {
    slug: "huevo",
    name: "Huevo",
    category: "Proteínas",
    measurementType: "unit",
    baseAmount: 1,
    baseUnit: "unidad",
    calories: 78,
    protein: 6.3,
    carbs: 0.6,
    fat: 5.3,
    fiber: 0,
    servingOptions: [
      { label: "1 huevo", measurementType: "unit", amount: 1, unit: "unidad", gramsEquivalent: 60, sortOrder: 0, isDefault: true },
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 1 }
    ]
  },
  {
    slug: "arroz-cocido",
    name: "Arroz cocido",
    category: "Carbohidratos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 130,
    protein: 2.7,
    carbs: 28.0,
    fat: 0.3,
    fiber: 0.4,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 taza", measurementType: "unit", amount: 1, unit: "taza", gramsEquivalent: 158, sortOrder: 1 }
    ]
  },
  {
    slug: "pechuga-pollo",
    name: "Pechuga de pollo",
    category: "Proteínas",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 165,
    protein: 31.0,
    carbs: 0,
    fat: 3.6,
    fiber: 0,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 filete", measurementType: "unit", amount: 1, unit: "filete", gramsEquivalent: 140, sortOrder: 1 }
    ]
  },
  {
    slug: "pan-blanco",
    name: "Pan",
    category: "Panadería",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 265,
    protein: 8.8,
    carbs: 49.0,
    fat: 3.2,
    fiber: 2.7,
    servingOptions: [
      { label: "1 rebanada", measurementType: "unit", amount: 1, unit: "rebanada", gramsEquivalent: 30, sortOrder: 0, isDefault: true },
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 1 }
    ]
  },
  {
    slug: "leche-semidesnatada",
    name: "Leche semidesnatada",
    category: "Lácteos",
    measurementType: "volume",
    baseAmount: 100,
    baseUnit: "ml",
    calories: 47,
    protein: 3.2,
    carbs: 4.8,
    fat: 1.6,
    fiber: 0,
    isLiquid: true,
    servingOptions: [
      { label: "100 ml", measurementType: "volume", amount: 100, unit: "ml", millilitersEq: 100, sortOrder: 0, isDefault: true },
      { label: "1 vaso", measurementType: "unit", amount: 1, unit: "vaso", millilitersEq: 200, sortOrder: 1 }
    ]
  },
  {
    slug: "avena",
    name: "Avena",
    category: "Cereales",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 389,
    protein: 16.9,
    carbs: 66.3,
    fat: 6.9,
    fiber: 10.6,
    servingOptions: [
      { label: "40 g", measurementType: "mass", amount: 40, unit: "g", gramsEquivalent: 40, sortOrder: 0, isDefault: true },
      { label: "1 taza", measurementType: "unit", amount: 1, unit: "taza", gramsEquivalent: 80, sortOrder: 1 }
    ]
  },
  {
    slug: "yogur-griego-natural",
    name: "Yogur griego natural",
    category: "Lácteos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 97,
    protein: 9,
    carbs: 3.6,
    fat: 5,
    fiber: 0,
    servingOptions: [
      { label: "1 unidad", measurementType: "unit", amount: 1, unit: "unidad", gramsEquivalent: 125, sortOrder: 0, isDefault: true },
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 1 }
    ]
  },
  {
    slug: "manzana",
    name: "Manzana",
    category: "Fruta",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 52,
    protein: 0.3,
    carbs: 13.8,
    fat: 0.2,
    fiber: 2.4,
    servingOptions: [
      { label: "1 unidad", measurementType: "unit", amount: 1, unit: "unidad", gramsEquivalent: 180, sortOrder: 0, isDefault: true },
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 1 }
    ]
  },
  {
    slug: "pasta-cocida",
    name: "Pasta cocida",
    category: "Carbohidratos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 157,
    protein: 5.8,
    carbs: 30.9,
    fat: 0.9,
    fiber: 1.8,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 plato", measurementType: "unit", amount: 1, unit: "plato", gramsEquivalent: 250, sortOrder: 1 }
    ]
  },
  {
    slug: "aceite-oliva",
    name: "Aceite de oliva",
    category: "Grasas",
    measurementType: "volume",
    baseAmount: 100,
    baseUnit: "ml",
    calories: 822,
    protein: 0,
    carbs: 0,
    fat: 91.3,
    fiber: 0,
    isLiquid: true,
    servingOptions: [
      { label: "1 cucharada", measurementType: "unit", amount: 1, unit: "cucharada", millilitersEq: 15, sortOrder: 0, isDefault: true },
      { label: "10 ml", measurementType: "volume", amount: 10, unit: "ml", millilitersEq: 10, sortOrder: 1 }
    ]
  },
  {
    slug: "atun-natural",
    name: "Atún al natural",
    category: "Proteínas",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 116,
    protein: 25.5,
    carbs: 0,
    fat: 1,
    fiber: 0,
    servingOptions: [
      { label: "1 lata escurrida", measurementType: "unit", amount: 1, unit: "lata", gramsEquivalent: 52, sortOrder: 0, isDefault: true },
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 1 }
    ]
  },
  {
    slug: "queso-fresco-batido",
    name: "Queso fresco batido 0%",
    category: "Lácteos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 46,
    protein: 8,
    carbs: 4,
    fat: 0.2,
    fiber: 0,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 tarrina", measurementType: "unit", amount: 1, unit: "tarrina", gramsEquivalent: 500, sortOrder: 1 }
    ]
  },
  {
    slug: "patata-cocida",
    name: "Patata cocida",
    category: "Verduras y tubérculos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 86,
    protein: 1.9,
    carbs: 20.1,
    fat: 0.1,
    fiber: 1.8,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 patata mediana", measurementType: "unit", amount: 1, unit: "unidad", gramsEquivalent: 170, sortOrder: 1 }
    ]
  },
  {
    slug: "salmon",
    name: "Salmón",
    category: "Pescado",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 208,
    protein: 20.4,
    carbs: 0,
    fat: 13.4,
    fiber: 0,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 lomo", measurementType: "unit", amount: 1, unit: "lomo", gramsEquivalent: 150, sortOrder: 1 }
    ]
  },
  {
    slug: "brocoli",
    name: "Brócoli",
    category: "Verduras y tubérculos",
    measurementType: "mass",
    baseAmount: 100,
    baseUnit: "g",
    calories: 34,
    protein: 2.8,
    carbs: 6.6,
    fat: 0.4,
    fiber: 2.6,
    servingOptions: [
      { label: "100 g", measurementType: "mass", amount: 100, unit: "g", gramsEquivalent: 100, sortOrder: 0, isDefault: true },
      { label: "1 ración", measurementType: "unit", amount: 1, unit: "ración", gramsEquivalent: 150, sortOrder: 1 }
    ]
  }
] as const;
