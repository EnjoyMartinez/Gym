"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs } from "@/components/ui/tabs";
import { useTranslations } from "@/lib/i18n/use-translations";
import { round, scaleFoodMacros } from "@/lib/nutrition";
import type { FoodOption } from "@/types/app";

type QuickAddClientProps = {
  foods: FoodOption[];
  recentFoods: FoodOption[];
};

type ManualFoodState = {
  name: string;
  category: string;
  measurementType: "mass" | "volume" | "unit";
  baseAmount: number;
  baseUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
};

const defaultManualFood: ManualFoodState = {
  name: "",
  category: "",
  measurementType: "mass",
  baseAmount: 100,
  baseUnit: "g",
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0
};

export function QuickAddClient({ foods, recentFoods }: QuickAddClientProps) {
  const router = useRouter();
  const { t } = useTranslations();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [selectedFoodId, setSelectedFoodId] = useState<string>(recentFoods[0]?.id ?? foods[0]?.id ?? "");
  const [mealType, setMealType] = useState("lunch");
  const [customMealLabel, setCustomMealLabel] = useState("");
  const [quantity, setQuantity] = useState(100);
  const [consumedAt, setConsumedAt] = useState(new Date().toISOString().slice(0, 16));
  const [mode, setMode] = useState<"library" | "manual">("library");
  const [manualFood, setManualFood] = useState<ManualFoodState>(defaultManualFood);

  const filteredFoods = useMemo(() => foods.filter((food) => food.name.toLowerCase().includes(query.toLowerCase())), [foods, query]);
  const selectedFood = filteredFoods.find((food) => food.id === selectedFoodId) ?? foods.find((food) => food.id === selectedFoodId) ?? null;
  const preview =
    mode === "library" && selectedFood
      ? scaleFoodMacros(
          {
            calories: selectedFood.calories,
            protein: selectedFood.protein,
            carbs: selectedFood.carbs,
            fat: selectedFood.fat,
            fiber: selectedFood.fiber,
            baseAmount: selectedFood.baseAmount
          },
          quantity
        )
      : scaleFoodMacros(
          {
            calories: manualFood.calories,
            protein: manualFood.protein,
            carbs: manualFood.carbs,
            fat: manualFood.fat,
            fiber: manualFood.fiber,
            baseAmount: manualFood.baseAmount || 100
          },
          quantity
        );

  async function save() {
    let foodId = selectedFoodId;
    let foodLabel = selectedFood?.name ?? manualFood.name.trim();
    let unit = mode === "library" ? selectedFood?.baseUnit ?? "g" : manualFood.baseUnit;
    let gramsEquivalent: number | null = null;
    let millilitersEq: number | null = null;

    if (mode === "manual") {
      const createdFood = await fetch("/api/foods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...manualFood,
          name: manualFood.name.trim(),
          category: manualFood.category.trim() || null,
          baseUnit: manualFood.baseUnit.trim()
        })
      }).then((response) => response.json());
      foodId = createdFood.id;
      foodLabel = createdFood.name;
      unit = createdFood.baseUnit;
    }

    const measurementType = mode === "library" ? selectedFood?.measurementType : manualFood.measurementType;
    if (measurementType === "mass") gramsEquivalent = quantity;
    if (measurementType === "volume") millilitersEq = quantity;

    await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consumedAt: new Date(consumedAt).toISOString(),
        mealType,
        customMealLabel: mealType === "free" ? customMealLabel.trim() : null,
        items: [
          {
            itemType: "food",
            foodId,
            nameSnapshot: foodLabel,
            quantity,
            unit,
            gramsEquivalent,
            millilitersEq,
            caloriesSnapshot: preview.calories,
            proteinSnapshot: preview.protein,
            carbsSnapshot: preview.carbs,
            fatSnapshot: preview.fat,
            fiberSnapshot: preview.fiber,
            sortOrder: 0
          }
        ]
      })
    });

    startTransition(() => {
      router.push(`/historial?date=${new Date(consumedAt).toISOString().slice(0, 10)}`);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
      <Card className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-muted">{t.quickAdd.title}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.quickAdd.subtitle}</h2>
          </div>
          <Tabs
            items={[
              { key: "library", label: t.quickAdd.library },
              { key: "manual", label: t.quickAdd.manual }
            ]}
            value={mode}
            onChange={(value) => setMode(value as "library" | "manual")}
          />
        </div>

        {mode === "library" ? (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted" />
              <Input className="pl-10" placeholder={t.quickAdd.searchPlaceholder} value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {filteredFoods.slice(0, 12).map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => {
                    setSelectedFoodId(food.id);
                    setQuantity(food.baseAmount);
                  }}
                  className={`rounded-3xl border p-4 text-left transition duration-200 ${
                    selectedFoodId === food.id
                      ? "border-primary/50 bg-primary/10 shadow-[0_12px_28px_rgba(104,168,255,0.14)]"
                      : "border-stroke bg-white/[0.05] hover:border-[var(--color-stroke-strong)] hover:bg-white/[0.08]"
                  }`}
                >
                  <p className="font-medium">{food.name}</p>
                  <p className="mt-1 text-sm text-muted">{food.category ?? t.quickAdd.general}</p>
                  <p className="mt-3 text-xs text-muted">
                    {food.calories} kcal / {food.protein} p / {food.carbs} c / {food.fat} g
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.name}</label>
              <Input value={manualFood.name} onChange={(event) => setManualFood((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.category}</label>
              <Input value={manualFood.category} onChange={(event) => setManualFood((current) => ({ ...current, category: event.target.value }))} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.measurementType}</label>
              <Select value={manualFood.measurementType} onChange={(event) => setManualFood((current) => ({ ...current, measurementType: event.target.value as ManualFoodState["measurementType"] }))}>
                <option value="mass">{t.food.mass}</option>
                <option value="volume">{t.food.volume}</option>
                <option value="unit">{t.food.unit}</option>
              </Select>
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.baseUnit}</label>
              <Input value={manualFood.baseUnit} onChange={(event) => setManualFood((current) => ({ ...current, baseUnit: event.target.value }))} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.quantity}</label>
              <Input type="number" step="0.1" value={manualFood.baseAmount} onChange={(event) => setManualFood((current) => ({ ...current, baseAmount: Number(event.target.value) || 0 }))} />
            </div>
            {(["calories", "protein", "carbs", "fat", "fiber"] as const).map((key) => (
              <div key={key}>
                <label className="mb-2 block text-sm capitalize text-muted">{t.common[key]}</label>
                <Input type="number" step="0.1" value={manualFood[key]} onChange={(event) => setManualFood((current) => ({ ...current, [key]: Number(event.target.value) }))} />
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-muted">{t.quickAdd.quantity}</label>
            <Input type="number" step="0.1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
          </div>
          <div>
            <label className="mb-2 block text-sm text-muted">{t.quickAdd.mealType}</label>
            <Select value={mealType} onChange={(event) => setMealType(event.target.value)}>
              <option value="breakfast">{t.common.breakfast}</option>
              <option value="lunch">{t.common.lunch}</option>
              <option value="dinner">{t.common.dinner}</option>
              <option value="snack">{t.common.snack}</option>
              <option value="free">{t.common.free}</option>
            </Select>
          </div>
          {mealType === "free" ? (
            <div>
              <label className="mb-2 block text-sm text-muted">{t.quickAdd.customLabel}</label>
              <Input value={customMealLabel} onChange={(event) => setCustomMealLabel(event.target.value)} />
            </div>
          ) : null}
          <div>
            <label className="mb-2 block text-sm text-muted">{t.quickAdd.moment}</label>
            <Input type="datetime-local" value={consumedAt} onChange={(event) => setConsumedAt(event.target.value)} />
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={save} disabled={pending || (mode === "manual" && !manualFood.name) || (mode === "library" && !selectedFood)}>
            <Plus className="h-4 w-4" />
            {t.quickAdd.saveQuick}
          </Button>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 overflow-hidden">
          <div className="border-b border-stroke bg-gradient-to-br from-white/[0.06] to-transparent px-5 py-4">
            <h3 className="text-lg font-semibold tracking-tight">{t.quickAdd.realTimeMacros}</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label={t.common.calories} value={`${Math.round(preview.calories)}`} />
            <StatCard label={t.common.protein} value={`${round(preview.protein)} g`} />
            <StatCard label={t.common.carbs} value={`${round(preview.carbs)} g`} />
            <StatCard label={t.common.fat} value={`${round(preview.fat)} g`} />
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-semibold tracking-tight">{t.quickAdd.recentFoods}</h3>
          {recentFoods.length === 0 ? (
            <p className="text-sm text-muted">{t.common.noData}</p>
          ) : (
            <div className="space-y-3">
              {recentFoods.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  className="flex w-full items-center justify-between rounded-3xl border border-stroke bg-white/[0.05] px-4 py-3 text-left transition duration-200 hover:border-[var(--color-stroke-strong)] hover:bg-white/[0.08]"
                  onClick={() => {
                    setMode("library");
                    setSelectedFoodId(food.id);
                    setQuantity(food.baseAmount);
                  }}
                >
                  <div>
                    <p className="font-medium">{food.name}</p>
                    <p className="text-sm text-muted">{food.category ?? t.quickAdd.general}</p>
                  </div>
                  <span className="text-sm font-medium text-primary">{food.calories} kcal</span>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
