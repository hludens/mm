import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";

export class LoadingScreen extends MetagameScreen {
  private progressBar!: PIXI.Graphics;
  private progressFill!: PIXI.Graphics;
  private statusText!: PIXI.Text;
  private _progress: number = 0;

  get id(): string {
    return "loading";
  }

  init(width: number, height: number): void {
    super.init(width, height);
    this.addChild(this.createBackground(0x0a0a1a));

    const title = new PIXI.Text("ВОЙНА ОСТРОВОВ", {
      fontSize: 42,
      fill: 0xffd700,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    title.anchor.set(0.5);
    title.x = width / 2;
    title.y = height / 2 - 60;
    this.addChild(title);

    const barWidth = 300;
    const barHeight = 20;
    const barX = (width - barWidth) / 2;
    const barY = height / 2 + 20;

    this.progressBar = new PIXI.Graphics();
    this.progressBar.lineStyle(2, 0x0f3460);
    this.progressBar.beginFill(0x1a1a2e);
    this.progressBar.drawRect(barX, barY, barWidth, barHeight);
    this.progressBar.endFill();
    this.addChild(this.progressBar);

    this.progressFill = new PIXI.Graphics();
    this.addChild(this.progressFill);

    this.statusText = new PIXI.Text("Загрузка...", {
      fontSize: 14,
      fill: 0x888888,
      fontFamily: "Arial",
    });
    this.statusText.anchor.set(0.5);
    this.statusText.x = width / 2;
    this.statusText.y = barY + barHeight + 15;
    this.addChild(this.statusText);

    this.visible = false;
  }

  setProgress(value: number, status?: string): void {
    this._progress = Math.max(0, Math.min(100, value));
    const barWidth = 300;
    const barHeight = 20;
    const barX = (this.screenWidth - barWidth) / 2;
    const barY = this.screenHeight / 2 + 20;

    this.progressFill.clear();
    this.progressFill.beginFill(0x4488ff);
    this.progressFill.drawRect(barX + 2, barY + 2, (barWidth - 4) * (this._progress / 100), barHeight - 4);
    this.progressFill.endFill();

    if (status) {
      this.statusText.text = status;
    }
  }

  getProgress(): number {
    return this._progress;
  }
}
