import { describe, expect, it } from "vitest";
import { cookRecipe, findCookableRecipe } from "../src/game/cooking";
import { recipes } from "../src/game/data";
import { createWorld } from "../src/game/world";

describe("cooking", () => {
  it("finds the first undiscovered recipe that inventory can satisfy", () => {
    const world = createWorld([]);
    world.inventory = { carrot: 1, onion: 1, potato: 1 };

    expect(findCookableRecipe(world)?.id).toBe("curry");
  });

  it("consumes ingredients and registers the cooked recipe", () => {
    const world = createWorld([]);
    const recipe = recipes.find((item) => item.id === "curry");
    if (!recipe) throw new Error("missing curry recipe");
    world.inventory = { carrot: 1, onion: 1, potato: 1 };

    cookRecipe(world, recipe);

    expect(world.inventory).toEqual({});
    expect(world.discoveredRecipes).toContain("curry");
    expect(world.lastCookedRecipeId).toBe("curry");
  });
});
