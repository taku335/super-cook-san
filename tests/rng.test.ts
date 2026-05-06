import { describe, expect, it } from "vitest";
import { Rng } from "../src/domain/rng";

describe("Rng", () => {
  it("selects weighted items deterministically for a fixed seed", () => {
    const rng = new Rng(1);
    const picked = rng.pickWeighted([
      { id: "a", weight: 0 },
      { id: "b", weight: 10 },
    ]);

    expect(picked?.id).toBe("b");
  });
});
