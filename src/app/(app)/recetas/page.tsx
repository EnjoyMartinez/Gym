import { RecipesClient } from "@/components/recipes/recipes-client";
import { getFoodLibrary, getRecipes } from "@/lib/data";

export default async function RecipesPage() {
  const [recipes, foods] = await Promise.all([getRecipes(), getFoodLibrary()]);

  return <RecipesClient initialRecipes={recipes} foods={foods} />;
}
