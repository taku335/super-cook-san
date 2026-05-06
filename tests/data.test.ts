import { describe, expect, it } from "vitest";
import { ingredientById, ingredients, recipes, stages, validateData } from "../src/game/data";

describe("data", () => {
  it("has valid cross references", () => {
    expect(() => validateData()).not.toThrow();
  });

  it("contains all MVP recipe ingredients", () => {
    const requiredIds = new Set(recipes.flatMap((recipe) => recipe.requiredIngredientIds));
    for (const ingredientId of requiredIds) {
      expect(ingredientById.has(ingredientId)).toBe(true);
    }
    expect(ingredients.length).toBeGreaterThanOrEqual(18);
    expect(stages).toHaveLength(1);
  });
});
