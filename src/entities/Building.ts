/**
 * Здание на карте
 * Использует TextureManager для получения спрайтов из атласа
 */
import * as PIXI from "pixi.js";
import {
  BuildingType,
  TileState,
  BUILDING_CONFIGS,
  BuildingConfig,
} from "../config/Constants";
import { MapTile } from "./MapTile";
import { ProgressBar } from "../ui/ProgressBar";
import { SoundManager, Sound } from "../utils/SoundManager";
import { MISC } from "../config/GameBalance";
import { textureManager, TextureManager } from "../utils/TextureManager";
import { GameEvents, globalEvents } from "../utils/EventEmitter";

const BUILDING_ADVANCED_HP_MULTIPLIER = 1.2;
const BUILDING_UPGRADE_COST_MULTIPLIER = 2;

/** Типы зданий, за которые маскируется KAMUFLAZH */
const KAMUFLAZH_DISGUISES: BuildingType[] = [
  BuildingType.LANCHER,
  BuildingType.VPP,
  BuildingType.BASE,
  BuildingType.BUILD,
  BuildingType.MONEY,
  BuildingType.FUEL,
];

export class Building extends PIXI.Container {
  public tile: MapTile | null = null;
  public live: number = 0;
  public maxLive: number = 0;
  public state: TileState = TileState.BUILD;
  public isAdvanced: boolean = false;
  public buildSpeed: number = 0;
  // Прогресс строительства/апгрейда (0-100)
  public buildProgress: number = 0;
  // Прогресс перезарядки (0-100)
  public reloadProgress: number = 0;
  /** Для VPP: true = перезарядка не запущена автоматически, нужна ручная оплата */
  public reloadPaused: boolean = false;
  /** Цель перемещения для подводных лодок */
  public relocateTarget: { x: number; y: number } | null = null;
  private readonly sprite: PIXI.Sprite;
  private upgradeIndicator: PIXI.Graphics | null = null;
  private progressBar: ProgressBar;
  private currentFrame: number = 2;
  /** Для KAMUFLAZH: в какой тип здания маскируемся */
  public readonly disguiseType: BuildingType;
  private camoLabel: PIXI.Text | null = null;

  constructor(
    public readonly buildingType: BuildingType,
    public readonly config: BuildingConfig,
  ) {
    super();
    this.live = 0;
    this.maxLive = config.live;
    this.buildSpeed = config.buildSpeed;

    this.sprite = new PIXI.Sprite();
    this.sprite.anchor.set(0.5, 0.5);
    this.addChild(this.sprite);

    // KAMUFLAZH: выбираем случайную маскировку
    if (this.buildingType === BuildingType.KAMUFLAZH) {
      this.disguiseType =
        KAMUFLAZH_DISGUISES[
          Math.floor(Math.random() * KAMUFLAZH_DISGUISES.length)
        ];
    } else {
      this.disguiseType = this.buildingType;
    }

    this.upgradeIndicator = new PIXI.Graphics();
    this.upgradeIndicator.beginFill(0x00ff88, 0.6);
    this.upgradeIndicator.drawCircle(0, -20, 6);
    this.upgradeIndicator.endFill();
    this.upgradeIndicator.visible = false;
    this.addChild(this.upgradeIndicator);

    this.progressBar = new ProgressBar(30, 4);
    this.progressBar.y = -35;
    this.progressBar.visible = false;
    this.addChild(this.progressBar);
  }

  setTexture(textureOrManager: TextureManager): void {
    const textureKey = this.getTextureKey(this.currentFrame);
    const texture = textureOrManager.getTexture(textureKey);
    if (texture) {
      this.sprite.texture = texture;
    }
  }

  private getTextureKey(frame: number): string {
    const name =
      this.buildingType === BuildingType.KAMUFLAZH
        ? BUILDING_CONFIGS[this.disguiseType]?.atlasName || "unknown"
        : this.config.atlasName || "unknown";
    const frameStr = frame.toString().padStart(2, "0");
    return `${name}_${frameStr}`;
  }

  setFrame(frame: number): void {
    this.currentFrame = frame;
    const textureKey = this.getTextureKey(frame);
    const texture = textureManager.getTexture(textureKey);
    if (texture) {
      this.sprite.texture = texture;
    }
  }

  updateFrameByState(): void {
    switch (this.state) {
      case TileState.BUILD:
        this.setFrame(this.progressBar?.getProgress() < 50 ? 0 : 1);
        break;
      case TileState.READY:
      case TileState.SELECTED:
        this.setFrame(this.isAdvanced ? 3 : 2);
        break;
      case TileState.RELOAD:
        this.setFrame(4);
        break;
      case TileState.DESTROY:
        this.setFrame(6);
        break;
      default:
        this.setFrame(2);
    }
  }

  setTile(tile: MapTile): void {
    this.tile = tile;

    // KAMUFLAZH: метка для игрока
    if (
      this.buildingType === BuildingType.KAMUFLAZH &&
      !tile.isEnemy &&
      !this.camoLabel
    ) {
      this.camoLabel = new PIXI.Text("K", {
        fontSize: 11,
        fill: 0xffff00,
        fontWeight: "bold",
        stroke: 0x000000,
        strokeThickness: 2,
      });
      this.camoLabel.anchor.set(0.5, 1);
      this.camoLabel.y = -25;
      this.addChild(this.camoLabel);
    }
  }

  startBuild(mapBonus: number = 0): void {
    this.state = TileState.BUILD;
    this.buildProgress = MISC.BUILD_START_MIN_LIVE;
    this.maxLive = this.config.live + mapBonus * MISC.BUILD_SPEED_HP_BONUS;

    if (this.progressBar) {
      this.progressBar.visible = true;
      this.progressBar.setProgress(0);
    }

    SoundManager.play(Sound.BUILD);
  }

  updateBuild(delta: number, mapBuildSpeed: number): boolean {
    if (this.state !== TileState.BUILD) return false;

    const speed =
      this.buildSpeed + mapBuildSpeed / MISC.DELTA_DIVISOR_FOR_BUILD_SPEED;
    this.buildProgress += speed * delta;

    const progress = (this.buildProgress / this.maxLive) * 100;
    if (this.progressBar) {
      this.progressBar.setProgress(progress);
    }

    if (this.buildProgress >= this.maxLive) {
      this.completeBuild();
      return true;
    }

    return false;
  }

  completeBuild(): void {
    // Завершилось перемещение подлодки
    if (this.relocateTarget) {
      const target = this.relocateTarget;
      this.relocateTarget = null;
      this.state = TileState.READY;
      this.live = this.maxLive;
      this.updateFrameByState();
      if (this.progressBar) {
        this.progressBar.visible = false;
      }
      globalEvents.emit(GameEvents.BUILDING_RELOCATED, {
        building: this,
        tile: this.tile,
        targetX: target.x,
        targetY: target.y,
      });
      return;
    }

    if (this.buildingType === BuildingType.VPP) {
      // ВПП после постройки не имеет вертолёта — разряжена
      this.setDischarged();
    } else {
      this.state = TileState.READY;
      this.live = this.maxLive;
      this.updateFrameByState();
    }

    if (this.progressBar) {
      this.progressBar.visible = false;
    }

    SoundManager.play(Sound.BUILD_COMPLETE);
  }

  startReload(): void {
    this.state = TileState.RELOAD;
    this.reloadProgress = 0;

    if (this.progressBar) {
      this.progressBar.visible = true;
      this.progressBar.setProgress(0);
    }
  }

  updateReload(delta: number, mapReloadSpeed: number): boolean {
    if (this.state !== TileState.RELOAD) return false;

    let speed = mapReloadSpeed;
    if (this.buildingType === BuildingType.PRO) {
      speed = 0.5 + mapReloadSpeed;
    }

    this.reloadProgress += speed * delta;

    const progress = (this.reloadProgress / this.maxLive) * 100;
    if (this.progressBar) {
      this.progressBar.setProgress(progress);
    }

    if (this.reloadProgress >= this.maxLive) {
      this.completeReload();
      return true;
    }

    return false;
  }

  completeReload(): void {
    this.state = TileState.READY;
    this.live = this.maxLive;
    this.reloadProgress = this.maxLive;
    this.updateFrameByState();

    if (this.progressBar) {
      this.progressBar.visible = false;
    }
  }

  takeDamage(damage: number): boolean {
    this.live -= damage;

    if (this.progressBar && this.progressBar.visible) {
      const progress = (this.live / this.maxLive) * 100;
      this.progressBar.setProgress(progress);
    }

    if (this.live <= 0) {
      return true;
    }

    return false;
  }

  upgrade(): void {
    this.isAdvanced = true;
    this.maxLive = this.config.live * BUILDING_ADVANCED_HP_MULTIPLIER;
    this.live = this.maxLive;

    if (this.upgradeIndicator) {
      this.upgradeIndicator.visible = true;
    }
  }

  startUpgrade(mapBonus: number): void {
    this.state = TileState.BUILD;
    this.buildProgress = 0;
    this.isAdvanced = true;

    if (this.progressBar) {
      this.progressBar.visible = true;
      this.progressBar.setProgress(0);
    }
  }

  getUpgradeCost(): number {
    return this.config.cost * BUILDING_UPGRADE_COST_MULTIPLIER;
  }

  canFire(): boolean {
    return (
      (this.buildingType === BuildingType.LANCHER ||
        this.buildingType === BuildingType.MIS_UB) &&
      this.state === TileState.READY
    );
  }

  canIntercept(): boolean {
    return (
      this.buildingType === BuildingType.PRO && this.state === TileState.READY
    );
  }

  canAntiAir(): boolean {
    return (
      this.buildingType === BuildingType.ZENIT && this.state === TileState.READY
    );
  }

  canLanchHelicopter(): boolean {
    return (
      this.buildingType === BuildingType.VPP && this.state === TileState.READY
    );
  }

  canUpgrade(): boolean {
    return (
      this.buildingType < 4 &&
      !this.isAdvanced &&
      this.state === TileState.READY
    );
  }

  canRelocate(): boolean {
    return (
      (this.buildingType === BuildingType.MIS_UB ||
        this.buildingType === BuildingType.BASE_UB) &&
      this.state === TileState.READY &&
      !this.relocateTarget
    );
  }
  canBuildHelicopter(): boolean {
    return (
      this.buildingType === BuildingType.VPP &&
      this.state === TileState.RELOAD &&
      this.reloadPaused
    );
  }

  startRelocate(targetX: number, targetY: number): void {
    this.relocateTarget = { x: targetX, y: targetY };
    this.startBuild();
  }

  /** Начать ручную постройку вертолёта (оплачено) */
  startBuildHelicopter(): void {
    this.reloadPaused = false;
    this.startReload();
  }

  /** Сбросить ВПП в разряженное состояние после запуска вертолёта */
  setDischarged(): void {
    this.state = TileState.RELOAD;
    this.reloadProgress = 0;
    this.reloadPaused = true;
    if (this.progressBar) {
      this.progressBar.visible = false;
    }
    this.updateFrameByState();
  }

  destroy(): void {
    SoundManager.play(Sound.DESTROY);
  }

  static getCost(buildingType: BuildingType): number {
    const config = BUILDING_CONFIGS[buildingType];
    return config ? config.cost : 0;
  }

  static getName(buildingType: BuildingType): string {
    const config = BUILDING_CONFIGS[buildingType];
    return config.name || "Неизвестно";
  }

  update(
    delta: number,
    mapBuildSpeed: number = 0,
    mapReloadSpeed: number = 0,
  ): void {
    if (this.state === TileState.BUILD) {
      this.updateFrameByState();
      this.updateBuild(delta, mapBuildSpeed);
    } else if (this.state === TileState.RELOAD) {
      this.updateFrameByState();
      if (!this.reloadPaused) {
        this.updateReload(delta, mapReloadSpeed);
      }
    }
  }
}
