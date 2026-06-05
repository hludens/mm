import * as PIXI from "pixi.js";
import { Game } from "./core/Game";
import { ScreenManager } from "./ui/screens/ScreenManager";
import { LoadingScreen } from "./ui/screens/LoadingScreen";
import { metagameState } from "./ui/screens/MetagameState";
import { VictoryDefeatScreen, GameResult } from "./ui/screens/VictoryDefeatScreen";
import { textureManager } from "./utils/TextureManager";

PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST;
PIXI.settings.ROUND_PIXELS = true;

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;

async function initGame(): Promise<void> {
  const app = new PIXI.Application({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: 0x0a0a1a,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
    resizeTo: window,
  });

  document.body.appendChild(app.view as unknown as HTMLCanvasElement);

  metagameState.load();

  const screenManager = new ScreenManager();
  screenManager.init(BASE_WIDTH, BASE_HEIGHT);
  screenManager.onResize(window.innerWidth, window.innerHeight);
  app.stage.addChild(screenManager);

  let game: Game | null = null;

  screenManager.show(ScreenManager.SCREENS.LOADING);

  const loadingScreen = screenManager.getScreen<LoadingScreen>(ScreenManager.SCREENS.LOADING);
  if (loadingScreen) loadingScreen.visible = true;

  const updateProgress = (pct: number, msg: string) => {
    if (loadingScreen) loadingScreen.setProgress(pct, msg);
  };

  try {
    updateProgress(5, "Загрузка текстур зданий...");
    await textureManager.loadAtlas("buildings", "assets/sprites/buildings/buildings_sheet64").catch(() => {});

    updateProgress(25, "Загрузка тайлов карты...");
    await textureManager.loadTextures({
      tile_0: "tiles/deep_sea.png",
      tile_1: "tiles/shelf.png",
      tile_2: "tiles/plain.png",
      tile_3: "tiles/hills.png",
    }).catch(() => {});

    updateProgress(40, "Загрузка эффектов...");
    await Promise.all([
      textureManager.loadAnimateAtlas("boomPRO", "assets/sprites/effects/boomPRO").catch(() => {}),
      textureManager.loadAnimateAtlas("boomMiss", "assets/sprites/effects/boomMiss").catch(() => {}),
      textureManager.loadAnimateAtlas("smokeStart", "assets/sprites/effects/smokeStart").catch(() => {}),
      textureManager.loadAnimateAtlas("explosion", "assets/sprites/effects/explosion").catch(() => {}),
    ]);

    updateProgress(50, "Загрузка спрайтов вертолёта...");
    await textureManager.loadAtlas("heli", "assets/sprites/heli").catch(() => {});

    updateProgress(55, "Загрузка заглушек...");
    await textureManager.loadTextures({
      missile: "placeholders/missile.png",
      missilePRO: "placeholders/missilePRO.png",
      helicopter: "placeholders/helicopter.png",
      spark: "placeholders/spark.png",
      selection: "placeholders/selection.png",
    }).catch(() => {});

    updateProgress(70, "Загрузка миссий...");
    const { missionManager } = await import("./core/MissionManager");
    await missionManager.loadMissions();

    updateProgress(85, "Подготовка...");
    await new Promise((r) => setTimeout(r, 200));
  } catch (e) {
    console.warn("Non-critical loading error:", e);
  }

  updateProgress(100, "Готово!");
  await new Promise((r) => setTimeout(r, 300));

  if (loadingScreen) loadingScreen.visible = false;

  screenManager.onStartMission = (missionId: string) => startMission(missionId);
  screenManager.show(ScreenManager.SCREENS.START);

  function startMission(missionId: string): void {
    if (game) {
      game.cleanup();
      game = null;
    }

    screenManager.visible = false;

    game = new Game(app);
    game.initGame(missionId);
    game.resize(window.innerWidth, window.innerHeight);
    game.callbacks = {
      onGameEnd: (result: GameResult) => {
        if (game) {
          game.cleanup();
          game = null;
        }
        screenManager.visible = true;
        screenManager.show(ScreenManager.SCREENS.VICTORY_DEFEAT, result);
      },
    };
    game.start();
  }

  app.ticker.add((delta) => {
    screenManager.update(delta);
    if (game) game.update(delta);
  });

  window.addEventListener("resize", () => {
    screenManager.onResize(window.innerWidth, window.innerHeight);
    if (game) game.resize(window.innerWidth, window.innerHeight);
  });
}

window.addEventListener("load", initGame);
