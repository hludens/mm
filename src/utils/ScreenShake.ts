import * as PIXI from "pixi.js";

export class ScreenShake {
  private intensity: number = 0;
  private duration: number = 0;
  private elapsed: number = 0;
  private target: PIXI.Container | null = null;
  private origX: number = 0;
  private origY: number = 0;

  shake(intensity: number, duration: number, target: PIXI.Container): void {
    this.intensity = intensity;
    this.duration = duration;
    this.elapsed = 0;
    this.target = target;
    this.origX = target.x;
    this.origY = target.y;
  }

  update(delta: number): void {
    if (!this.target || this.elapsed >= this.duration) {
      if (this.target) {
        this.target.x = this.origX;
        this.target.y = this.origY;
        this.target = null;
      }
      return;
    }
    this.elapsed += delta;
    const decay = 1 - this.elapsed / this.duration;
    const currentIntensity = this.intensity * decay;
    this.target.x = this.origX + (Math.random() - 0.5) * currentIntensity * 2;
    this.target.y = this.origY + (Math.random() - 0.5) * currentIntensity * 2;
  }
}
