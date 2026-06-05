import * as PIXI from "pixi.js";
import { MetagameScreen, ScreenTransitionData } from "./MetagameScreen";
import { Button } from "./Button";
import { MissionIcon } from "./MissionIcon";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";
import { missionManager, MissionConfig } from "../../core/MissionManager";

const IMG_W = 1000;
const IMG_H = 700;

export class MainScreen extends MetagameScreen {
  private missionIcons: Map<string, MissionIcon> = new Map();
  private moneyText!: PIXI.Text;
  private archipelagoGroup: PIXI.Container;
  private missionNodes: MissionConfig[] = [];
  private mapBuilt: boolean = false;
  private bgSprite: PIXI.Sprite | null = null;

  private dragActive: boolean = false;
  private dragMoved: boolean = false;
  private dragStart: { x: number; y: number } = { x: 0, y: 0 };
  private groupStart: { x: number; y: number } = { x: 0, y: 0 };

  get id(): string {
    return "main";
  }

  constructor() {
    super();
    this.archipelagoGroup = new PIXI.Container();
    this.archipelagoGroup.interactive = true;
    this.setupDrag();
  }

  init(width: number, height: number): void {
    super.init(width, height);
    this.addChild(this.createBackground(0x0a1628));
    this.addChild(this.createTitle("АРХИПЕЛАГ", 18, 28));

    this.moneyText = new PIXI.Text("", {
      fontSize: 16,
      fill: 0xffd700,
      fontFamily: "Arial",
    });
    this.moneyText.x = width - 200;
    this.moneyText.y = 24;
    this.addChild(this.moneyText);

    this.addChild(this.archipelagoGroup);

    this.buildBottomButtons(width, height);
  }

  private setupDrag(): void {
    this.archipelagoGroup.on("pointerdown", (e: PIXI.InteractionEvent) => {
      // Игнорируем клики по дочерним интерактивным элементам (иконкам миссий)
      const target = e.target;
      if (target && target !== this.archipelagoGroup) return;
      this.dragActive = true;
      this.dragMoved = false;
      this.dragStart = e.data.getLocalPosition(this);
      this.groupStart = { x: this.archipelagoGroup.x, y: this.archipelagoGroup.y };
    });

    this.archipelagoGroup.on("pointermove", (e: PIXI.InteractionEvent) => {
      if (!this.dragActive) return;
      const pos = e.data.getLocalPosition(this);
      const dx = pos.x - this.dragStart.x;
      const dy = pos.y - this.dragStart.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        this.dragMoved = true;
      }
      this.archipelagoGroup.x = this.groupStart.x + dx;
      this.archipelagoGroup.y = this.groupStart.y + dy;
      this.clampGroupPosition();
    });

    this.archipelagoGroup.on("pointerup", () => {
      this.dragActive = false;
    });

    this.archipelagoGroup.on("pointerupoutside", () => {
      this.dragActive = false;
    });
  }

  private clampGroupPosition(): void {
    const sw = this.screenWidth;
    const sh = this.screenHeight;
    const maxX = 40;
    const minX = sw - IMG_W - 40;
    const maxY = 60;
    const minY = sh - IMG_H - 140;
    this.archipelagoGroup.x = Math.max(minX, Math.min(maxX, this.archipelagoGroup.x));
    this.archipelagoGroup.y = Math.max(minY, Math.min(maxY, this.archipelagoGroup.y));
  }

  private buildArchipelagoMap(): void {
    if (this.mapBuilt) return;
    const missions = missionManager.getAllMissions();
    if (missions.length === 0) return;

    this.mapBuilt = true;
    this.missionNodes = missions;

    // Фон — архипелаг
    this.bgSprite = new PIXI.Sprite(PIXI.Texture.from("assets/sprites/archipelago.png"));
    this.bgSprite.width = IMG_W;
    this.bgSprite.height = IMG_H;
    this.archipelagoGroup.addChild(this.bgSprite);

    // Центрируем группу
    this.archipelagoGroup.x = Math.floor((this.screenWidth - IMG_W) / 2);
    this.archipelagoGroup.y = Math.floor((this.screenHeight - IMG_H - 140) / 2) + 60;

    // Линии связей (parent → child)
    const missionMap = new Map(missions.map((m) => [m.id, m]));
    for (const mission of missions) {
      if (!mission.parent) continue;
      const parent = missionMap.get(mission.parent);
      if (!parent) continue;
      const line = new PIXI.Graphics();
      line.lineStyle(2, 0xffffff, 0.3);
      line.moveTo(parent.archipelagoX, parent.archipelagoY);
      line.lineTo(mission.archipelagoX, mission.archipelagoY);
      this.archipelagoGroup.addChild(line);
    }

    // Иконки миссий
    this.missionIcons.clear();
    for (const mission of missions) {
      const parentCompleted =
        !mission.parent ||
        metagameState.getMissionProgress(mission.parent).completed;
      const prog = metagameState.getMissionProgress(mission.id);
      const locked = !parentCompleted && !prog.completed;

      const icon = new MissionIcon(
        mission.id,
        0,
        mission.name,
        prog.rating,
        locked,
      );
      icon.x = mission.archipelagoX;
      icon.y = mission.archipelagoY;

      icon.interactive = true;
      icon.buttonMode = true;
      icon.on("pointerdown", () => {
        if (icon.locked) return;
        const manager = this.parent as ScreenManager;
        manager.showOverlay(ScreenManager.SCREENS.BRIEFING, {
          missionId: mission.id,
        });
      });

      this.missionIcons.set(mission.id, icon);
      this.archipelagoGroup.addChild(icon);
    }
  }

  private buildBottomButtons(width: number, height: number): void {
    const btns = [
      { label: "АЧИВМЕНТЫ", screen: ScreenManager.SCREENS.ACHIEVEMENTS, x: 80 },
      { label: "МАГАЗИН", screen: ScreenManager.SCREENS.SHOP, x: 80 + 200 },
      { label: "АПГРЕЙДЫ", screen: ScreenManager.SCREENS.UPGRADES, x: 80 + 400 },
    ];
    for (const b of btns) {
      const btn = new Button(b.label, {
        width: 180,
        height: 44,
        bgColor: 0x16213e,
        hoverColor: 0x1a3a6e,
        fontSize: 16,
      });
      btn.x = b.x;
      btn.y = height - 70;
      btn.onClick = () => {
        const manager = this.parent as ScreenManager;
        manager.showOverlay(b.screen);
      };
      this.addChild(btn);
    }
  }

  onShow(data?: ScreenTransitionData): void {
    this.moneyText.text = `${metagameState.data.money} GM`;
    if (!this.mapBuilt) {
      this.buildArchipelagoMap();
    }
    this.refreshMissionIcons();
  }

  private refreshMissionIcons(): void {
    for (const mission of this.missionNodes) {
      const icon = this.missionIcons.get(mission.id);
      if (!icon) continue;
      const prog = metagameState.getMissionProgress(mission.id);
      const parentCompleted =
        !mission.parent ||
        metagameState.getMissionProgress(mission.parent).completed;
      const locked = !parentCompleted && !prog.completed;
      icon.setRating(prog.rating);
      icon.setLocked(locked);
    }
  }
}
