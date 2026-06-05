/**
 * Тайл карты (клетка)
 * Использует TextureManager для получения спрайтов из атласов
 */
import * as PIXI from "pixi.js";
import { Building } from "./Building";
import {
  TileType,
  TileState,
  BuildingType,
  BuildingConfig,
} from "../config/Constants";
import { GameEvents, globalEvents } from "../utils/EventEmitter";
import { TextureManager, textureManager } from "../utils/TextureManager";

// ═══════════════════════════════════════════════════════════════
// МАППИНГ ТИПОВ МЕСТНОСТИ → СОСТОЯНИЕ ТАЙЛА
// ═══════════════════════════════════════════════════════════════

export const TERRAIN_STATE_MAP: Record<TileType, TileState> = {
  [TileType.DEEP_SEA]: TileState.ONLY_UBOAT,
  [TileType.HILLS]: TileState.NO_USE,
  [TileType.SHELF]: TileState.ONLY_SEA_PLAN,
  [TileType.PLAIN]: TileState.FREE,
  [TileType.SEA_PLAN]: TileState.FREE,
};

export class MapTile extends PIXI.Container {
  // Координаты на карте (readonly после создания)
  public readonly mapX: number;
  public readonly mapY: number;

  // Тип местности
  public readonly tileType: TileType;

  // Дополнительный тип (для карты типов: 4-PRO, 5-Zenit, 7-Radar и т.д.)
  public dopTip: number;

  // Состояние тайла
  public state: TileState;

  // Здание на тайле
  public building: Building | null = null;

  // Видимость (туман войны): 0 = не видно, 1 = видно
  public isVisible: boolean = false;

  // Принадлежность
  public readonly isEnemy: boolean;

  // Спрайты
  private terrainSprite!: PIXI.Sprite;
  private selectionSprite: PIXI.Sprite | null = null;
  public ghostSprite: PIXI.Sprite | null = null;

  // Глобальные координаты (кешируются для скорости)
  public globalPoint: PIXI.Point = new PIXI.Point();

  constructor(mapX: number, mapY: number, isEnemy: boolean = false) {
    super();
    this.mapX = mapX;
    this.mapY = mapY;
    this.isEnemy = isEnemy;
    this.tileType = TileType.DEEP_SEA;
    this.dopTip = 0;
    this.state = TileState.NO_USE;
  }

  /**
   * Инициализация тайла
   */
  init(tileType: TileType, dopTip: number, textureMgr: TextureManager): void {
    // Используем Object.defineProperty для перезаписи readonly свойств в init
    Object.defineProperty(this, "tileType", {
      value: tileType,
      writable: false,
    });
    this.dopTip = dopTip;
    // Определяем состояние по типу местности из маппинга
    this.state = TERRAIN_STATE_MAP[tileType] ?? TileState.FREE;
    // Создаём спрайт местности
    this.createTerrainSprite(textureMgr);
    // Создаём спрайт выделения
    this.createSelectionSprite(textureMgr);
  }

  /**
   * Создание спрайта местности
   */
  private createTerrainSprite(textures: TextureManager): void {
    const textureKey = `tile_${this.tileType}`;
    const texture = textures.getTexture(textureKey);
    this.terrainSprite = new PIXI.Sprite(texture || PIXI.Texture.EMPTY);
    this.terrainSprite.anchor.set(0.5);
    this.addChild(this.terrainSprite);
  }

  /**
   * Создание спрайт выделения
   */
  private createSelectionSprite(textures: TextureManager): void {
    const texture = textures.getTexture("selection");
    if (texture) {
      this.selectionSprite = new PIXI.Sprite(texture);
      this.selectionSprite.anchor.set(0.5);
      this.selectionSprite.visible = false;
      this.addChild(this.selectionSprite);
    }
  }

  /**
   * Установить видимость тайла
   */
  setVisible(visible: boolean): void {
    this.isVisible = visible;
  }

  /**
   * Установить выделение
   */
  setSelected(selected: boolean): void {
    if (this.selectionSprite) {
      this.selectionSprite.visible = selected;
    }
    if (selected && this.state === TileState.READY) {
      this.state = TileState.SELECTED;
    } else if (!selected && this.state === TileState.SELECTED) {
      this.state = TileState.READY;
    }
  }

  /**
   * Обновить ghost-спрайт (последнее известное строение)
   */
  updateGhost(buildingType: number): void {
    // Удаляем старый ghost
    if (this.ghostSprite) {
      this.removeChild(this.ghostSprite);
      this.ghostSprite = null;
    }

    // Показываем ghost только если есть здание и это карта врага
    if (buildingType >= 0 && this.isEnemy) {
      const textureKey = this.getBuildingFrameKey(buildingType, 2);
      const texture = textureManager.getTexture(textureKey);
      if (texture) {
        this.ghostSprite = new PIXI.Sprite(texture);
        this.ghostSprite.anchor.set(0.5);
        this.ghostSprite.alpha = 0.7;
        this.addChild(this.ghostSprite);
      }
    }
  }

  private getBuildingFrameKey(buildingType: number, frame: number): string {
    const names: Record<number, string> = {
      0: "launcher", 1: "pro", 2: "zenit", 3: "vpp",
      4: "sea_platform", 5: "amis_ub", 6: "radar", 7: "money",
      8: "factory", 9: "fuel", 10: "base", 11: "base_ub",
    };
    const name = names[buildingType] || "unknown";
    const frameStr = frame.toString().padStart(2, "0");
    return `${name}_${frameStr}`;
  }

  /**
   * Проверка, можно ли строить на этом тайле
   */
  canBuild(buildingType: BuildingType): boolean {
    // Нельзя строить на море и холмах
    if (this.tileType === TileType.HILLS) {
      return false;
    }

    if (
      this.tileType === TileType.DEEP_SEA &&
      (buildingType == BuildingType.MIS_UB ||
        buildingType == BuildingType.BASE_UB)
    ) {
      return true;
    }
    if (
      this.tileType === TileType.SHELF &&
      buildingType == BuildingType.SEA_PLAN
    ) {
      return true;
    }

    // Только свободные тайлы
    if (this.state !== TileState.FREE) {
      return false;
    }
    return true;
    // Проверяем соответствие типа местности
  }

  /**
   * Начать строительство здания
   */
  build(buildingType: BuildingType, config: BuildingConfig): Building | null {
    if (!this.canBuild(buildingType)) {
      return null;
    }

    // Создаём здание
    this.building = new Building(buildingType, config);
    this.building.setTile(this);
    this.addChild(this.building);
    // На карте врага скрываем реальное здание от игрока
    if (this.isEnemy) {
      this.building.visible = false;
    }

    // Обновляем состояние
    this.state = TileState.BUILD;

    return this.building;
  }

  /**
   * Установить здание (для инициализации карты)
   */
  setBuilding(building: Building): void {
    this.building = building;
    building.setTile(this);
    this.addChild(building);
    // На карте врага скрываем реальное здание от игрока
    if (this.isEnemy) {
      building.visible = false;
    }
    this.state = TileState.READY;
  }

  /**
   * Разрушить здание
   */
  destroyBuilding(gameMap?: any): void {
    if (this.building) {
      const bt = this.building.buildingType;
      this.building.destroy();
      this.removeChild(this.building);
      this.building = null;

      // Морские сооружения (подлодки, платформы) исчезают бесследно
      if (
        this.tileType === TileType.DEEP_SEA ||
        this.tileType === TileType.SHELF
      ) {
        this.state = TERRAIN_STATE_MAP[this.tileType] ?? TileState.FREE;
      } else {
        this.state = TileState.DESTROY;
      }

      // Уведомляем карту об изменении счётчика
      if (bt !== undefined) {
        globalEvents.emit(GameEvents.BUILDING_DESTROYED, {
          buildingType: bt,
          mapX: this.mapX,
          mapY: this.mapY,
          map: gameMap || this.parent,
        });
      }
    }
  }

  /**
   * Снести здание (возврат тайла в свободное состояние)
   */
  demolish(gameMap?: any): void {
    if (this.building) {
      const bt = this.building.buildingType;
      this.removeChild(this.building);
      this.building = null;
      this.state = TERRAIN_STATE_MAP[this.tileType] ?? TileState.FREE;
      if (bt !== undefined) {
        globalEvents.emit(GameEvents.BUILDING_DESTROYED, {
          buildingType: bt,
          mapX: this.mapX,
          mapY: this.mapY,
          map: gameMap || this.parent,
        });
      }
    }
  }

  /**
   * Нанести урон зданию
   */
  takeDamage(damage: number): boolean {
    if (!this.building) {
      return false;
    }

    return this.building.takeDamage(damage);
  }

  /**
   * Проверка, свободно ли море (для подводных лодок)
   */
  isFreeSea(): boolean {
    return this.tileType === TileType.DEEP_SEA && !this.building;
  }

  /**
   * Обновление глобальных координат
   */
  updateGlobalPoint(): void {
    this.globalPoint.set(this.x, this.y);
    this.toGlobal(new PIXI.Point(0, 0), this.globalPoint);
  }

  /**
   * Обновление каждый кадр
   */
  update(delta: number, mapBuildSpeed: number = 0, mapReloadSpeed: number = 0): void {
    if (this.building) {
      this.building.update(delta, mapBuildSpeed, mapReloadSpeed);
    }
  }
}
