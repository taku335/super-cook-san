import { FIXED_STEP_SECONDS } from "../domain/constants";
import { Rng } from "../domain/rng";
import type { SceneName } from "../domain/types";
import { recipes } from "../game/data";
import { updateWorld, createWorld } from "../game/world";
import { InputManager } from "../input/inputManager";
import { loadCookbook, saveCookbook } from "../persistence/cookbookStorage";
import { CanvasRenderer } from "../render/canvasRenderer";

export class GameApp {
  private readonly input = new InputManager();
  private readonly renderer: CanvasRenderer;
  private readonly rng = new Rng(20260506);
  private scene: SceneName = "title";
  private world = createWorld(loadCookbook());
  private selectedCookbookIndex = 0;
  private lastTime = performance.now();
  private accumulator = 0;
  private rafId = 0;
  private gamepadStatus = "Proコン: 未接続";

  constructor(canvas: HTMLCanvasElement, private readonly statusElement: HTMLElement | null) {
    this.renderer = new CanvasRenderer(canvas);
  }

  start(): void {
    this.rafId = requestAnimationFrame(this.frame);
  }

  destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.input.destroy();
  }

  private frame = (time: number): void => {
    const delta = Math.min(0.25, (time - this.lastTime) / 1000);
    this.lastTime = time;
    this.accumulator += delta;

    const input = this.input.read();
    this.gamepadStatus = input.gamepadStatus;

    while (this.accumulator >= FIXED_STEP_SECONDS) {
      this.update(input, FIXED_STEP_SECONDS);
      this.accumulator -= FIXED_STEP_SECONDS;
    }

    this.renderer.render({
      scene: this.scene,
      world: this.world,
      selectedCookbookIndex: this.selectedCookbookIndex,
      gamepadStatus: this.gamepadStatus,
    });
    if (this.statusElement) this.statusElement.textContent = this.world.message;
    this.rafId = requestAnimationFrame(this.frame);
  };

  private update(input: ReturnType<InputManager["read"]>, dt: number): void {
    if (this.scene === "title") {
      if (input.pressed.confirm) {
        this.world = createWorld(loadCookbook(), Date.now());
        this.scene = "play";
      }
      if (input.pressed.cancel) this.scene = "cookbook";
      return;
    }

    if (this.scene === "play") {
      const result = updateWorld(this.world, input, dt, this.rng);
      if (result.nextScene) {
        this.scene = result.nextScene;
        if (result.nextScene === "cooking") saveCookbook(this.world.discoveredRecipes);
      }
      return;
    }

    if (this.scene === "cooking") {
      if (input.pressed.confirm) this.scene = "play";
      if (input.pressed.cancel) this.scene = "cookbook";
      return;
    }

    if (this.scene === "cookbook") {
      if (input.pressed.moveUp) this.selectedCookbookIndex = Math.max(0, this.selectedCookbookIndex - 1);
      if (input.pressed.moveDown) this.selectedCookbookIndex = Math.min(recipes.length - 1, this.selectedCookbookIndex + 1);
      if (input.pressed.confirm) this.scene = "play";
      if (input.pressed.cancel) this.scene = "title";
      return;
    }

    if (this.scene === "gameOver" && input.pressed.confirm) {
      this.scene = "title";
    }
  }
}
