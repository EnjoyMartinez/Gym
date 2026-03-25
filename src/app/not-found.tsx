import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <EmptyState
        title="Pantalla no encontrada"
        description="La app base está lista; esta ruta concreta todavía no existe dentro de la navegación principal."
      />
    </div>
  );
}
