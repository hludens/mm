import * as PIXI from "pixi.js";

export interface ButtonStyle {
  width?: number;
  height?: number;
  bgColor?: number;
  hoverColor?: number;
  textColor?: number;
  fontSize?: number;
  radius?: number;
}

export class Button extends PIXI.Container {
  private bg: PIXI.Graphics;
  private label: PIXI.Text;
  private bgColor: number;
  private hoverColor: number;
  private btnWidth: number;
  private btnHeight: number;
  private btnRadius: number;
  private _enabled: boolean = true;

  public onClick: (() => void) | null = null;

  constructor(text: string, style: ButtonStyle = {}) {
    super();

    this.btnWidth = style.width || 220;
    this.btnHeight = style.height || 50;
    this.bgColor = style.bgColor || 0x16213e;
    this.hoverColor = style.hoverColor || 0x1a3a6e;
    this.btnRadius = style.radius || 8;

    this.bg = new PIXI.Graphics();
    this.drawBg(this.bgColor);
    this.addChild(this.bg);

    this.label = new PIXI.Text(text, {
      fontSize: style.fontSize || 18,
      fill: style.textColor || 0xffffff,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    this.label.anchor.set(0.5);
    this.label.x = this.btnWidth / 2;
    this.label.y = this.btnHeight / 2;
    this.addChild(this.label);

    this.interactive = true;
    this.buttonMode = true;
    this.on("pointerdown", () => {
      if (this._enabled && this.onClick) this.onClick();
    });
    this.on("pointerover", () => {
      if (this._enabled) this.drawBg(this.hoverColor);
    });
    this.on("pointerout", () => {
      this.drawBg(this._enabled ? this.bgColor : 0x333333);
    });
  }

  private drawBg(color: number): void {
    this.bg.clear();
    this.bg.beginFill(color);
    this.bg.drawRoundedRect(0, 0, this.btnWidth, this.btnHeight, this.btnRadius);
    this.bg.endFill();
  }

  set enabled(v: boolean) {
    this._enabled = v;
    this.alpha = v ? 1 : 0.4;
    this.interactive = v;
  }

  get enabled(): boolean {
    return this._enabled;
  }

  setText(text: string): void {
    this.label.text = text;
  }
}
