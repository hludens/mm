import * as PIXI from "pixi.js";
import { MissionRating } from "./MetagameState";

export class MissionIcon extends PIXI.Container {
  private bg: PIXI.Graphics;
  private nameText: PIXI.Text;
  private ratingSprite: PIXI.Text;
  private numberText: PIXI.Text;

  constructor(
    public missionId: string,
    public missionNumber: number,
    public missionName: string,
    public rating: MissionRating,
    public locked: boolean,
  ) {
    super();

    this.bg = new PIXI.Graphics();
    this.drawBg();
    this.addChild(this.bg);

    this.numberText = new PIXI.Text(missionNumber > 0 ? `M${missionNumber}` : "", {
      fontSize: 14,
      fill: 0xcccccc,
      fontFamily: "Arial",
    });
    this.numberText.anchor.set(0.5, 0);
    this.numberText.x = 60;
    this.numberText.y = 8;
    this.addChild(this.numberText);

    this.nameText = new PIXI.Text(missionName, {
      fontSize: 13,
      fill: locked ? 0x666666 : 0xffffff,
      fontFamily: "Arial",
    });
    this.nameText.anchor.set(0.5, 0);
    this.nameText.x = 60;
    this.nameText.y = 28;
    this.addChild(this.nameText);

    this.ratingSprite = new PIXI.Text(this.getRatingSymbol(), {
      fontSize: 20,
      fill: this.getRatingColor(),
      fontFamily: "Arial",
    });
    this.ratingSprite.anchor.set(0.5);
    this.ratingSprite.x = 20;
    this.ratingSprite.y = 30;
    this.addChild(this.ratingSprite);
  }

  private drawBg(): void {
    this.bg.clear();
    const color = this.locked ? 0x1a1a2e : 0x16213e;
    const border = this.locked ? 0x333333 : 0x0f3460;
    this.bg.lineStyle(2, border);
    this.bg.beginFill(color, 0.9);
    this.bg.drawRoundedRect(0, 0, 120, 60, 6);
    this.bg.endFill();
  }

  private getRatingSymbol(): string {
    if (this.locked) return "?";
    const symbols: Record<MissionRating, string> = { none: "●", bronze: "◆", silver: "★", gold: "★" };
    return symbols[this.rating] || "●";
  }

  private getRatingColor(): number {
    if (this.locked) return 0x444444;
    const colors: Record<MissionRating, number> = { none: 0x666666, bronze: 0xcd7f32, silver: 0xc0c0c0, gold: 0xffd700 };
    return colors[this.rating] || 0x666666;
  }

  setRating(rating: MissionRating): void {
    this.rating = rating;
    this.ratingSprite.text = this.getRatingSymbol();
    this.ratingSprite.style.fill = this.getRatingColor();
  }

  setLocked(locked: boolean): void {
    this.locked = locked;
    this.drawBg();
    this.nameText.style.fill = locked ? 0x666666 : 0xffffff;
  }
}
