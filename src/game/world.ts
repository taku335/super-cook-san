import { addDirection, inBounds, isBlocking, isDiggable, manhattan, samePos } from "../domain/grid";
import { Rng } from "../domain/rng";
import type {
  Animal,
  Direction,
  IngredientDrop,
  SceneName,
  Shovel,
  TerrainKind,
  Vec2,
  WorldState,
} from "../domain/types";
import type { InputFrame } from "../input/inputManager";
import { cookRecipe, findCookableRecipe } from "./cooking";
import { ingredientById, parseTile, stages } from "./data";

const MOVE_COOLDOWN = 0.12;
const ANIMAL_MOVE_TIME = 0.45;
const SHOVEL_TIMER = 0.75;
const SHOVEL_RANGE = 2;
const MAX_DROPS = 24;

export interface WorldUpdateResult {
  nextScene: SceneName | null;
}

export function createWorld(discoveredRecipes: string[] = [], seed = 335): WorldState {
  const stage = stages[0];
  const tiles = stage.tileMap.map((row) => [...row].map(parseTile));
  let nextEntityId = 1;
  const animals: Animal[] = [];
  const openTiles = collectOpenTiles(tiles);
  const rng = new Rng(seed);

  for (const entry of stage.animalTable) {
    for (let i = 0; i < entry.count; i += 1) {
      const pos = openTiles[rng.int(openTiles.length)] ?? { x: 3 + i, y: 3 };
      animals.push({ id: nextEntityId++, kind: entry.kind, pos: { ...pos }, moveTimer: ANIMAL_MOVE_TIME });
    }
  }

  return {
    stage,
    tiles,
    player: { id: nextEntityId++, pos: { ...stage.playerStart }, lastDirection: "down", moveCooldown: 0 },
    shovels: [],
    ingredientDrops: [],
    animals,
    inventory: {},
    discoveredRecipes: [...new Set(discoveredRecipes)],
    lastCookedRecipeId: null,
    message: "食材を探して料理図鑑を埋めよう",
    elapsed: 0,
    nextEntityId,
    gameOverReason: null,
  };
}

export function updateWorld(world: WorldState, input: InputFrame, dt: number, rng: Rng): WorldUpdateResult {
  world.elapsed += dt;
  world.player.moveCooldown = Math.max(0, world.player.moveCooldown - dt);

  if (input.pressed.cancel) {
    return { nextScene: "cookbook" };
  }

  updatePlayer(world, input);

  if (input.pressed.placeShovel && canPlaceShovel(world, world.player.pos)) {
    world.shovels.push({
      id: world.nextEntityId++,
      pos: { ...world.player.pos },
      timer: SHOVEL_TIMER,
      range: SHOVEL_RANGE,
    });
    world.message = "次元スコップを設置した";
  }

  triggerShovels(world, dt, rng);
  updateAnimals(world, dt, rng);
  collectIngredients(world);
  handlePlayerAnimalContact(world, rng);

  const recipe = findCookableRecipe(world);
  if (recipe) {
    cookRecipe(world, recipe);
    return { nextScene: "cooking" };
  }

  if (Object.values(world.inventory).reduce((sum, count) => sum + count, 0) >= 30) {
    world.gameOverReason = "リュックが食材でいっぱいになった";
    return { nextScene: "gameOver" };
  }

  return { nextScene: null };
}

function updatePlayer(world: WorldState, input: InputFrame): void {
  if (world.player.moveCooldown > 0) return;

  const direction = getMoveDirection(input.held);
  if (!direction) return;

  world.player.lastDirection = direction;
  const next = addDirection(world.player.pos, direction);
  if (!canStand(world, next)) return;

  world.player.pos = next;
  world.player.moveCooldown = MOVE_COOLDOWN;
}

function getMoveDirection(input: InputFrame["held"]): Direction | null {
  if (input.moveUp) return "up";
  if (input.moveDown) return "down";
  if (input.moveLeft) return "left";
  if (input.moveRight) return "right";
  return null;
}

function canStand(world: WorldState, pos: Vec2): boolean {
  if (!inBounds(pos, world.stage.width, world.stage.height)) return false;
  return !isBlocking(world.tiles[pos.y][pos.x]);
}

function canPlaceShovel(world: WorldState, pos: Vec2): boolean {
  return !world.shovels.some((shovel) => samePos(shovel.pos, pos));
}

function triggerShovels(world: WorldState, dt: number, rng: Rng): void {
  const triggered: Shovel[] = [];
  for (const shovel of world.shovels) {
    shovel.timer -= dt;
    if (shovel.timer <= 0) triggered.push(shovel);
  }

  if (triggered.length === 0) return;

  for (const shovel of triggered) {
    const affected = getDigArea(world, shovel);
    for (const pos of affected) {
      digTile(world, pos, rng);
    }
    world.animals = world.animals.filter((animal) => !affected.some((pos) => samePos(pos, animal.pos)));
    world.message = "地面を掘り返した";
  }

  world.shovels = world.shovels.filter((shovel) => !triggered.includes(shovel));
}

function getDigArea(world: WorldState, shovel: Shovel): Vec2[] {
  const positions: Vec2[] = [{ ...shovel.pos }];
  const directions: Direction[] = ["up", "down", "left", "right"];

  for (const direction of directions) {
    let cursor = { ...shovel.pos };
    for (let i = 0; i < shovel.range; i += 1) {
      cursor = addDirection(cursor, direction);
      if (!inBounds(cursor, world.stage.width, world.stage.height)) break;
      if (world.tiles[cursor.y][cursor.x] === "rock") break;
      positions.push({ ...cursor });
    }
  }

  return positions;
}

function digTile(world: WorldState, pos: Vec2, rng: Rng): void {
  const tile = world.tiles[pos.y][pos.x];
  if (!isDiggable(tile)) return;

  world.tiles[pos.y][pos.x] = "dug";
  if (world.ingredientDrops.length >= MAX_DROPS) return;

  const entry = rng.pickWeighted(world.stage.ingredientTable);
  if (!entry || !ingredientById.has(entry.ingredientId)) return;

  world.ingredientDrops.push({
    id: world.nextEntityId++,
    ingredientId: entry.ingredientId,
    pos: { ...pos },
  });
}

function updateAnimals(world: WorldState, dt: number, rng: Rng): void {
  for (const animal of world.animals) {
    animal.moveTimer -= dt;
    if (animal.moveTimer > 0) continue;
    animal.moveTimer = ANIMAL_MOVE_TIME + rng.next() * 0.35;

    const target = findNearestDrop(world, animal.pos);
    const candidates = getAnimalMoves(animal.pos, world);
    if (candidates.length === 0) continue;

    if (target && manhattan(animal.pos, target.pos) <= 5) {
      candidates.sort((a, b) => manhattan(a, target.pos) - manhattan(b, target.pos));
      animal.pos = candidates[0];
    } else {
      animal.pos = candidates[rng.int(candidates.length)];
    }
  }
}

function getAnimalMoves(pos: Vec2, world: WorldState): Vec2[] {
  const directions: Direction[] = ["up", "down", "left", "right"];
  return directions.map((direction) => addDirection(pos, direction)).filter((next) => canStand(world, next));
}

function findNearestDrop(world: WorldState, pos: Vec2): IngredientDrop | null {
  return (
    [...world.ingredientDrops].sort((a, b) => manhattan(pos, a.pos) - manhattan(pos, b.pos))[0] ?? null
  );
}

function collectIngredients(world: WorldState): void {
  const collected = world.ingredientDrops.filter((drop) => samePos(drop.pos, world.player.pos));
  if (collected.length === 0) return;

  for (const drop of collected) {
    world.inventory[drop.ingredientId] = (world.inventory[drop.ingredientId] ?? 0) + 1;
  }

  world.ingredientDrops = world.ingredientDrops.filter((drop) => !collected.includes(drop));
  const latest = ingredientById.get(collected.at(-1)?.ingredientId ?? "");
  world.message = latest ? `${latest.name}を見つけた` : "食材を見つけた";
}

function handlePlayerAnimalContact(world: WorldState, rng: Rng): void {
  if (!world.animals.some((animal) => samePos(animal.pos, world.player.pos))) return;

  const stocked = Object.entries(world.inventory).filter(([, count]) => count > 0);
  if (stocked.length === 0) {
    world.message = "野生動物に押し戻された";
    world.player.pos = { ...world.stage.playerStart };
    return;
  }

  const [ingredientId] = stocked[rng.int(stocked.length)];
  world.inventory[ingredientId] -= 1;
  if (world.inventory[ingredientId] <= 0) delete world.inventory[ingredientId];
  world.ingredientDrops.push({ id: world.nextEntityId++, ingredientId, pos: { ...world.player.pos } });
  world.message = "野生動物に食材を落とされた";
}

function collectOpenTiles(tiles: TerrainKind[][]): Vec2[] {
  const positions: Vec2[] = [];
  for (let y = 0; y < tiles.length; y += 1) {
    for (let x = 0; x < tiles[y].length; x += 1) {
      if (!isBlocking(tiles[y][x])) positions.push({ x, y });
    }
  }
  return positions;
}
