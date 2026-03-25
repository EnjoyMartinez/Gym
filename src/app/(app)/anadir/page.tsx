import { QuickAddClient } from "@/components/meals/quick-add-client";
import { getFoodLibrary, getRecentFoods } from "@/lib/data";

export default async function AddPage() {
  const [foods, recentFoods] = await Promise.all([getFoodLibrary(), getRecentFoods()]);

  return <QuickAddClient foods={foods} recentFoods={recentFoods} />;
}
