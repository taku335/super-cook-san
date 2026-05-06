export type Direction = "up" | "down" | "left" | "right";

export type SceneName = "title" | "play" | "cooking" | "cookbook" | "gameOver";

export type InputAction =
  | "moveUp"
  | "moveDown"
  | "moveLeft"
  | "moveRight"
  | "placeShovel"
  | "confirm"
  | "cancel";

export type InputActionState = Record<InputAction, boolean>;

export type TerrainKind = "rock" | "soil" | "dug" | "forest" | "snow" | "beach" | "volcano" | "cave";

export type IngredientCategory = "vegetable" | "seafood" | "mountain" | "seasoning" | "rare";

export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export interface Vec2 {
  x: number;
  y: number;
}

export interface IngredientDefinition {
  id: string;
  name: string;
  category: IngredientCategory;
  rarity: Rarity;
  spawnWeight: number;
  tags: string[];
}

export interface RecipeDefinition {
  id: string;
  name: string;
  rarity: Rarity;
  requiredIngredientIds: string[];
  unlockText: string;
}

export interface StageIngredientEntry {
  ingredientId: string;
  weight: number;
}

export interface AnimalSpawnEntry {
  kind: AnimalKind;
  count: number;
}

export interface StageDefinition {
  id: string;
  name: string;
  terrainTheme: Exclude<TerrainKind, "rock" | "soil" | "dug"> | "field";
  width: number;
  height: number;
  playerStart: Vec2;
  tileMap: string[];
  ingredientTable: StageIngredientEntry[];
  animalTable: AnimalSpawnEntry[];
}

export type EntityId = number;

export interface Player {
  id: EntityId;
  pos: Vec2;
  lastDirection: Direction;
  moveCooldown: number;
}

export interface Shovel {
  id: EntityId;
  pos: Vec2;
  timer: number;
  range: number;
}

export interface IngredientDrop {
  id: EntityId;
  ingredientId: string;
  pos: Vec2;
}

export type AnimalKind = "boar" | "bear" | "fox" | "seagull";

export interface Animal {
  id: EntityId;
  kind: AnimalKind;
  pos: Vec2;
  moveTimer: number;
}

export interface InventoryItem {
  ingredientId: string;
  count: number;
}

export interface WorldState {
  stage: StageDefinition;
  tiles: TerrainKind[][];
  player: Player;
  shovels: Shovel[];
  ingredientDrops: IngredientDrop[];
  animals: Animal[];
  inventory: Record<string, number>;
  discoveredRecipes: string[];
  lastCookedRecipeId: string | null;
  message: string;
  elapsed: number;
  nextEntityId: EntityId;
  gameOverReason: string | null;
}

export interface SceneRenderState {
  scene: SceneName;
  world: WorldState;
  selectedCookbookIndex: number;
  gamepadStatus: string;
}
