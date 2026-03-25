"use client";

import { useMemo, useState, useTransition } from "react";
import { Copy, Pencil, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useTranslations } from "@/lib/i18n/use-translations";
import { round } from "@/lib/nutrition";
import { formatDateLabel, formatTimeLabel } from "@/lib/utils/dates";
import type { DayMealCard } from "@/types/app";

type HistoryClientProps = {
  date: string;
  summary: { calories: number; protein: number; carbs: number; fat: number };
  groups: { group: string; entries: DayMealCard[] }[];
};

export function HistoryClient({ date, summary, groups }: HistoryClientProps) {
  const router = useRouter();
  const { t } = useTranslations();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<DayMealCard | null>(null);
  const allEntries = useMemo(() => groups.flatMap((group) => group.entries), [groups]);

  async function mutate(url: string, options?: RequestInit) {
    await fetch(url, options);
    startTransition(() => router.refresh());
  }

  async function saveEdit() {
    if (!selected) return;
    await mutate(`/api/meals/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consumedAt: selected.consumedAt,
        mealType: selected.mealType,
        customMealLabel: selected.customMealLabel,
        notes: selected.notes,
        items: selected.items.map((item, index) => ({
          id: item.id,
          itemType: "food",
          nameSnapshot: item.nameSnapshot,
          quantity: item.quantity,
          unit: item.unit,
          caloriesSnapshot: item.caloriesSnapshot,
          proteinSnapshot: item.proteinSnapshot,
          carbsSnapshot: item.carbsSnapshot,
          fatSnapshot: item.fatSnapshot,
          fiberSnapshot: item.fiberSnapshot,
          sortOrder: index
        }))
      })
    });
    setSelected(null);
  }

  return (
    <div className="space-y-6 md:space-y-7">
      <Card className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-muted">{t.history.title}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{formatDateLabel(new Date(`${date}T00:00:00`))}</h2>
          </div>
          <div className="w-full max-w-xs">
            <label className="mb-2 block text-sm text-muted">{t.history.filterByDay}</label>
            <Input type="date" value={date} onChange={(event) => router.push(`/historial?date=${event.target.value}`)} />
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.calories}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{Math.round(summary.calories)}</p>
          </div>
          <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.protein}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{round(summary.protein)} g</p>
          </div>
          <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.carbs}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{round(summary.carbs)} g</p>
          </div>
          <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.fat}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{round(summary.fat)} g</p>
          </div>
        </div>
      </Card>

      {allEntries.length === 0 ? (
        <EmptyState title={t.history.noEntries} description={t.history.noEntriesDescription} />
      ) : (
        groups.map((group) => (
          <div key={group.group} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold tracking-tight">{group.group}</h3>
              <span className="rounded-full border border-stroke bg-white/[0.04] px-3 py-1 text-xs uppercase tracking-[0.16em] text-muted">
                {group.entries.length} {t.history.entries}
              </span>
            </div>
            {group.entries.map((entry) => (
              <Card key={entry.id} className="space-y-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted">{formatTimeLabel(new Date(entry.consumedAt))}</p>
                      <h4 className="text-xl font-semibold tracking-tight">{entry.customMealLabel ?? group.group}</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entry.items.map((item) => (
                        <span key={item.id} className="rounded-full border border-stroke bg-white/[0.05] px-3 py-1 text-xs text-muted">
                          {item.nameSnapshot} / {item.quantity} {item.unit}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 xl:min-w-[320px]">
                    <div className="rounded-2xl border border-stroke bg-white/[0.05] px-4 py-3 text-sm font-medium">{Math.round(entry.totals.calories)} kcal</div>
                    <div className="rounded-2xl border border-stroke bg-white/[0.05] px-4 py-3 text-sm text-muted">
                      {round(entry.totals.protein)} p / {round(entry.totals.carbs)} c / {round(entry.totals.fat)} g
                    </div>
                    <div className="flex gap-2 sm:col-span-2">
                      <Button variant="secondary" className="flex-1" onClick={() => setSelected(entry)}>
                        <Pencil className="h-4 w-4" />
                        {t.common.edit}
                      </Button>
                      <Button variant="secondary" className="flex-1" onClick={() => mutate(`/api/meals/${entry.id}/duplicate`, { method: "POST" })}>
                        <Copy className="h-4 w-4" />
                        {t.common.duplicate}
                      </Button>
                      <Button variant="secondary" className="px-3" onClick={() => mutate(`/api/meals/${entry.id}/favorite`, { method: "POST" })}>
                        <Star className={`h-4 w-4 ${entry.isFavorite ? "fill-current text-primary" : ""}`} />
                      </Button>
                      <Button variant="ghost" className="px-3 text-danger" onClick={() => mutate(`/api/meals/${entry.id}`, { method: "DELETE" })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ))
      )}

      <Modal open={Boolean(selected)} title={t.history.editEntry} onClose={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-muted">{t.history.time}</label>
                <Input
                  type="datetime-local"
                  value={selected.consumedAt.slice(0, 16)}
                  onChange={(event) =>
                    setSelected((current) => (current ? { ...current, consumedAt: new Date(event.target.value).toISOString() } : current))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-muted">{t.history.type}</label>
                <Select
                  value={selected.mealType}
                  onChange={(event) => setSelected((current) => (current ? { ...current, mealType: event.target.value as DayMealCard["mealType"] } : current))}
                >
                  <option value="breakfast">{t.common.breakfast}</option>
                  <option value="lunch">{t.common.lunch}</option>
                  <option value="dinner">{t.common.dinner}</option>
                  <option value="snack">{t.common.snack}</option>
                  <option value="free">{t.common.free}</option>
                </Select>
              </div>
            </div>
            <div className="space-y-3">
              {selected.items.map((item, index) => (
                <div key={item.id} className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-medium">{item.nameSnapshot}</p>
                    <p className="text-sm text-muted">{Math.round(item.caloriesSnapshot)} kcal</p>
                  </div>
                  <Input
                    type="number"
                    step="0.1"
                    value={item.quantity}
                    onChange={(event) =>
                      setSelected((current) => {
                        if (!current) return current;
                        const quantity = Number(event.target.value);
                        const nextItems = [...current.items];
                        const nextItem = { ...nextItems[index] };
                        const ratio = quantity / nextItem.quantity;
                        nextItem.quantity = quantity;
                        nextItem.caloriesSnapshot *= ratio;
                        nextItem.proteinSnapshot *= ratio;
                        nextItem.carbsSnapshot *= ratio;
                        nextItem.fatSnapshot *= ratio;
                        nextItem.fiberSnapshot = nextItem.fiberSnapshot ? nextItem.fiberSnapshot * ratio : nextItem.fiberSnapshot;
                        nextItems[index] = nextItem;
                        return {
                          ...current,
                          items: nextItems,
                          totals: {
                            calories: nextItems.reduce((sum, value) => sum + value.caloriesSnapshot, 0),
                            protein: nextItems.reduce((sum, value) => sum + value.proteinSnapshot, 0),
                            carbs: nextItems.reduce((sum, value) => sum + value.carbsSnapshot, 0),
                            fat: nextItems.reduce((sum, value) => sum + value.fatSnapshot, 0),
                            fiber: nextItems.reduce((sum, value) => sum + (value.fiberSnapshot ?? 0), 0)
                          }
                        };
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setSelected(null)}>
                {t.common.cancel}
              </Button>
              <Button onClick={saveEdit} disabled={pending}>
                {t.history.saveChanges}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
