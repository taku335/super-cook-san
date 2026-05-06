import { CANVAS_HEIGHT, CANVAS_WIDTH, TILE_SIZE, WORLD_OFFSET_X, WORLD_OFFSET_Y } from "../domain/constants";
import type { IngredientDefinition, SceneRenderState, WorldState } from "../domain/types";
import { ingredientById, recipeById, recipes } from "../game/data";

const COLORS = {
  bg: "#1f2933",
  panel: "#29384a",
  text: "#f7f3de",
  dim: "#cbd5e1",
  rock: "#53616f",
  soil: "#8a5a2b",
  dug: "#5d8f45",
  player: "#f97316",
  shovel: "#7dd3fc",
  animal: "#ef4444",
  ingredient: "#facc15",
  accent: "#22c55e",
};

export class CanvasRenderer {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable");
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
  }

  render(state: SceneRenderState): void {
    this.clear();

    if (state.scene === "title") this.renderTitle(state);
    if (state.scene === "play") this.renderPlay(state.world, state.gamepadStatus);
    if (state.scene === "cooking") this.renderCooking(state.world);
    if (state.scene === "cookbook") this.renderCookbook(state.world, state.selectedCookbookIndex);
    if (state.scene === "gameOver") this.renderGameOver(state.world);
  }

  private clear(): void {
    this.ctx.fillStyle = COLORS.bg;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  private renderTitle(state: SceneRenderState): void {
    this.drawText("スーパーコックさん", 72, 140, 52, COLORS.text);
    this.drawText("次元スコップで地面を掘り、未知の食材から料理図鑑を完成させよう。", 80, 210, 22, COLORS.dim);
    this.drawText("Enter / + で開始", 80, 292, 28, COLORS.accent);
    this.drawText("ESC / B で料理図鑑", 80, 336, 24, COLORS.dim);
    this.drawText("WASD / 矢印 / 左スティック / 十字キーで移動", 80, 428, 20, COLORS.dim);
    this.drawText("Space / A で次元スコップ", 80, 460, 20, COLORS.dim);
    this.drawText(state.gamepadStatus, 80, 540, 18, COLORS.dim);
    this.drawMascot(720, 240);
  }

  private renderPlay(world: WorldState, gamepadStatus: string): void {
    this.drawHeader(world, gamepadStatus);
    this.drawWorld(world);
    this.drawInventory(world);
  }

  private drawHeader(world: WorldState, gamepadStatus: string): void {
    this.drawText(world.stage.name, 32, 34, 24, COLORS.text);
    this.drawText(world.message, 320, 34, 20, COLORS.dim);
    this.drawText(gamepadStatus, 700, 34, 14, COLORS.dim);
  }

  private drawWorld(world: WorldState): void {
    for (let y = 0; y < world.stage.height; y += 1) {
      for (let x = 0; x < world.stage.width; x += 1) {
        const tile = world.tiles[y][x];
        this.ctx.fillStyle = tile === "rock" ? COLORS.rock : tile === "soil" ? COLORS.soil : COLORS.dug;
        this.ctx.fillRect(WORLD_OFFSET_X + x * TILE_SIZE, WORLD_OFFSET_Y + y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        this.ctx.strokeStyle = "rgba(0,0,0,0.22)";
        this.ctx.strokeRect(WORLD_OFFSET_X + x * TILE_SIZE, WORLD_OFFSET_Y + y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }

    for (const drop of world.ingredientDrops) {
      const ingredient = ingredientById.get(drop.ingredientId);
      this.drawTileCircle(drop.pos.x, drop.pos.y, COLORS.ingredient);
      this.drawText(ingredient?.name.slice(0, 1) ?? "食", WORLD_OFFSET_X + drop.pos.x * TILE_SIZE + 9, WORLD_OFFSET_Y + drop.pos.y * TILE_SIZE + 22, 14, "#332100");
    }

    for (const shovel of world.shovels) {
      this.drawTileCircle(shovel.pos.x, shovel.pos.y, COLORS.shovel);
      this.drawText("▽", WORLD_OFFSET_X + shovel.pos.x * TILE_SIZE + 8, WORLD_OFFSET_Y + shovel.pos.y * TILE_SIZE + 23, 18, "#043344");
    }

    for (const animal of world.animals) {
      this.drawTileCircle(animal.pos.x, animal.pos.y, COLORS.animal);
      this.drawText(animal.kind.slice(0, 1).toUpperCase(), WORLD_OFFSET_X + animal.pos.x * TILE_SIZE + 10, WORLD_OFFSET_Y + animal.pos.y * TILE_SIZE + 22, 15, "#fff7ed");
    }

    this.drawTileCircle(world.player.pos.x, world.player.pos.y, COLORS.player);
    this.drawText("厨", WORLD_OFFSET_X + world.player.pos.x * TILE_SIZE + 8, WORLD_OFFSET_Y + world.player.pos.y * TILE_SIZE + 23, 16, "#fff7ed");
  }

  private drawInventory(world: WorldState): void {
    const x = 610;
    let y = 84;
    this.ctx.fillStyle = COLORS.panel;
    this.ctx.fillRect(x - 16, y - 32, 318, 512);
    this.drawText("リュック", x, y, 22, COLORS.text);
    y += 36;

    const entries = Object.entries(world.inventory);
    if (entries.length === 0) {
      this.drawText("まだ空っぽ", x, y, 18, COLORS.dim);
    }

    for (const [ingredientId, count] of entries.slice(0, 16)) {
      const ingredient = ingredientById.get(ingredientId);
      this.drawText(`${ingredient?.name ?? ingredientId} x${count}`, x, y, 17, colorForIngredient(ingredient));
      y += 26;
    }

    this.drawText("ESC/B: 図鑑", x, 540, 17, COLORS.dim);
  }

  private renderCooking(world: WorldState): void {
    const recipe = world.lastCookedRecipeId ? recipeById.get(world.lastCookedRecipeId) : null;
    this.drawText("料理完成！", 96, 130, 44, COLORS.text);
    this.drawText(recipe?.name ?? "未知の料理", 116, 220, 48, COLORS.accent);
    this.drawText(recipe?.unlockText ?? "新しい料理が図鑑に登録された。", 116, 292, 22, COLORS.dim);
    this.drawText("Enter / + で冒険に戻る", 116, 390, 26, COLORS.text);
    this.drawText("ESC / B で料理図鑑", 116, 432, 22, COLORS.dim);
  }

  private renderCookbook(world: WorldState, selectedIndex: number): void {
    this.drawText("料理図鑑", 64, 72, 42, COLORS.text);
    this.drawText("Enter/+ で冒険へ  ESC/B でタイトルへ", 64, 116, 20, COLORS.dim);

    let y = 170;
    for (let i = 0; i < recipes.length; i += 1) {
      const recipe = recipes[i];
      const discovered = world.discoveredRecipes.includes(recipe.id);
      const marker = i === selectedIndex ? ">" : " ";
      this.drawText(
        `${marker} ${discovered ? recipe.name : "？？？？"}  ${recipe.rarity}`,
        96,
        y,
        24,
        discovered ? COLORS.text : "#8795a1",
      );
      y += 44;
    }
  }

  private renderGameOver(world: WorldState): void {
    this.drawText("ゲームオーバー", 110, 170, 48, COLORS.text);
    this.drawText(world.gameOverReason ?? "冒険はここまで。", 120, 250, 24, COLORS.dim);
    this.drawText("Enter / + でタイトルへ", 120, 348, 26, COLORS.accent);
  }

  private drawTileCircle(gridX: number, gridY: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(WORLD_OFFSET_X + gridX * TILE_SIZE + 5, WORLD_OFFSET_Y + gridY * TILE_SIZE + 5, 22, 22);
  }

  private drawMascot(x: number, y: number): void {
    this.ctx.fillStyle = COLORS.player;
    this.ctx.fillRect(x, y, 96, 96);
    this.ctx.fillStyle = "#fff7ed";
    this.ctx.fillRect(x + 18, y - 34, 60, 28);
    this.ctx.fillRect(x + 32, y - 56, 32, 28);
    this.drawText("厨", x + 31, y + 61, 34, "#fff7ed");
  }

  private drawText(text: string, x: number, y: number, size: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px "Hiragino Sans", "Yu Gothic", sans-serif`;
    this.ctx.textBaseline = "alphabetic";
    this.ctx.fillText(text, x, y);
  }
}

function colorForIngredient(ingredient: IngredientDefinition | undefined): string {
  if (!ingredient) return COLORS.text;
  if (ingredient.rarity === "legendary") return "#fbbf24";
  if (ingredient.rarity === "rare") return "#f472b6";
  if (ingredient.rarity === "uncommon") return "#93c5fd";
  return COLORS.text;
}
