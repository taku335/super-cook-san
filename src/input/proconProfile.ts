export type ProconPhysicalInput =
  | "buttonA"
  | "buttonB"
  | "buttonPlus"
  | "dpadUp"
  | "dpadDown"
  | "dpadLeft"
  | "dpadRight"
  | "leftStickUp"
  | "leftStickDown"
  | "leftStickLeft"
  | "leftStickRight";

type ButtonBinding = {
  kind: "button";
  index: number;
};

type AxisBinding = {
  kind: "axis";
  index: number;
  direction: -1 | 1;
};

export type ProconBinding = ButtonBinding | AxisBinding;

export const PROCON_INPUTS: ProconPhysicalInput[] = [
  "buttonA",
  "buttonB",
  "buttonPlus",
  "dpadUp",
  "dpadDown",
  "dpadLeft",
  "dpadRight",
  "leftStickUp",
  "leftStickDown",
  "leftStickLeft",
  "leftStickRight",
];

export const PROCON_CHROME_PROFILE: Record<ProconPhysicalInput, ProconBinding> = {
  buttonB: { kind: "button", index: 0 },
  buttonA: { kind: "button", index: 1 },
  buttonPlus: { kind: "button", index: 9 },
  dpadUp: { kind: "button", index: 12 },
  dpadDown: { kind: "button", index: 13 },
  dpadLeft: { kind: "button", index: 14 },
  dpadRight: { kind: "button", index: 15 },
  leftStickLeft: { kind: "axis", index: 0, direction: -1 },
  leftStickRight: { kind: "axis", index: 0, direction: 1 },
  leftStickUp: { kind: "axis", index: 1, direction: -1 },
  leftStickDown: { kind: "axis", index: 1, direction: 1 },
};
