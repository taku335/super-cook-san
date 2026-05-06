import { EMPTY_INPUT } from "../domain/constants";
import type { InputAction, InputActionState } from "../domain/types";
import { GamepadInput } from "./gamepad";
import { KeyboardInput } from "./keyboard";

export interface InputFrame {
  held: InputActionState;
  pressed: InputActionState;
  gamepadStatus: string;
}

export class InputManager {
  private readonly keyboard = new KeyboardInput();
  private readonly gamepad = new GamepadInput();
  private previous: InputActionState = { ...EMPTY_INPUT };

  destroy(): void {
    this.keyboard.destroy();
  }

  read(): InputFrame {
    const keyboard = this.keyboard.read();
    const gamepad = this.gamepad.read();
    const held = mergeInput(keyboard, gamepad.actions);
    const pressed = Object.fromEntries(
      (Object.keys(held) as InputAction[]).map((action) => [action, held[action] && !this.previous[action]]),
    ) as InputActionState;

    this.previous = held;
    return { held, pressed, gamepadStatus: gamepad.status };
  }
}

function mergeInput(a: InputActionState, b: InputActionState): InputActionState {
  return Object.fromEntries(
    (Object.keys(a) as InputAction[]).map((action) => [action, a[action] || b[action]]),
  ) as InputActionState;
}
