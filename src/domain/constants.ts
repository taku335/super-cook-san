import type { InputActionState } from "./types";

export const TILE_SIZE = 32;
export const WORLD_OFFSET_X = 32;
export const WORLD_OFFSET_Y = 72;
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;
export const FIXED_STEP_SECONDS = 1 / 12;

export const EMPTY_INPUT: InputActionState = {
  moveUp: false,
  moveDown: false,
  moveLeft: false,
  moveRight: false,
  placeShovel: false,
  confirm: false,
  cancel: false,
};
