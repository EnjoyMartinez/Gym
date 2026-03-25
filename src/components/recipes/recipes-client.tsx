"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useTranslations } from "@/lib/i18n/use-translations";
import { round, scaleFoodMacros, sumMacros } from "@/lib/nutrition";
import type { FoodOption } from "@/types/app";

type RecipeRecord = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  servings: number;
  defaultMealType: string | null;
  totals: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  perServing: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  items: { id: string; foodId: string; foodName: string; quantity: number; unit: string; gramsEquivalent: number | null; millilitersEq: number | null }[];
};

type RecipeDraft = {
  id?: string;
  name: string;
  description: string;
  servings: number;
  defaultMealType: string;
  items: { foodId: string; quantity: number }[];
};

export function RecipesClient({ initialRecipes, foods }: { initialRecipes: RecipeRecord[]; foods: FoodOption[] }) {
  const router = useRouter();
  const { t } = useTranslations();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<RecipeDraft>({
    name: "",
    description: "",
    servings: 1,
    defaultMealType: "breakfast",
    items: [{ foodId: foods[0]?.id ?? "", quantity: foods[0]?.baseAmount ?? 100 }]
  });

  const totals = useMemo(
    () =>
      sumMacros(
        draft.items.flatMap((item) => {
          const food = foods.find((candidate) => candidate.id === item.foodId);
          if (!food) return [];
          return [
            scaleFoodMacros(
              {
                calories: food.calories,
                protein: food.protein,
                carbs: food.carbs,
                fat: food.fat,
                fiber: food.fiber,
                baseAmount: food.baseAmount
              },
              item.quantity
            )
          ];
        })
      ),
    [draft.items, foods]
  );

  async function refresh() {
    startTransition(() => router.refresh());
  }

  async function saveRecipe() {
    const payload = {
      name: draft.name,
      description: draft.description,
      servings: draft.servings,
      defaultMealType: draft.defaultMealType,
      items: draft.items.map((item) => {
        const food = foods.find((candidate) => candidate.id === item.foodId)!;
        return {
          foodId: item.foodId,
          quantity: item.quantity,
          unit: food.baseUnit,
          gramsEquivalent: food.measurementType === "mass" ? item.quantity : null,
          millilitersEq: food.measurementType === "volume" ? item.quantity : null
        };
      })
    };

    await fetch(draft.id ? `/api/recipes/${draft.id}` : "/api/recipes", {
      method: draft.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    setOpen(false);
    setDraft({
      name: "",
      description: "",
      servings: 1,
      defaultMealType: "breakfast",
      items: [{ foodId: foods[0]?.id ?? "", quantity: foods[0]?.baseAmount ?? 100 }]
    });
    await refresh();
  }

  async function removeRecipe(id: string) {
    await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    await refresh();
  }

  async function addRecipeToMeal(recipe: RecipeRecord) {
    await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consumedAt: new Date().toISOString(),
        mealType: recipe.defaultMealType ?? "lunch",
        items: [
          {
            itemType: "recipe",
            recipeId: recipe.id,
            nameSnapshot: recipe.name,
            quantity: 1,
            unit: "racion",
            caloriesSnapshot: recipe.perServing.calories,
            proteinSnapshot: recipe.perServing.protein,
            carbsSnapshot: recipe.perServing.carbs,
            fatSnapshot: recipe.perServing.fat,
            fiberSnapshot: recipe.perServing.fiber,
            sortOrder: 0
          }
        ]
      })
    });

    router.push(`/historial?date=${new Date().toISOString().slice(0, 10)}`);
    await refresh();
  }

  return (
    <div className="space-y-6 md:space-y-7">
      <Card className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-muted">{t.recipes.title}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.recipes.subtitle}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{t.recipes.noRecipesDescription}</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          {t.recipes.newRecipe}
        </Button>
      </Card>

      {initialRecipes.length === 0 ? (
        <EmptyState title={t.recipes.noRecipes} description={t.recipes.noRecipesDescription} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {initialRecipes.map((recipe) => (
            <Card key={recipe.id} className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{recipe.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{recipe.description ?? t.recipes.noDescription}</p>
                </div>
                <div className="rounded-full border border-stroke bg-white/[0.05] px-3 py-1 text-xs text-muted">
                  {recipe.servings} {t.common.servings}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-stroke bg-white/[0.05] p-3 text-sm font-medium">{Math.round(recipe.totals.calories)} kcal</div>
                <div className="rounded-2xl border border-stroke bg-white/[0.05] p-3 text-sm">{round(recipe.totals.protein)} p</div>
                <div className="rounded-2xl border border-stroke bg-white/[0.05] p-3 text-sm">{round(recipe.totals.carbs)} c</div>
                <div className="rounded-2xl border border-stroke bg-white/[0.05] p-3 text-sm">{round(recipe.totals.fat)} g</div>
              </div>
              <div className="space-y-2">
                {recipe.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-2xl border border-stroke bg-white/[0.05] px-4 py-3 text-sm">
                    <span>{item.foodName}</span>
                    <span className="text-muted">
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => addRecipeToMeal(recipe)}>
                  {t.recipes.addToDay}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDraft({
                      id: recipe.id,
                      name: recipe.name,
                      description: recipe.description ?? "",
                      servings: recipe.servings,
                      defaultMealType: recipe.defaultMealType ?? "breakfast",
                      items: recipe.items.map((item) => ({ foodId: item.foodId, quantity: item.gramsEquivalent ?? item.millilitersEq ?? item.quantity }))
                    });
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="text-danger" onClick={() => removeRecipe(recipe.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} title={draft.id ? t.recipes.editRecipe : t.recipes.newRecipe} onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-muted">{t.recipes.recipeName}</label>
              <Input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted">{t.common.servings}</label>
              <Input type="number" step="0.1" value={draft.servings} onChange={(event) => setDraft((current) => ({ ...current, servings: Number(event.target.value) }))} />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm text-muted">{t.recipes.recipeDescription}</label>
            <Input value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} />
          </div>
          <div className="space-y-3">
            {draft.items.map((item, index) => (
              <div key={`${item.foodId}-${index}`} className="grid gap-3 rounded-3xl border border-stroke bg-white/[0.05] p-4 md:grid-cols-[1fr,140px,44px]">
                <Select
                  value={item.foodId}
                  onChange={(event) =>
                    setDraft((current) => {
                      const nextItems = [...current.items];
                      nextItems[index] = { ...nextItems[index], foodId: event.target.value };
                      return { ...current, items: nextItems };
                    })
                  }
                >
                  {foods.map((food) => (
                    <option key={food.id} value={food.id}>
                      {food.name}
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  step="0.1"
                  value={item.quantity}
                  onChange={(event) =>
                    setDraft((current) => {
                      const nextItems = [...current.items];
                      nextItems[index] = { ...nextItems[index], quantity: Number(event.target.value) };
                      return { ...current, items: nextItems };
                    })
                  }
                />
                <Button variant="ghost" className="px-0 text-danger" onClick={() => setDraft((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button
            variant="secondary"
            onClick={() =>
              setDraft((current) => ({
                ...current,
                items: [...current.items, { foodId: foods[0]?.id ?? "", quantity: foods[0]?.baseAmount ?? 100 }]
              }))
            }
          >
            <Plus className="h-4 w-4" />
            {t.recipes.addIngredient}
          </Button>
          <Card className="space-y-2 rounded-3xl p-4">
            <p className="text-sm text-muted">{t.recipes.totals}</p>
            <p className="font-medium">
              {Math.round(totals.calories)} kcal / {round(totals.protein)} p / {round(totals.carbs)} c / {round(totals.fat)} g
            </p>
            <p className="text-sm text-muted">
              {t.recipes.perServing}: {Math.round(totals.calories / draft.servings)} kcal / {round(totals.protein / draft.servings)} p
            </p>
          </Card>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button onClick={saveRecipe} disabled={pending || draft.items.length === 0 || !draft.name}>
              {t.recipes.saveRecipe}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
