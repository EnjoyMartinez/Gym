"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useTranslations } from "@/lib/i18n/use-translations";

type WidgetConfig = {
  widgetKey: string;
  title: string;
  description: string;
  size: "sm" | "md" | "lg";
  isVisible: boolean;
  position: number;
};

export function DashboardCustomizer({ initialWidgets }: { initialWidgets: WidgetConfig[] }) {
  const router = useRouter();
  const { t } = useTranslations();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [widgets, setWidgets] = useState([...initialWidgets].sort((a, b) => a.position - b.position));

  function move(index: number, direction: -1 | 1) {
    setWidgets((current) => {
      const next = [...current];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return current;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next.map((widget, widgetIndex) => ({ ...widget, position: widgetIndex }));
    });
  }

  async function save() {
    await fetch("/api/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        widgets: widgets.map((widget, index) => ({
          widgetKey: widget.widgetKey,
          isVisible: widget.isVisible,
          position: index,
          size: widget.size
        }))
      })
    });

    setOpen(false);
    startTransition(() => router.refresh());
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="mr-2 h-4 w-4" />
        {t.dashboard.customize}
      </Button>
      <Modal open={open} title={t.dashboard.customizeTitle} onClose={() => setOpen(false)}>
        <div className="space-y-3">
          {widgets.map((widget, index) => (
            <Card key={widget.widgetKey} className="rounded-3xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{widget.title}</p>
                  <p className="text-sm leading-6 text-muted">{widget.description}</p>
                </div>
                <Switch
                  checked={widget.isVisible}
                  onCheckedChange={(value) =>
                    setWidgets((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, isVisible: value } : item)))
                  }
                />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Button variant="secondary" className="px-3" onClick={() => move(index, -1)} disabled={index === 0}>
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button variant="secondary" className="px-3" onClick={() => move(index, 1)} disabled={index === widgets.length - 1}>
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <div className="ml-auto w-36">
                  <Select
                    value={widget.size}
                    onChange={(event) =>
                      setWidgets((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, size: event.target.value as WidgetConfig["size"] } : item
                        )
                      )
                    }
                  >
                    <option value="sm">{t.dashboard.compact}</option>
                    <option value="md">{t.dashboard.medium}</option>
                    <option value="lg">{t.dashboard.wide}</option>
                  </Select>
                </div>
              </div>
            </Card>
          ))}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button onClick={save} disabled={pending}>
              {t.dashboard.saveDashboard}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
