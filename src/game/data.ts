import ingredientsJson from "../data/ingredients.json";
import recipesJson from "../data/recipes.json";
import stagesJson from "../data/stages.json";
import type { IngredientDefinition, RecipeDefinition, StageDefinition, TerrainKind } from "../domain/types";

export const ingredients = ingredientsJson as IngredientDefinition[];
export const recipes = recipesJson as RecipeDefinition[];
export const stages = stagesJson as StageDefinition[];

export const ingredientById = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
export const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]));

export function parseTile(char: string): TerrainKind {
  if (char === "#") return "rock";
  if (char === "s") return "soil";
  return "dug";
}

export function validateData(): void {
  for (const stage of stages) {
    if (stage.tileMap.length !== stage.height) {
      throw new Error(`Stage ${stage.id} has invalid height`);
    }
    for (const row of stage.tileMap) {
      if (row.length !== stage.width) {
        throw new Error(`Stage ${stage.id} has invalid row width`);
      }
    }
    for (const entry of stage.ingredientTable) {
      if (!ingredientById.has(entry.ingredientId)) {
        throw new Error(`Stage ${stage.id} references missing ingredient ${entry.ingredientId}`);
      }
    }
  }

  for (const recipe of recipes) {
    for (const ingredientId of recipe.requiredIngredientIds) {
      if (!ingredientById.has(ingredientId)) {
        throw new Error(`Recipe ${recipe.id} references missing ingredient ${ingredientId}`);
      }
    }
  }
}
