import * as PIXI from "pixi.js";

export class AchievementIcon extends PIXI.Container {
  private bg: PIXI.Graphics;
  private iconText: PIXI.Text;
  private nameText: PIXI.Text;
  private descText: PIXI.Text;
  private barBg: PIXI.Graphics;
  private barFill: PIXI.Graphics;
  private progressText: PIXI.Text;

  constructor(
    public achievementId: string,
    public achievementName: string,
    public description: string,
    public current: number,
    public max: number,
    public unlocked: boolean,
  ) {
    super();

    this.bg = new PIXI.Graphics();
    this.drawBg();
    this.addChild(this.bg);

    this.iconText = new PIXI.Text(unlocked ? "★" : "○", {
      fontSize: 28,
      fill: unlocked ? 0xffd700 : 0x555555,
      fontFamily: "Arial",
    });
    this.iconText.anchor.set(0.5);
    this.iconText.x = 30;
    this.iconText.y = 35;
    this.addChild(this.iconText);

    this.nameText = new PIXI.Text(achievementName, {
      fontSize: 15,
      fill: unlocked ? 0xffd700 : 0xaaaaaa,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    this.nameText.x = 55;
    this.nameText.y = 10;
    this.addChild(this.nameText);

    this.descText = new PIXI.Text(description, {
      fontSize: 11,
      fill: 0x888888,
      fontFamily: "Arial",
    });
    this.descText.x = 55;
    this.descText.y = 32;
    this.addChild(this.descText);

    this.barBg = new PIXI.Graphics();
    this.barBg.beginFill(0x333333);
    this.barBg.drawRect(55, 52, 160, 8);
    this.barBg.endFill();
    this.addChild(this.barBg);

    this.barFill = new PIXI.Graphics();
    this.drawFill();
    this.addChild(this.barFill);

    this.progressText = new PIXI.Text(unlocked ? "✓" : `${current}/${max}`, {
      fontSize: 10,
      fill: unlocked ? 0x33ff33 : 0x999999,
      fontFamily: "Arial",
    });
    this.progressText.x = 220;
    this.progressText.y = 50;
    this.addChild(this.progressText);
  }

  private drawBg(): void {
    this.bg.clear();
    const color = this.unlocked ? 0x1a2e1a : 0x16213e;
    const border = this.unlocked ? 0x33aa33 : 0x0f3460;
    this.bg.lineStyle(1, border);
    this.bg.beginFill(color, 0.8);
    this.bg.drawRoundedRect(0, 0, 260, 65, 6);
    this.bg.endFill();
  }

  private drawFill(): void {
    this.barFill.clear();
    const pct = this.max > 0 ? Math.min(this.current / this.max, 1) : 0;
    const color = this.unlocked ? 0x33ff33 : 0x4488ff;
    this.barFill.beginFill(color);
    this.barFill.drawRect(55, 52, 160 * pct, 8);
    this.barFill.endFill();
  }

  updateProgress(current: number, unlocked: boolean): void {
    this.current = current;
    this.unlocked = unlocked;
    this.drawBg();
    this.drawFill();
    this.iconText.text = unlocked ? "★" : "○";
    this.iconText.style.fill = unlocked ? 0xffd700 : 0x555555;
    this.nameText.style.fill = unlocked ? 0xffd700 : 0xaaaaaa;
    this.progressText.text = unlocked ? "✓" : `${current}/${this.max}`;
    this.progressText.style.fill = unlocked ? 0x33ff33 : 0x999999;
  }
}
