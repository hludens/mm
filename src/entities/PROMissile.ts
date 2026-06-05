import * as PIXI from "pixi.js";
import { MapTile } from "./MapTile";
import { Missile } from "./Missile";
import { ParticleSystem } from "../utils/ParticleSystem";
import { SoundManager, Sound } from "../utils/SoundManager";
import { MISSILE_PHYSICS } from "../config/GameBalance";
import { TextureManager } from "../utils/TextureManager";

export type PRODetonateCallback = (
  x: number,
  y: number,
  blastRadius: number,
  effectiveness: number,
) => void;

export class PROMissile extends Missile {
  private targetPointX: number = 0;
  private targetPointY: number = 0;
  private effectiveness: number = 0;
  private blastRadiusMultiplier: number = 1;
  private onDetonate: PRODetonateCallback | null = null;

  constructor(
    startTile: MapTile,
    targetMissile: Missile,
    particleSystem: ParticleSystem,
    textureManager: TextureManager,
    radarLevel: number = 0,
    effectivenessBonus: number = 0,
    blastRadiusMultiplier: number = 1,
    onDetonate: PRODetonateCallback | null = null,
  ) {
    super(startTile, null, particleSystem, textureManager, false, "missilePRO");
    this.effectiveness = 0.5 + radarLevel * 0.05 + effectivenessBonus;
    this.blastRadiusMultiplier = blastRadiusMultiplier;
    this.onDetonate = onDetonate;
    this.calculateIntercept(targetMissile);
    (this as any).initialTimeToFly = this.timeToFly;
  }

  private calculateIntercept(targetMissile: Missile): void {
    if (!targetMissile) return;
    const startX = this.x;
    const startY = this.y;
    const G = MISSILE_PHYSICS.GRAVITY;
    const t = Math.floor(
      Math.min(targetMissile.timeToFly / 2, 6 / G),
    );
    this.timeToFly = t;

    this.targetPointX = targetMissile.x + targetMissile.dx * t;
    this.targetPointY =
      targetMissile.y +
      targetMissile.dy * t +
      (G * t * (t + 1)) / 2;

    this.dy =
      (this.targetPointY - startY - (G * t * (t + 1)) / 2) / t;
    this.dx = (this.targetPointX - startX) / t;
  }

  update(delta: number): boolean {
    this.timeToFly--;

    this.dy += MISSILE_PHYSICS.GRAVITY;
    this.x += this.dx;
    this.y += this.dy;
    this.rotation = Math.atan2(this.dy, this.dx) + Math.PI / 2;

    const dx = this.targetPointX - this.x;
    const dy = this.targetPointY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const blastRadius = MISSILE_PHYSICS.RANDOM_OFFSET * 1.1 * this.blastRadiusMultiplier;

    if (distance < blastRadius) {
      SoundManager.play(Sound.HIT);
      const worldPos = this.toGlobal(new PIXI.Point(0, 0));
      if (this.onDetonate) {
        this.onDetonate(worldPos.x, worldPos.y, blastRadius, this.effectiveness);
      }
      this.destroyProjectile();
      return true;
    }

    if (this.timeToFly <= 0) {
      this.destroyProjectile();
      return true;
    }

    return false;
  }

  destroyProjectile(): void {
    const worldPos = this.toGlobal(new PIXI.Point(0, 0));
    this.particleSystem.addPROIntercept(worldPos.x, worldPos.y);
    this.parent?.removeChild(this);
    this.sprite.destroy();
  }
}
