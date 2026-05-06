import type { Direction, TerrainKind, Vec2 } from "./types";

export function samePos(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y;
}

export function addDirection(pos: Vec2, direction: Direction): Vec2 {
  if (direction === "up") return { x: pos.x, y: pos.y - 1 };
  if (direction === "down") return { x: pos.x, y: pos.y + 1 };
  if (direction === "left") return { x: pos.x - 1, y: pos.y };
  return { x: pos.x + 1, y: pos.y };
}

export function inBounds(pos: Vec2, width: number, height: number): boolean {
  return pos.x >= 0 && pos.y >= 0 && pos.x < width && pos.y < height;
}

export function isBlocking(tile: TerrainKind): boolean {
  return tile === "rock" || tile === "soil";
}

export function isDiggable(tile: TerrainKind): boolean {
  return tile === "soil";
}

export function manhattan(a: Vec2, b: Vec2): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
