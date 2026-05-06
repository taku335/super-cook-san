import { EMPTY_INPUT } from "../domain/constants";
import type { InputActionState } from "../domain/types";

export class KeyboardInput {
  private pressed = new Set<string>();

  constructor(private readonly target: Window = window) {
    target.addEventListener("keydown", this.onKeyDown);
    target.addEventListener("keyup", this.onKeyUp);
  }

  destroy(): void {
    this.target.removeEventListener("keydown", this.onKeyDown);
    this.target.removeEventListener("keyup", this.onKeyUp);
  }

  read(): InputActionState {
    return {
      ...EMPTY_INPUT,
      moveUp: this.has("KeyW") || this.has("ArrowUp"),
      moveDown: this.has("KeyS") || this.has("ArrowDown"),
      moveLeft: this.has("KeyA") || this.has("ArrowLeft"),
      moveRight: this.has("KeyD") || this.has("ArrowRight"),
      placeShovel: this.has("Space"),
      confirm: this.has("Enter"),
      cancel: this.has("Escape"),
    };
  }

  private has(code: string): boolean {
    return this.pressed.has(code);
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    this.pressed.add(event.code);
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };
}
