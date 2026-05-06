import { EMPTY_INPUT } from "../domain/constants";
import type { InputActionState } from "../domain/types";
import { PROCON_CHROME_PROFILE, PROCON_INPUTS, type ProconPhysicalInput } from "./proconProfile";

const DEAD_ZONE = 0.3;

type PhysicalState = Record<ProconPhysicalInput, boolean>;

export interface GamepadReadResult {
  actions: InputActionState;
  status: string;
}

export class GamepadInput {
  read(): GamepadReadResult {
    const gamepad = this.getPreferredGamepad();
    if (!gamepad) {
      return { actions: { ...EMPTY_INPUT }, status: "Proコン: 未接続" };
    }

    const physical = this.readPhysical(gamepad);
    return {
      actions: {
        ...EMPTY_INPUT,
        moveUp: physical.dpadUp || physical.leftStickUp,
        moveDown: physical.dpadDown || physical.leftStickDown,
        moveLeft: physical.dpadLeft || physical.leftStickLeft,
        moveRight: physical.dpadRight || physical.leftStickRight,
        placeShovel: physical.buttonA,
        confirm: physical.buttonPlus,
        cancel: physical.buttonB,
      },
      status: `Proコン: ${gamepad.id || "connected"}`,
    };
  }

  private getPreferredGamepad(): Gamepad | null {
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") {
      return null;
    }

    const pads = Array.from(navigator.getGamepads()).filter((pad): pad is Gamepad => Boolean(pad?.connected));
    return pads.find((pad) => this.isLikelyProController(pad)) ?? pads[0] ?? null;
  }

  private isLikelyProController(gamepad: Gamepad): boolean {
    const id = gamepad.id.toLowerCase();
    return id.includes("nintendo") || id.includes("pro controller") || id.includes("057e") || id.includes("2009");
  }

  private readPhysical(gamepad: Gamepad): PhysicalState {
    const state = Object.fromEntries(PROCON_INPUTS.map((input) => [input, false])) as PhysicalState;

    for (const input of PROCON_INPUTS) {
      const binding = PROCON_CHROME_PROFILE[input];
      if (binding.kind === "button") {
        state[input] = Boolean(gamepad.buttons[binding.index]?.pressed);
      } else {
        const value = gamepad.axes[binding.index] ?? 0;
        state[input] = binding.direction < 0 ? value <= -DEAD_ZONE : value >= DEAD_ZONE;
      }
    }

    return state;
  }
}
