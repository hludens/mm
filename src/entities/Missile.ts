import * as PIXI from "pixi.js";
import { MapTile } from "./MapTile";
import { ParticleSystem } from "../utils/ParticleSystem";
import { SoundManager, Sound } from "../utils/SoundManager";
import { MISSILE_PHYSICS, ECONOMY } from "../config/GameBalance";
import { GameEvents, globalEvents } from "../utils/EventEmitter";
import { TextureManager } from "../utils/TextureManager";

export class Missile extends PIXI.Container {
  public target: MapTile | null;
  public dx: number = 0;
  public dy: number = 0;
  public timeToFly: number = 0;
  public readonly initialTimeToFly: number = 0;
  public readonly isEnemy: boolean;
  public alarmLinesCrossed: number = 0;

  protected readonly sprite: PIXI.Sprite;
  protected readonly particleSystem: ParticleSystem;
  protected readonly textureManager: TextureManager;
  protected readonly startTile: MapTile;
  protected damage: number = 0;
  protected targetGlobalX: number = 0;
  protected targetGlobalY: number = 0;
  private readonly fuelCount: number = 0;

  constructor(
    startTile: MapTile,
    target: MapTile | null,
    particleSystem: ParticleSystem,
    textureManager: TextureManager,
    isEnemy: boolean = false,
    textureKey: string = "missile",
    fuelCount: number = 0,
    public silent: boolean = false,
  ) {
    super();
    this.startTile = startTile;
    this.target = target;
    this.particleSystem = particleSystem;
    this.textureManager = textureManager;
    this.isEnemy = isEnemy;
    this.fuelCount = fuelCount;

    const texture = this.textureManager.getTexture(textureKey);
    this.sprite = new PIXI.Sprite(texture || PIXI.Texture.EMPTY);
    this.sprite.anchor.set(0.5);
    this.addChild(this.sprite);

    // Глобальные координаты (ракета на gameContainer без смещения)
    const startGlobal = startTile.toGlobal(new PIXI.Point(0, 0));
    this.x = startGlobal.x;
    this.y = startGlobal.y;

    if (target) {
      const t = target.toGlobal(new PIXI.Point(0, 0));
      this.targetGlobalX = t.x;
      this.targetGlobalY = t.y;
    }

    this.calculateFlight();
    (this as any).initialTimeToFly = this.timeToFly;
  }

  update(_delta: number): boolean {
    this.timeToFly--;

    if (
      this.timeToFly % MISSILE_PHYSICS.TRAIL_SPAWN_INTERVAL === 0 &&
      this.timeToFly > 10
    ) {
      // Конвертируем в мировые координаты (для ParticleSystem на gameContainer)
      const worldPos = this.toGlobal(new PIXI.Point(0, 0));
      this.particleSystem.addSmoke(worldPos.x, worldPos.y, this.rotation);
    }

    this.dy += MISSILE_PHYSICS.GRAVITY;
    this.x += this.dx;
    this.y += this.dy;
    this.rotation = Math.atan2(this.dy, this.dx) + Math.PI / 2;

    if (this.timeToFly <= 0) {
      this.hitTarget();
      return true;
    }

    return false;
  }

  protected calculateFlight(): void {
    if (!this.target) return;
    // Глобальные координаты
    const startX = this.x;
    const startY = this.y;
    const targetX = this.targetGlobalX;
    const targetY = this.targetGlobalY;

    const peakHeight =
      Math.random() *
        (MISSILE_PHYSICS.MAX_PEAK_HEIGHT - MISSILE_PHYSICS.MIN_PEAK_HEIGHT) +
      MISSILE_PHYSICS.MIN_PEAK_HEIGHT;

    const t1 = Math.sqrt(((startY - peakHeight) * 2) / MISSILE_PHYSICS.GRAVITY);
    const t2 = Math.sqrt(
      ((targetY - peakHeight) * 2) / MISSILE_PHYSICS.GRAVITY,
    );

    this.timeToFly = Math.floor(t1 + t2);
    this.dy = -MISSILE_PHYSICS.GRAVITY * t1;
    this.dx = (targetX - startX) / (t1 + t2);

    this.damage =
      MISSILE_PHYSICS.BASE_DAMAGE +
      this.fuelCount * ECONOMY.MISSILE_DAMAGE_BONUS_PER_REACTOR;

    if (!this.silent) {
      SoundManager.play(Sound.MISSILE_LAUNCH);
    }
  }

  private hitTarget(): void {
    SoundManager.play(Sound.MISSILE_EXPLOSION);
    const worldPos = this.toGlobal(new PIXI.Point(0, 0));
    this.particleSystem.addMissileExplosion(worldPos.x, worldPos.y);

    globalEvents.emit(GameEvents.MISSILE_HIT, {
      target: this.target,
      damage: this.damage,
      x: this.x,
      y: this.y,
    });

    this.destroyProjectile();
  }

  destroyProjectile(): void {
    this.parent?.removeChild(this);
    this.sprite.destroy();
  }
}
