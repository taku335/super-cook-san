import type { RecipeDefinition, WorldState } from "../domain/types";
import { recipes } from "./data";

export function findCookableRecipe(world: WorldState): RecipeDefinition | null {
  return (
    recipes.find((recipe) => {
      if (world.discoveredRecipes.includes(recipe.id)) return false;
      return recipe.requiredIngredientIds.every((ingredientId) => (world.inventory[ingredientId] ?? 0) > 0);
    }) ?? null
  );
}

export function cookRecipe(world: WorldState, recipe: RecipeDefinition): void {
  for (const ingredientId of recipe.requiredIngredientIds) {
    world.inventory[ingredientId] -= 1;
    if (world.inventory[ingredientId] <= 0) {
      delete world.inventory[ingredientId];
    }
  }

  world.discoveredRecipes.push(recipe.id);
  world.lastCookedRecipeId = recipe.id;
  world.message = `${recipe.name}が完成！`;
}
