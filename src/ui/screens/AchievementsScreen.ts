import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";
import { Button } from "./Button";
import { AchievementIcon } from "./AchievementIcon";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";

export class AchievementsScreen extends MetagameScreen {
  private icons: AchievementIcon[] = [];
  private scrollY: number = 0;
  private maxScroll: number = 0;
  private dragging: boolean = false;
  private lastY: number = 0;

  get id(): string {
    return "achievements";
  }

  init(width: number, height: number): void {
    super.init(width, height);

    const overlay = new PIXI.Graphics();
    overlay.beginFill(0x000000, 0.7);
    overlay.drawRect(0, 0, width, height);
    overlay.endFill();
    this.addChild(overlay);

    const panel = new PIXI.Graphics();
    panel.beginFill(0x0a0a1a, 0.95);
    panel.drawRoundedRect(40, 40, width - 80, height - 80, 12);
    panel.endFill();
    panel.lineStyle(2, 0x0f3460);
    panel.drawRoundedRect(40, 40, width - 80, height - 80, 12);
    this.addChild(panel);

    const title = new PIXI.Text("АЧИВМЕНТЫ", {
      fontSize: 26,
      fill: 0xffd700,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    title.x = 70;
    title.y = 60;
    this.addChild(title);

    const mask = new PIXI.Graphics();
    mask.beginFill(0xffffff);
    mask.drawRect(70, 100, width - 140, height - 180);
    mask.endFill();
    this.addChild(mask);

    const content = new PIXI.Container();
    content.mask = mask;

    const defs = metagameState.achievementDefs;
    const startX = 70;
    const startY = 100;
    const perRow = 2;
    const itemW = 280;
    const itemH = 75;

    defs.forEach((def, idx) => {
      const prog = metagameState.getAchievementProgress(def.id);
      const icon = new AchievementIcon(
        def.id,
        def.name,
        def.description,
        prog.current,
        def.maxProgress,
        prog.unlocked,
      );
      const col = idx % perRow;
      const row = Math.floor(idx / perRow);
      icon.x = startX + col * itemW;
      icon.y = startY + row * itemH;
      content.addChild(icon);
      this.icons.push(icon);
    });

    const totalRows = Math.ceil(defs.length / perRow);
    const contentHeight = totalRows * itemH;
    const viewHeight = height - 180;
    this.maxScroll = Math.max(0, contentHeight - viewHeight);

    this.addChild(content);

    content.interactive = true;
    content.on("pointerdown", (e: PIXI.InteractionEvent) => {
      this.dragging = true;
      this.lastY = e.data.getLocalPosition(content).y;
    });
    content.on("pointermove", (e: PIXI.InteractionEvent) => {
      if (!this.dragging) return;
      const pos = e.data.getLocalPosition(content);
      const dy = pos.y - this.lastY;
      this.scrollY = Math.max(0, Math.min(this.maxScroll, this.scrollY - dy));
      content.y = -this.scrollY;
      this.lastY = pos.y;
    });
    content.on("pointerup", () => { this.dragging = false; });
    content.on("pointerupoutside", () => { this.dragging = false; });

    const closeBtn = new Button("ЗАКРЫТЬ", {
      width: 160,
      height: 40,
      fontSize: 16,
    });
    closeBtn.x = width / 2 - 80;
    closeBtn.y = height - 70;
    closeBtn.onClick = () => {
      (this.parent as ScreenManager).hideOverlay();
    };
    this.addChild(closeBtn);
  }

  onShow(): void {
    const defs = metagameState.achievementDefs;
    defs.forEach((def, idx) => {
      const prog = metagameState.getAchievementProgress(def.id);
      if (this.icons[idx]) {
        this.icons[idx].updateProgress(prog.current, prog.unlocked);
      }
    });
  }
}
