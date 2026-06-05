import * as PIXI from "pixi.js";
import { MetagameScreen, ScreenTransitionData } from "./MetagameScreen";
import { LoadingScreen } from "./LoadingScreen";
import { StartScreen } from "./StartScreen";
import { MainScreen } from "./MainScreen";
import { BriefingScreen } from "./BriefingScreen";
import { SettingsScreen } from "./SettingsScreen";
import { AchievementsScreen } from "./AchievementsScreen";
import { VictoryDefeatScreen } from "./VictoryDefeatScreen";
import { ShopScreen } from "./ShopScreen";
import { UpgradesScreen } from "./UpgradesScreen";

export class ScreenManager extends PIXI.Container {
  private screens: Map<string, MetagameScreen> = new Map();
  private current: MetagameScreen | null = null;
  private overlay: MetagameScreen | null = null;

  private baseWidth: number = 1280;
  private baseHeight: number = 720;

  static readonly SCREENS = {
    LOADING: "loading",
    START: "start",
    MAIN: "main",
    BRIEFING: "briefing",
    SETTINGS: "settings",
    ACHIEVEMENTS: "achievements",
    VICTORY_DEFEAT: "victory_defeat",
    SHOP: "shop",
    UPGRADES: "upgrades",
  } as const;

  public onStartMission: ((missionId: string) => void) | null = null;

  constructor() {
    super();
    this.registerScreens();
  }

  private registerScreens(): void {
    const screenList: MetagameScreen[] = [
      new LoadingScreen(),
      new StartScreen(),
      new MainScreen(),
      new BriefingScreen(),
      new SettingsScreen(),
      new AchievementsScreen(),
      new VictoryDefeatScreen(),
      new ShopScreen(),
      new UpgradesScreen(),
    ];
    for (const s of screenList) {
      this.screens.set(s.id, s);
    }
  }

  init(width: number, height: number): void {
    this.baseWidth = width;
    this.baseHeight = height;
    for (const s of this.screens.values()) {
      s.init(width, height);
    }
  }

  show(screenId: string, data?: ScreenTransitionData): void {
    const screen = this.screens.get(screenId);
    if (!screen) return;

    if (this.current) {
      this.current.onHide();
      this.removeChild(this.current);
    }
    this.current = screen;
    this.addChild(screen);
    screen.onShow(data);
  }

  showOverlay(screenId: string, data?: ScreenTransitionData): void {
    const screen = this.screens.get(screenId);
    if (!screen) return;

    if (this.overlay) {
      this.overlay.onHide();
      this.removeChild(this.overlay);
    }
    this.overlay = screen;
    this.addChild(screen);
    screen.onShow(data);
  }

  hideOverlay(): void {
    if (this.overlay) {
      this.overlay.onHide();
      this.removeChild(this.overlay);
      this.overlay = null;
    }
  }

  getScreen<T extends MetagameScreen>(id: string): T | undefined {
    return this.screens.get(id) as T | undefined;
  }

  onResize(width: number, height: number): void {
    const scale = Math.min(width / this.baseWidth, height / this.baseHeight);
    this.scale.set(scale);
    this.x = (width - this.baseWidth * scale) / 2;
    this.y = (height - this.baseHeight * scale) / 2;

    for (const s of this.screens.values()) {
      s.onResize(this.baseWidth, this.baseHeight);
    }
  }

  update(delta: number): void {
    if (this.current) this.current.update(delta);
    if (this.overlay) this.overlay.update(delta);
  }
}
