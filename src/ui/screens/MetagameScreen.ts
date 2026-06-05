import * as PIXI from "pixi.js";

export interface ScreenTransitionData {
  [key: string]: unknown;
}

export abstract class MetagameScreen extends PIXI.Container {
  protected screenWidth: number = 0;
  protected screenHeight: number = 0;
  protected initialized: boolean = false;

  abstract get id(): string;

  init(width: number, height: number): void {
    this.screenWidth = width;
    this.screenHeight = height;
    this.initialized = true;
  }

  onResize(width: number, height: number): void {
    this.screenWidth = width;
    this.screenHeight = height;
  }

  onShow(data?: ScreenTransitionData): void {
  }

  onHide(): void {
  }

  update(_delta: number): void {
  }

  protected createBackground(color: number = 0x0a0a1a): PIXI.Graphics {
    const bg = new PIXI.Graphics();
    bg.beginFill(color);
    bg.drawRect(0, 0, this.screenWidth, this.screenHeight);
    bg.endFill();
    return bg;
  }

  protected createTitle(text: string, y: number, size: number = 32): PIXI.Text {
    const t = new PIXI.Text(text, {
      fontSize: size,
      fill: 0xffd700,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    t.anchor.set(0.5, 0);
    t.x = this.screenWidth / 2;
    t.y = y;
    return t;
  }
}
