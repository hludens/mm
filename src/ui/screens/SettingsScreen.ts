import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";
import { SoundManager } from "../../utils/SoundManager";

class Slider extends PIXI.Container {
  private track!: PIXI.Graphics;
  private fill!: PIXI.Graphics;
  private thumb!: PIXI.Graphics;
  private labelText!: PIXI.Text;
  private valueText!: PIXI.Text;
  private _value: number = 0.5;
  private dragging: boolean = false;

  constructor(label: string, initial: number) {
    super();
    this._value = initial;

    this.labelText = new PIXI.Text(label, {
      fontSize: 16,
      fill: 0xcccccc,
      fontFamily: "Arial",
    });
    this.labelText.x = 0;
    this.labelText.y = 8;
    this.addChild(this.labelText);

    const trackWidth = 200;
    const trackX = 160;

    this.track = new PIXI.Graphics();
    this.track.beginFill(0x333333);
    this.track.drawRect(trackX, 10, trackWidth, 8);
    this.track.endFill();
    this.addChild(this.track);

    this.fill = new PIXI.Graphics();
    this.drawFill();
    this.addChild(this.fill);

    this.thumb = new PIXI.Graphics();
    this.thumb.beginFill(0x4488ff);
    this.thumb.drawCircle(0, 0, 10);
    this.thumb.endFill();
    this.thumb.y = 14;
    this.updateThumbX();
    this.addChild(this.thumb);

    this.valueText = new PIXI.Text(Math.round(initial * 100) + "%", {
      fontSize: 14,
      fill: 0xaaaaaa,
      fontFamily: "Arial",
    });
    this.valueText.x = trackX + trackWidth + 15;
    this.valueText.y = 8;
    this.addChild(this.valueText);

    this.interactive = true;
    this.on("pointerdown", (e: PIXI.InteractionEvent) => {
      this.dragging = true;
      this.updateFromEvent(e);
    });
    this.on("pointermove", (e: PIXI.InteractionEvent) => {
      if (this.dragging) this.updateFromEvent(e);
    });
    this.on("pointerup", () => { this.dragging = false; });
    this.on("pointerupoutside", () => { this.dragging = false; });
  }

  public onChange: ((v: number) => void) | null = null;

  private updateFromEvent(e: PIXI.InteractionEvent): void {
    const local = e.data.getLocalPosition(this);
    const trackX = 160;
    const trackWidth = 200;
    const v = Math.max(0, Math.min(1, (local.x - trackX) / trackWidth));
    this.value = v;
  }

  private drawFill(): void {
    const trackX = 160;
    this.fill.clear();
    this.fill.beginFill(0x4488ff, 0.6);
    this.fill.drawRect(trackX, 10, 200 * this._value, 8);
    this.fill.endFill();
  }

  private updateThumbX(): void {
    this.thumb.x = 160 + 200 * this._value;
  }

  set value(v: number) {
    this._value = Math.max(0, Math.min(1, v));
    this.drawFill();
    this.updateThumbX();
    this.valueText.text = Math.round(v * 100) + "%";
    if (this.onChange) this.onChange(v);
  }

  get value(): number {
    return this._value;
  }
}

export class SettingsScreen extends MetagameScreen {
  private soundSlider!: Slider;
  private musicSlider!: Slider;

  get id(): string {
    return "settings";
  }

  init(width: number, height: number): void {
    super.init(width, height);

    const overlay = new PIXI.Graphics();
    overlay.beginFill(0x000000, 0.5);
    overlay.drawRect(0, 0, width, height);
    overlay.endFill();
    this.addChild(overlay);

    const panel = new PIXI.Graphics();
    panel.beginFill(0x0a0a1a, 0.95);
    panel.drawRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 12);
    panel.endFill();
    panel.lineStyle(2, 0x0f3460);
    panel.drawRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 12);
    this.addChild(panel);

    this.addChild(this.createTitle("НАСТРОЙКИ", height / 2 - 130, 24));

    this.soundSlider = new Slider("Звук", metagameState.data.settings.soundVolume);
    this.soundSlider.x = width / 2 - 200 + 40;
    this.soundSlider.y = height / 2 - 70;
    this.soundSlider.onChange = (v) => {
      metagameState.setSoundVolume(v);
      SoundManager.setVolume(v);
    };
    this.addChild(this.soundSlider);

    this.musicSlider = new Slider("Музыка", metagameState.data.settings.musicVolume);
    this.musicSlider.x = width / 2 - 200 + 40;
    this.musicSlider.y = height / 2 - 20;
    this.musicSlider.onChange = (v) => {
      metagameState.setMusicVolume(v);
    };
    this.addChild(this.musicSlider);

    const closeBtn = new Button("ЗАКРЫТЬ", {
      width: 160,
      height: 44,
      fontSize: 16,
    });
    closeBtn.x = width / 2 - 80;
    closeBtn.y = height / 2 + 80;
    closeBtn.onClick = () => {
      (this.parent as ScreenManager).hideOverlay();
    };
    this.addChild(closeBtn);
  }
}
