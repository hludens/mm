/**
 * Игровая карта (остров)
 * Использует TextureManager для получения спрайтов из атласов
 */
import * as PIXI from "pixi.js";
import { MapTile, TERRAIN_STATE_MAP } from "./MapTile";
import { Building } from "./Building";
import { Missile } from "./Missile";
import { PROMissile } from "./PROMissile";
import { Helicopter } from "./Helicopter";
import { ProjectileManager } from "../managers/ProjectileManager";
import { ParticleSystem } from "../utils/ParticleSystem";
import { cartToIso } from "../utils/IsometricUtils";
import {
  BUILDING_CONFIGS,
  BuildingType,
  StartingResources,
  TileState,
} from "../config/Constants";
import {
  STARTING_RESOURCES,
  ECONOMY,
  MISSILE_PHYSICS,
  ZENIT,
} from "../config/GameBalance";
import { GameEvents, globalEvents } from "../utils/EventEmitter";
import { TextureManager } from "../utils/TextureManager";

// ═══════════════════════════════════════════════════════════════
// ТИПЫ
// ═══════════════════════════════════════════════════════════════

/** Тип для 2D массива карты */
export type MapArrayType = number[][];

// ═══════════════════════════════════════════════════════════════
// МАППИНГ ТИПОВ МЕСТНОСТИ
// ═══════════════════════════════════════════════════════════════

export class GameMap extends PIXI.Container {
  // Размеры карты (readonly после создания)
  public readonly mapWidth: number;
  public readonly mapHeight: number;

  // Массив тайлов
  private tiles: MapTile[][] = [];

  // Матрица последнего известного строения для тумана войны
  // -2 = никогда не видели, -1 = видели пустую, 0-11 = последний известный BuildingType
  public lastSeenBuilding: number[][] = [];

  // Матрица типов тайлов
  private readonly tileTypeMap: MapArrayType;

  // Экономика
  public money: number = 0;
  public radarLevel: number = 0;
  public proEffectivenessBonus: number = 0;
  public proBlastRadiusMultiplier: number = 1;
  public moneyBonus: number = 0;
  public buildSpeed: number = 0;
  public reloadSpeed: number = 0;

  // База
  private baseCount: number = 0;
  public hasUboatBase: boolean = true;

  // Менеджер подвижных объектов
  public readonly projectileManager: ProjectileManager =
    new ProjectileManager();

  // Флаг принадлежности к врагу
  public readonly isEnemy: boolean;

  // Ссылка на карту противника (для раскрытия тумана)
  public opponentMap: GameMap | null = null;

  constructor(
    mapData: MapArrayType,
    private readonly textureManager: TextureManager,
    private readonly particleSystem: ParticleSystem,
    private startingResurs: StartingResources,
    public projectileContainer: PIXI.Container, // Контейнер для снарядов (gameContainer). Все снаряды должны быть здесь, не на this.
    isEnemy: boolean = false,
  ) {
    super();
    this.isEnemy = isEnemy;
    this.mapWidth = mapData.length;
    this.mapHeight = mapData[0]?.length || 0;
    this.tileTypeMap = mapData;

    this.money = startingResurs.startingMoney;
    this.radarLevel = startingResurs.radarLevel;
    this.moneyBonus = startingResurs.moneyBonus;
    this.buildSpeed = startingResurs.buildSpeed;
    this.reloadSpeed = startingResurs.reloadSpeed;

    // Инициализация
    this.initMap();

    // Слушаем попадания ракет — раскрываем клетки на этой карте
    globalEvents.on(GameEvents.MISSILE_HIT, (data: any) => {
      if (data.target && data.target.isEnemy === this.isEnemy) {
        this.revealImpact(data.target.mapX, data.target.mapY);
        this.damageArea(data.target.mapX, data.target.mapY, data.damage);
      }
    });

    // Слушаем разрушение зданий — обновляем счётчики (базы и т.д.)
    globalEvents.on(GameEvents.BUILDING_DESTROYED, (data: any) => {
      if (data.map && data.map === this) {
        this.updateCounters(data.buildingType as BuildingType, -1);
      }
    });

    // Слушаем перемещение подводных лодок
    globalEvents.on(GameEvents.BUILDING_RELOCATED, (data: any) => {
      this.handleRelocation(data);
    });
  }

  /**
   * Инициализация карты
   */
  private initMap(): void {
    this.tiles = [];
    this.lastSeenBuilding = [];

    for (let x = 0; x < this.mapWidth; x++) {
      this.tiles[x] = [];
      this.lastSeenBuilding[x] = [];

      for (let y = 0; y < this.mapHeight; y++) {
        this.lastSeenBuilding[x][y] = -2;

        // Создаём тайл
        const tile = new MapTile(x, y, this.isEnemy);
        const dopTip = this.tileTypeMap[x][y];
        const tileType = this.getTileType(dopTip);
        tile.init(tileType, dopTip, this.textureManager);
        // Позиционируем в изометрии
        const isoPos = cartToIso(x, y);
        tile.x = isoPos.x;
        tile.y = isoPos.y;
        // Обновляем глобальные координаты
        tile.updateGlobalPoint();
        this.tiles[x][y] = tile;
        this.addChild(tile);
      }
    }
  }
  /**
   * Определение типа местности из данных карты
   */
  private getTileType(dopTip: number): number {
    return dopTip > 3 ? 2 : dopTip; // По умолчанию Plant
  }

  /**
   * Получить тайл по координатам
   */
  getTile(x: number, y: number): MapTile | null {
    if (x >= 0 && x < this.mapWidth && y >= 0 && y < this.mapHeight) {
      return this.tiles[x][y];
    }
    return null;
  }

  /**
   * Установить здание на карту
   */
  setBuilding(
    x: number,
    y: number,
    buildingType: BuildingType,
  ): Building | null {
    const tile = this.getTile(x, y);
    if (!tile) return null;

    const config = BUILDING_CONFIGS[buildingType];
    if (!config) return null;

    const building = tile.build(buildingType, config);
    if (building) {
      building.setTexture(this.textureManager);
      building.startBuild(this.buildSpeed);
      // Обновляем счётчики
      this.updateCounters(buildingType, 1);
      // Вызываем событие
      globalEvents.emit(GameEvents.BUILDING_CREATED, {
        building,
        x,
        y,
        buildingType,
        isEnemy: this.isEnemy,
      });
    }

    return building;
  }

  /**
   * Установить здание при инициализации карты (без строительства)
   */
  setBuildingAtStart(
    x: number,
    y: number,
    buildingType: BuildingType,
  ): Building | null {
    const tile = this.getTile(x, y);
    if (!tile) return null;

    const config = BUILDING_CONFIGS[buildingType];
    if (!config) return null;

    const building = tile.build(buildingType, config);
    if (building) {
      building.setTexture(this.textureManager);
      building.completeBuild();

      // Обновляем счётчики
      this.updateCounters(buildingType, 1);
    }

    return building;
  }

  /**
   * Обновление счётчиков зданий
   */
  private updateCounters(buildingType: BuildingType, delta: number): void {
    switch (buildingType) {
      case BuildingType.RADAR:
        this.radarLevel += delta;
        break;
      case BuildingType.MONEY:
        this.moneyBonus += delta;
        break;
      case BuildingType.BUILD:
        this.buildSpeed += delta;
        break;
      case BuildingType.FUEL:
        this.reloadSpeed += delta;
        break;
      case BuildingType.BASE:
      case BuildingType.BASE_UB:
        this.baseCount += delta;
        break;
    }
  }

  /**
   * Раскрыть клетку (записать последнее известное строение)
   */
  revealTile(x: number, y: number): void {
    const tile = this.getTile(x, y);
    if (!tile) return;

    const real = tile.building?.buildingType ?? -1;
    // KAMUFLAZH: пишем в lastSeenBuilding маскировочный тип вместо 14
    if (real === BuildingType.KAMUFLAZH && tile.building) {
      const camo = tile.building as Building;
      this.lastSeenBuilding[x][y] = camo.disguiseType;
    } else {
      this.lastSeenBuilding[x][y] = real;
    }
    tile.updateGhost(this.lastSeenBuilding[x][y]);
  }

  /**
   * Раскрыть клетку и соседей — при попадании ракеты
   */
  revealImpact(x: number, y: number): void {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        this.revealTile(x + dx, y + dy);
      }
    }
  }

  /**
   * Получить все здания определённого типа
   */
  getBuildings(buildingType: BuildingType): Building[] {
    const result: Building[] = [];

    for (let x = 0; x < this.mapWidth; x++) {
      for (let y = 0; y < this.mapHeight; y++) {
        const tile = this.tiles[x][y];
        if (tile.building && tile.building.buildingType === buildingType) {
          result.push(tile.building);
        }
      }
    }

    return result;
  }

  /**
   * Переместить здание подлодки на новую клетку
   */
  private handleRelocation(data: any): void {
    const building = data.building as Building;
    const oldTile = data.tile as MapTile;
    const targetX = data.targetX as number;
    const targetY = data.targetY as number;

    if (!building || !oldTile) return;

    const newTile = this.getTile(targetX, targetY);
    if (!newTile || newTile.building) return;

    // Сохраняем состояние здания
    const savedLive = building.live;
    const savedMaxLive = building.maxLive;
    const savedAdvanced = building.isAdvanced;

    // Удаляем со старой клетки (без эмита события)
    oldTile.removeChild(building);
    oldTile.building = null;
    oldTile.state = TERRAIN_STATE_MAP[oldTile.tileType] ?? TileState.FREE;

    // Устанавливаем на новую клетку
    newTile.setBuilding(building);

    // Восстанавливаем состояние
    building.live = savedLive;
    building.maxLive = savedMaxLive;
    building.isAdvanced = savedAdvanced;

    // Обновляем спрайт
    building.updateFrameByState();
  }

  /**
   * Получить все свободные тайлы
   */
  getFreeTiles(): MapTile[] {
    const result: MapTile[] = [];

    for (let x = 0; x < this.mapWidth; x++) {
      for (let y = 0; y < this.mapHeight; y++) {
        const tile = this.tiles[x][y];
        if (tile.state === TileState.FREE) {
          result.push(tile);
        }
      }
    }

    return result;
  }

  /**
   * Получить все морские тайлы
   */
  getSeaTiles(): MapTile[] {
    const result: MapTile[] = [];

    for (let x = 0; x < this.mapWidth; x++) {
      for (let y = 0; y < this.mapHeight; y++) {
        const tile = this.tiles[x][y];
        if (tile.isFreeSea()) {
          result.push(tile);
        }
      }
    }

    return result;
  }

  /**
   * Запустить ракету
   */
  fireMissile(
    fromTile: MapTile,
    toTile: MapTile,
    container?: PIXI.Container,
    hidden: boolean = false,
  ): Missile | null {
    const fuelCount = this.getBuildings(BuildingType.FUEL).length;

    let startTile = fromTile;
    if (hidden) {
      // Выбираем тайл на дальнем краю карты
      startTile = this.tiles[this.mapWidth - 1][0] || this.tiles[0][0];
    }

    const missile = new Missile(
      startTile,
      toTile,
      this.particleSystem,
      this.textureManager,
      this.isEnemy,
      "missile",
      fuelCount,
      hidden,
    );

    // if (hidden) {
    //   missile.visible = false;
    // }

    // Пусковая уходит на перезарядку
    fromTile.building?.startReload();

    this.projectileContainer.addChild(missile);
    this.projectileManager.addMissile(missile);

    globalEvents.emit(GameEvents.MISSILE_LAUNCHED, {
      from: fromTile,
      to: toTile,
      missile,
      isEnemy: this.isEnemy,
    });

    return missile;
  }

  /**
   * Запустить ракету ПРО
   */
  firePROMissile(
    fromTile: MapTile,
    targetMissile: Missile,
    container?: PIXI.Container,
  ): PROMissile | null {
    const building = fromTile.building;
    if (!building || !building.canIntercept()) return null;

    // ПРО открытием огня раскрывает свою клетку
    this.revealTile(fromTile.mapX, fromTile.mapY);

    const missile = new PROMissile(
      fromTile,
      targetMissile,
      this.particleSystem,
      this.textureManager,
      this.radarLevel,
      this.proEffectivenessBonus,
      this.proBlastRadiusMultiplier,
      (x, y, blastRadius, effectiveness) =>
        this.onPRODetonate(x, y, blastRadius, effectiveness),
    );

    this.projectileContainer.addChild(missile);
    this.projectileManager.addPROMissile(missile);

    // ПРО начинает перезарядку
    building.startReload();

    return missile;
  }

  /**
   * Обработчик детонации ПРО — сканирует текущие ракеты противника
   */
  private onPRODetonate(
    x: number,
    y: number,
    blastRadius: number,
    effectiveness: number,
  ): void {
    const missiles = this.opponentMap?.projectileManager.missiles;
    if (!missiles) return;
    for (let i = missiles.length - 1; i >= 0; i--) {
      const missile = missiles[i];
      if (!missile.parent) {
        missiles.splice(i, 1);
        continue;
      }
      const dx = missile.x - x;
      const dy = missile.y - y;
      if (Math.sqrt(dx * dx + dy * dy) < blastRadius) {
        if (Math.random() < effectiveness) {
          missile.destroyProjectile();
        }
      }
    }
  }

  /**
   * Запустить вертолёт
   */
  launchHelicopter(
    fromTile: MapTile,
    toTile: MapTile,
    container?: PIXI.Container,
  ): Helicopter | null {
    const helicopter = new Helicopter(
      fromTile,
      toTile,
      this.particleSystem,
      this.textureManager,
      fromTile.building?.isAdvanced || false,
      this.isEnemy,
    );

    // Вертолёт раскрывает клетки над которыми пролетает — на карте противника
    if (this.opponentMap) {
      const mapOrigin = this.opponentMap.toGlobal(new PIXI.Point(0, 0));
      helicopter.revealMapOffsetX = mapOrigin.x;
      helicopter.revealMapOffsetY = mapOrigin.y;
    }
    helicopter.onRevealCell = (gx, gy) => {
      if (this.opponentMap) {
        this.opponentMap.revealImpact(gx, gy);
      }
    };

    // Зенитная оборона: карта противника стреляет по вертолёту
    const defenderMap = this.opponentMap;
    if (defenderMap) {
      const zenitBuildings = defenderMap.getBuildings(BuildingType.ZENIT);
      if (zenitBuildings.length > 0) {
        helicopter.onCheckAntiAir = () => {
          let totalDamage = 0;
          for (const zenit of zenitBuildings) {
            if (zenit.state !== TileState.READY || !zenit.tile) continue;
            const tileGlobal = zenit.tile.toGlobal(new PIXI.Point(0, 0));
            const dx = helicopter.x - tileGlobal.x;
            const dy = helicopter.y - tileGlobal.y;
            if (Math.sqrt(dx * dx + dy * dy) < ZENIT.RANGE) {
              totalDamage += ZENIT.DAMAGE;
              zenit.state = TileState.RELOAD;
            }
          }
          return totalDamage;
        };
      }
    }

    // Поиск новой цели после уничтожения текущей
    const targetMap = this.opponentMap;
    if (targetMap) {
      helicopter.onFindNewTarget = () => {
        const candidates: MapTile[] = [];
        for (let x = 0; x < targetMap.mapWidth; x++) {
          for (let y = 0; y < targetMap.mapHeight; y++) {
            const tile = targetMap.tiles[x][y];
            if (tile.building && tile.building.buildingType < 12) {
              candidates.push(tile);
            }
          }
        }
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };
    }

    (container || this).addChild(helicopter);
    this.projectileManager.addHelicopter(helicopter);

    // ВПП переходит в разряженное состояние (нужна ручная постройка вертолёта)
    fromTile.building?.setDischarged();

    globalEvents.emit(GameEvents.HELICOPTER_LAUNCHED, {
      from: fromTile,
      to: toTile,
      helicopter,
      isEnemy: this.isEnemy,
    });

    return helicopter;
  }

  /**
   * Запустить вертолёт-перехватчик для атаки вражеского вертолёта
   */
  launchInterceptorHelicopter(
    fromTile: MapTile,
    targetHelicopter: Helicopter,
    container?: PIXI.Container,
  ): Helicopter | null {
    const building = fromTile.building;
    if (!building || !building.canLanchHelicopter()) return null;

    const helicopter = new Helicopter(
      fromTile,
      null,
      this.particleSystem,
      this.textureManager,
      building.isAdvanced,
      this.isEnemy,
    );

    helicopter.initAttackHelicopter(fromTile, targetHelicopter);

    if (this.opponentMap) {
      const mapOrigin = this.opponentMap.toGlobal(new PIXI.Point(0, 0));
      helicopter.revealMapOffsetX = mapOrigin.x;
      helicopter.revealMapOffsetY = mapOrigin.y;
    }
    helicopter.onRevealCell = (gx, gy) => {
      if (this.opponentMap) {
        this.opponentMap.revealImpact(gx, gy);
      }
    };

    const defenderMap = this.opponentMap;
    if (defenderMap) {
      const zenitBuildings = defenderMap.getBuildings(BuildingType.ZENIT);
      if (zenitBuildings.length > 0) {
        helicopter.onCheckAntiAir = () => {
          let totalDamage = 0;
          for (const zenit of zenitBuildings) {
            if (zenit.state !== TileState.READY || !zenit.tile) continue;
            const tileGlobal = zenit.tile.toGlobal(new PIXI.Point(0, 0));
            const dx = helicopter.x - tileGlobal.x;
            const dy = helicopter.y - tileGlobal.y;
            if (Math.sqrt(dx * dx + dy * dy) < ZENIT.RANGE) {
              totalDamage += ZENIT.DAMAGE;
              zenit.state = TileState.RELOAD;
            }
          }
          return totalDamage;
        };
      }
    }

    const targetMap = this.opponentMap;
    if (targetMap) {
      helicopter.onFindNewTarget = () => {
        const candidates: MapTile[] = [];
        for (let x = 0; x < targetMap.mapWidth; x++) {
          for (let y = 0; y < targetMap.mapHeight; y++) {
            const tile = targetMap.tiles[x][y];
            if (tile.building && tile.building.buildingType < 12) {
              candidates.push(tile);
            }
          }
        }
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };
    }

    (container || this).addChild(helicopter);
    this.projectileManager.addHelicopter(helicopter);

    fromTile.building?.setDischarged();

    globalEvents.emit(GameEvents.HELICOPTER_LAUNCHED, {
      from: fromTile,
      to: null,
      helicopter,
      isEnemy: this.isEnemy,
    });

    return helicopter;
  }

  /**
   * Получить доход за тик
   */
  getIncome(): number {
    return ECONOMY.BASE_INCOME + this.moneyBonus;
  }

  /**
   * Получить бонус скорости строительства
   */
  getBuildSpeedBonus(): number {
    return ECONOMY.BUILD_SPEED_BONUS_PER_FACTORY + this.buildSpeed / 10;
  }

  /**
   * Получить бонус скорости перезарядки
   */
  getReloadSpeedBonus(): number {
    return ECONOMY.RELOAD_SPEED_BONUS_PER_REACTOR + this.reloadSpeed / 10;
  }

  /**
   * Получить бонус скорости перезарядки ПРО
   */
  getPROReloadSpeedBonus(): number {
    return 0.5 + this.reloadSpeed / 10;
  }

  /**
   * Проверка, достаточно ли денег для постройки
   */
  canAfford(buildingType: BuildingType): boolean {
    return this.money >= Building.getCost(buildingType);
  }

  /**
   * Потратить деньги на постройку
   */
  spendMoney(buildingType: BuildingType): boolean {
    const cost = Building.getCost(buildingType);
    if (this.money >= cost) {
      this.money -= cost;
      return true;
    }
    return false;
  }

  /**
   * Нанести урон по площади
   */
  damageArea(centerX: number, centerY: number, damage: number): void {
    const minX = Math.max(0, centerX - 1);
    const minY = Math.max(0, centerY - 1);
    const maxX = Math.min(this.mapWidth - 1, centerX + 1);
    const maxY = Math.min(this.mapHeight - 1, centerY + 1);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const distance = Math.abs(x - centerX) + Math.abs(y - centerY);
        const tileDamage =
          (Math.random() * damage) / 2 + (3 - distance) * (damage / 4);
        const tile = this.getTile(x, y);
        if (tile) {
          // Авто-уход подлодки при попадании (для карты противника)
          if (
            this.isEnemy &&
            tile.building &&
            (tile.building.buildingType === BuildingType.MIS_UB ||
              tile.building.buildingType === BuildingType.BASE_UB) &&
            tile.building.canRelocate()
          ) {
            this.autoEvadeSubmarine(tile);
          }
          const destroyed = tile.takeDamage(tileDamage);
          if (destroyed) {
            const worldPos = tile.toGlobal(new PIXI.Point(0, 0));
            this.particleSystem.addMissileExplosion(worldPos.x, worldPos.y);

            tile.destroyBuilding(this);
          }
        }
      }
    }
  }

  /**
   * Авто-уход подлодки: перемещение в случайную соседнюю глубоководную клетку
   */
  private autoEvadeSubmarine(tile: MapTile): void {
    const cx = tile.mapX;
    const cy = tile.mapY;
    const candidates: MapTile[] = [];
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        if (dx === 0 && dy === 0) continue;
        const tx = cx + dx;
        const ty = cy + dy;
        const t = this.getTile(tx, ty);
        if (t && t.isFreeSea()) {
          candidates.push(t);
        }
      }
    }
    if (candidates.length === 0) return;
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    tile.building!.startRelocate(target.mapX, target.mapY);
  }

  /**
   * Автоперехват ПРО — проверяет ракеты противника и запускает перехватчики
   * при пересечении тревожных линий (25%/50%/75% полёта).
   */
  private checkAutoIntercept(): void {
    if (!this.opponentMap) return;
    const incomingMissiles = this.opponentMap.projectileManager.missiles;
    if (incomingMissiles.length === 0) return;

    // Готовые ПРО установки
    const readyPRO = this.getBuildings(BuildingType.PRO).filter((b) =>
      b.canIntercept(),
    );
    if (readyPRO.length === 0) return;

    const zoneRadiusPx = MISSILE_PHYSICS.PRO_DEFENSE_RADIUS_TILES * 40;

    for (const missile of incomingMissiles) {
      if (!missile.parent) continue;
      if (missile.initialTimeToFly <= 0) continue;

      const alarmThresholds = [0.75, 0.5, 0.25];
      for (
        let ai = missile.alarmLinesCrossed;
        ai < alarmThresholds.length;
        ai++
      ) {
        const progress = 1 - missile.timeToFly / missile.initialTimeToFly;
        if (progress < 1 - alarmThresholds[ai]) break;

        missile.alarmLinesCrossed = ai + 1;

        // Точка упреждения (формула совпадает с PROMissile.calculateIntercept)
        const proTimeToFly = Math.floor(
          Math.min(missile.timeToFly / 2, 6 / MISSILE_PHYSICS.GRAVITY),
        );
        const G = MISSILE_PHYSICS.GRAVITY;
        const predX = missile.x + missile.dx * proTimeToFly;
        const predY =
          missile.y +
          missile.dy * proTimeToFly +
          (G * proTimeToFly * (proTimeToFly + 1)) / 2;

        // Находим ПРО установки в зоне поражения точки упреждения
        const eligible = readyPRO.filter((b) => {
          if (!b.tile) return false;
          const tilePos = b.tile.toGlobal(new PIXI.Point(0, 0));
          const dx = predX - tilePos.x;
          const dy = predY - tilePos.y;
          return Math.sqrt(dx * dx + dy * dy) <= zoneRadiusPx;
        });

        if (eligible.length === 0) continue;

        const shuffled = [...eligible].sort(() => Math.random() - 0.5);
        const count = Math.min(MISSILE_PHYSICS.MAX_INTERCEPTS, shuffled.length);

        for (let i = 0; i < count; i++) {
          const proTile = shuffled[i].tile!;
          this.firePROMissile(proTile, missile);
        }
      }
    }
  }

  /**
   * Автоперехват вертолётов — запускает перехватчики с готовых ВПП
   * если вражеский вертолёт приблизился.
   */
  private checkHelicopterIntercept(): void {
    if (!this.opponentMap) return;
    const enemyHelis = this.opponentMap.projectileManager.helicopters;
    if (enemyHelis.length === 0) return;

    const readyVPPs = this.getBuildings(BuildingType.VPP).filter((b) =>
      b.canLanchHelicopter(),
    );
    if (readyVPPs.length === 0) return;

    const INTERCEPT_RANGE = 400;

    for (const enemyHeli of enemyHelis) {
      if (enemyHeli.live <= 0) continue;

      for (const vpp of readyVPPs) {
        if (!vpp.tile) continue;
        const tilePos = vpp.tile.toGlobal(new PIXI.Point(0, 0));
        const dx = enemyHeli.x - tilePos.x;
        const dy = enemyHeli.y - tilePos.y;
        if (Math.sqrt(dx * dx + dy * dy) < INTERCEPT_RANGE) {
          this.launchInterceptorHelicopter(vpp.tile, enemyHeli);
          return;
        }
      }
    }
  }

  /**
   * Обновление всех объектов на карте
   */
  update(delta: number): void {
    for (let x = 0; x < this.mapWidth; x++) {
      for (let y = 0; y < this.mapHeight; y++) {
        this.tiles[x][y].update(delta, this.buildSpeed, this.reloadSpeed);
      }
    }

    this.projectileManager.update(delta);
    this.checkAutoIntercept();
    this.checkHelicopterIntercept();
  }

  /**
   * Обновить ghost-спрайты на карте врага (для игрока)
   */
  updateGhosts(): void {
    for (let x = 0; x < this.mapWidth; x++) {
      for (let y = 0; y < this.mapHeight; y++) {
        this.tiles[x][y].updateGhost(this.lastSeenBuilding[x][y]);
      }
    }
  }

  /**
   * Проверка условия победы (потеря всех баз)
   */
  getBaseCount(): number {
    return this.baseCount;
  }

  /**
   * Проверка поражения
   */
  isDefeated(): boolean {
    return this.baseCount <= 0;
  }
}
