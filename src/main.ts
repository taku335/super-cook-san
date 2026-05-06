import "./styles/main.css";
import { GameApp } from "./scenes/gameApp";
import { validateData } from "./game/data";

validateData();

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("Game canvas is missing");

const app = new GameApp(canvas, document.querySelector("#status"));
app.start();

window.addEventListener("beforeunload", () => app.destroy());
