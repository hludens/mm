/**
 * Искусственный интеллект противника
 */
import { GameMap } from "../entities/GameMap";

import { MapTile } from "../entities/MapTile";
import {
  BuildingType,
  TileState,
  TileType,
  BUILDING_CONFIGS,
} from "../config/Constants";

export interface AIDifficulty {
  buildRate: number; // Скоритель строительства (0-1)
  attackRate: number; // Частота атак (0-1)
  economyFocus: number; // Фокус на экономику (0-1)
  aggression: number; // Агрессивность (0-1)
  buildsLike?: [];
}

export enum AIState {
  WAIT = 0,
  BUILD = 1,
  DEFEND = 2,
  ATTACK = 3,
  MASS_ATTACK = 4,
  RANDOM_ATTACK = 5,
  ANTI_PRO = 6,
  HELI_ATTACK = 7,
  HELI_SWARM = 8,
  KILL_BASE = 9,
}

export class EnemyAI {
  // Состояние
  private waitTimer: number = 0;

  // Блокированные постройки
  private lockedBuildings: Set<number>;

  // Статистика
  private stats = {
    rackets: 0,
    vpp: 0,
    pro: 0,
    zenit: 0,
    money: 0,
    buildSpeed: 0,
    radar: 0,
    fuel: 0,
    bases: 0,
    visibleEnemies: 0,
    visibleBases: 0,
    visibleRackets: 0,
    visibleVPP: 0,
  };

  constructor(
    private ownMap: GameMap, // Карты
    private enemyMap: GameMap,
    private difficulty: AIDifficulty, // Сложность
    lockedBuildings: number[] = [],
  ) {
    this.lockedBuildings = new Set(lockedBuildings);
  }

  public StartingBuildEnabled(): boolean {
    return this.waitTimer < 99 && this.ownMap.money > 100;
  }

  /**
   * Обновление ИИ (вызывается каждый тик)
   */
  update(delta: number): void {
    // Обновляем статистику

    // Если ждём - уменьшаем таймер
    if (this.waitTimer > 0) {
      this.waitTimer -= delta;
      return;
    }

    this.updateStats();
    // Принимаем решение
    this.makeDecision();
  }

  /**
   * Обновление статистики
   */
  private updateStats(): void {
    this.stats.rackets = 0;
    this.stats.vpp = 0;
    this.stats.pro = 0;
    this.stats.zenit = 0;
    this.stats.money = 0;
    this.stats.buildSpeed = 0;
    this.stats.radar = 0;
    this.stats.fuel = 0;
    this.stats.bases = 0;
    this.stats.visibleEnemies = 0;
    this.stats.visibleVPP = 0;
    this.stats.visibleRackets = 0;
    this.stats.visibleBases = 0;

    // Считаем свои здания
    for (let x = 0; x < this.ownMap.mapWidth; x++) {
      for (let y = 0; y < this.ownMap.mapHeight; y++) {
        const tile = this.ownMap.getTile(x, y);
        if (tile?.building) {
          switch (tile.building.buildingType) {
            case BuildingType.LANCHER:
              this.stats.rackets++;
              break;
            case BuildingType.VPP:
              this.stats.vpp++;
              break;
            case BuildingType.PRO:
              this.stats.pro++;
              break;
            case BuildingType.ZENIT:
              this.stats.zenit++;
              break;
            case BuildingType.MONEY:
              this.stats.money++;
              break;
            case BuildingType.BUILD:
              this.stats.buildSpeed++;
              break;
            case BuildingType.RADAR:
              this.stats.radar++;
              break;
            case BuildingType.FUEL:
              this.stats.fuel++;
              break;
            case BuildingType.BASE:
            case BuildingType.BASE_UB:
              this.stats.bases++;
              break;
          }
        }
      }
    }

    // Считаем видимые вражеские здания (по туману войны)
    for (let x = 0; x < this.enemyMap.mapWidth; x++) {
      for (let y = 0; y < this.enemyMap.mapHeight; y++) {
        if (this.enemyMap.lastSeenBuilding[x][y] >= 0) {
          this.stats.visibleEnemies++;
          if (
            this.enemyMap.lastSeenBuilding[x][y] == BuildingType.BASE ||
            this.enemyMap.lastSeenBuilding[x][y] == BuildingType.BASE_UB
          )
            this.stats.visibleBases++;
          if (this.enemyMap.lastSeenBuilding[x][y] == BuildingType.VPP)
            this.stats.visibleVPP++;
          if (this.enemyMap.lastSeenBuilding[x][y] == BuildingType.LANCHER)
            this.stats.visibleRackets++;
        }
      }
    }
  }

  /**
   * Принятие решения
   */
  private makeDecision(): void {
    // Определяем приоритеты
    const buildPriority = this.calculateBuildPriority();
    const attackPriority = this.calculateAttackPriority();

    // Решаем строить или атаковать
    if (buildPriority > attackPriority && this.canBuild()) {
      this.executeBuild();
    } else if (attackPriority > 0) {
      this.executeAttack();
    } else {
      // Ждём
      this.waitTimer = 50 / this.difficulty.attackRate;
    }
  }

  /**
   * Расчёт приоритета строительства
   */
  private calculateBuildPriority(): number {
    let priority = 0;

    // // Необходимость базы
    // if (this.stats.bases < 3 && !this.ownMap.hasUboatBase) {
    //   priority += 100;
    // }

    // Необходимость ракет
    if (this.stats.rackets < 3) {
      priority += 80;
    }

    // Необходимость ПРО
    if (this.stats.pro < 2) {
      priority += 60;
    }

    // Необходимость экономики
    if (this.stats.money < 1) {
      priority += 50;
    }

    // Необходимость зениток
    if (this.stats.zenit < 2) {
      priority += 40;
    }

    return priority * this.difficulty.economyFocus;
  }

  /**
   * Расчёт приоритета атаки
   */
  private calculateAttackPriority(): number {
    let priority = 0;

    // Атака при достаточном количестве ракет
    if (this.stats.rackets >= 3) {
      priority += 30 + this.stats.rackets * 7;
    }

    // Атака при наличии вертолётов
    if (this.stats.vpp >= 1) {
      priority += 40 + this.stats.vpp * 10;
    }
    priority += this.stats.visibleEnemies * 5;
    priority += this.stats.visibleBases * 150;

    return priority * this.difficulty.aggression;
  }

  /**
   * Проверка возможности строительства
   */
  private canBuild(): boolean {
    const freeTiles = this.ownMap.getFreeTiles();
    return freeTiles.length > 0 && this.ownMap.money >= 30;
  }

  /**
   * Выполнение строительства
   */
  public executeBuild(): void {
    const buildingType = this.selectBuildingToBuild();
    console.log("startBuild", buildingType);

    if (buildingType === -1 || !this.ownMap.canAfford(buildingType)) {
      this.waitTimer = 100;
      return;
    }

    const tile = this.getTileForBuilding(buildingType);
    if (tile) {
      this.ownMap.setBuilding(tile.mapX, tile.mapY, buildingType);
      this.ownMap.spendMoney(buildingType);
    } else {
      this.waitTimer = 50;
    }
  }

  /**
   * Выбор типа здания для постройки
   */
  private isBuildingLocked(type: number): boolean {
    return this.lockedBuildings.has(type);
  }

  private selectBuildingToBuild(): number {
    // Приоритет базы
    if (
      this.stats.bases < 3 &&
      !this.ownMap.hasUboatBase &&
      !this.isBuildingLocked(BuildingType.BASE_UB)
    ) {
      return BuildingType.BASE_UB;
    }

    // Приоритет ракет
    if (
      this.stats.rackets < 3 &&
      !this.isBuildingLocked(BuildingType.LANCHER)
    ) {
      return BuildingType.LANCHER;
    }

    // Приоритет ПРО
    if (this.stats.pro < 2 && !this.isBuildingLocked(BuildingType.PRO)) {
      return BuildingType.PRO;
    }

    // Приоритет экономики
    if (
      this.stats.money < 1 &&
      Math.random() < 0.5 &&
      !this.isBuildingLocked(BuildingType.MONEY)
    ) {
      return BuildingType.MONEY;
    }

    // Приоритет зениток
    if (this.stats.zenit < 2 && !this.isBuildingLocked(BuildingType.ZENIT)) {
      return BuildingType.ZENIT;
    }

    // Приоритет завода/рандом
    const options = [
      !this.isBuildingLocked(BuildingType.LANCHER) ? BuildingType.LANCHER : -1,
      !this.isBuildingLocked(BuildingType.PRO) ? BuildingType.PRO : -1,
      !this.isBuildingLocked(BuildingType.VPP) ? BuildingType.VPP : -1,
      !this.isBuildingLocked(BuildingType.ZENIT) ? BuildingType.ZENIT : -1,
      !this.isBuildingLocked(BuildingType.MONEY) ? BuildingType.MONEY : -1,
      !this.isBuildingLocked(BuildingType.BUILD) ? BuildingType.BUILD : -1,
      !this.isBuildingLocked(BuildingType.RADAR) ? BuildingType.RADAR : -1,
      !this.isBuildingLocked(BuildingType.KAMUFLAZH)
        ? BuildingType.KAMUFLAZH
        : -1,
    ].filter((v) => v >= 0);

    if (this.stats.money < 5 && !this.isBuildingLocked(BuildingType.MONEY)) {
      options.push(BuildingType.MONEY);
    }
    if (
      this.stats.visibleRackets > 3 &&
      !this.isBuildingLocked(BuildingType.PRO)
    ) {
      options.push(BuildingType.PRO);
      options.push(BuildingType.PRO);
    }
    if (
      this.stats.visibleVPP > 1 &&
      !this.isBuildingLocked(BuildingType.ZENIT)
    ) {
      options.push(BuildingType.ZENIT);
      options.push(BuildingType.ZENIT);
    }
    if (this.difficulty.buildsLike && this.difficulty.buildsLike?.length > 0) {
      //Добавляем "любимые" здания ИИ, повышаем их вероятность выбора
      this.difficulty.buildsLike.forEach((b) => {
        if (!this.isBuildingLocked(b)) options.push(b);
      });
    }

    if (options.length === 0) return -1;
    return options[Math.floor(Math.random() * options.length)];
  }

  /**
   * Получение тайла для постройки
   */
  private getTileForBuilding(buildingType: BuildingType): MapTile | null {
    const freeTiles = this.ownMap.getFreeTiles();
    if (freeTiles.length === 0) return null;

    // Фильтруем по типу местности (dopTip из карты)
    const allowed = BUILDING_CONFIGS[buildingType]?.aiAllowedTiles ?? [];
    const suitableTiles = freeTiles.filter((tile) =>
      allowed.includes(tile.dopTip),
    );

    // Выбираем случайный подходящий тайл
    if (suitableTiles.length > 0) {
      return suitableTiles[Math.floor(Math.random() * suitableTiles.length)];
    }

    // Если нет подходящего - любой свободный
    return freeTiles[Math.floor(Math.random() * freeTiles.length)];
  }

  /**
   * Выполнение атаки
   */
  private executeAttack(): void {
    const rand = Math.random();

    if (rand < 0.3 && this.stats.rackets >= 1) {
      this.attackSingle(); // Одна ракета
    } else if (rand < 0.5 && this.stats.rackets >= 3) {
      this.attackRecon(); // Разведка
    } else if (
      rand < 0.7 &&
      this.stats.rackets >= 5 &&
      this.stats.visibleEnemies > 0
    ) {
      this.attackMassive(); // Массированная атака
    } else if (this.stats.vpp >= 1 && this.stats.visibleEnemies > 0) {
      this.attackHelicopter(); // Атака вертолётами
    } else {
      this.attackRandom(); // Случайная атака
    }
  }

  /**
   * Атака одной ракетой
   */
  private attackSingle(): void {
    console.log("attackSingle");
    const launchers = this.ownMap
      .getBuildings(BuildingType.LANCHER)
      .filter((b) => b.canFire());

    if (launchers.length === 0) return;

    const launcher = launchers[Math.floor(Math.random() * launchers.length)];
    const target = this.selectTarget();

    if (target && launcher.tile) {
      const hidden = this.ownMap.lastSeenBuilding[launcher.tile.mapX]?.[launcher.tile.mapY] < 0;
      this.ownMap.fireMissile(launcher.tile, target, undefined, hidden);
    }

    this.waitTimer = 40;
  }

  /**
   * Разведывательная атака — выбирает цель, раскрывающую макс. неразведанных клеток
   */
  private attackRecon(): void {
    console.log("attackRecon");
    const launchers = this.ownMap
      .getBuildings(BuildingType.LANCHER)
      .filter((b) => b.canFire());

    const target = this.selectReconTarget();

    if (target) {
      for (const launcher of launchers) {
        if (launcher.tile) {
          const hidden = this.ownMap.lastSeenBuilding[launcher.tile.mapX]?.[launcher.tile.mapY] < 0;
          this.ownMap.fireMissile(launcher.tile, target, undefined, hidden);
        }
      }
    }

    this.waitTimer = 50;
  }

  /**
   * Выбор цели для разведки: центр зоны 3×3 с макс. весом неразведанных клеток
   * Вес: равнина +3, шельф +2, глубокое море +1
   */
  private selectReconTarget(): MapTile | null {
    let bestScore = -1;
    let bestTile: MapTile | null = null;
    for (let x = 0; x < this.enemyMap.mapWidth; x++) {
      for (let y = 0; y < this.enemyMap.mapHeight; y++) {
        let score = 0;
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const tx = x + dx;
            const ty = y + dy;
            const tile = this.enemyMap.getTile(tx, ty);
            if (!tile) continue;
            if (tile.tileType === TileType.PLAIN) score += Math.random();
            if (this.enemyMap.lastSeenBuilding[tx][ty] !== -2) continue;
            if (tile.tileType === TileType.PLAIN) score += 7;
            else if (tile.tileType === TileType.SHELF) score += 5;
            else if (tile.tileType === TileType.DEEP_SEA) score += 3;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestTile = this.enemyMap.getTile(x, y);
        }
      }
    }

    return bestTile;
  }

  /**
   * Массированная атака
   */
  private attackMassive(): void {
    console.log("attackMassive");
    const launchers = this.ownMap
      .getBuildings(BuildingType.LANCHER)
      .filter((b) => b.canFire());

    const target = this.selectTargetWeighted();

    if (target) {
      for (const launcher of launchers) {
        if (launcher.tile) {
          const hidden = this.ownMap.lastSeenBuilding[launcher.tile.mapX]?.[launcher.tile.mapY] < 0;
          this.ownMap.fireMissile(launcher.tile, target, undefined, hidden);
        }
      }
    }

    this.waitTimer = 50;
  }

  /**
   * Атака вертолётами
   */
  private attackHelicopter(): void {
    const vpps = this.ownMap
      .getBuildings(BuildingType.VPP)
      .filter(
        (b) => b.state === TileState.RELOAD || b.state === TileState.READY,
      );

    for (const vpp of vpps) {
      if (vpp.tile) {
        const target = this.selectTarget();
        if (target) {
          this.ownMap.launchHelicopter(vpp.tile, target);
        }
      }
    }

    this.waitTimer = 40;
  }

  /**
   * Случайная атака
   */
  private attackRandom(): void {
    const launchers = this.ownMap
      .getBuildings(BuildingType.LANCHER)
      .filter((b) => b.canFire());

    if (launchers.length === 0) return;

    const launcher = launchers[Math.floor(Math.random() * launchers.length)];
    const target = this.selectReconTarget();

    if (target && launcher.tile) {
      const hidden = this.ownMap.lastSeenBuilding[launcher.tile.mapX]?.[launcher.tile.mapY] < 0;
      this.ownMap.fireMissile(launcher.tile, target, undefined, hidden);
    }

    this.waitTimer = 40;
  }

  /**
   * Выбор цели для атаки
   */
  private selectTarget(): MapTile | null {
    const knownBuildings: MapTile[] = [];

    for (let x = 0; x < this.enemyMap.mapWidth; x++) {
      for (let y = 0; y < this.enemyMap.mapHeight; y++) {
        if (this.enemyMap.lastSeenBuilding[x][y] >= 0) {
          const tile = this.enemyMap.getTile(x, y);
          if (tile) {
            knownBuildings.push(tile);
          }
        }
      }
    }

    if (knownBuildings.length > 0) {
      return knownBuildings[Math.floor(Math.random() * knownBuildings.length)];
    }

    // Если ничего не известно — разведка
    return this.selectReconTarget();
  }

  /**
   * Выбор цели с учётом весов (приоритет базам)
   */
  private selectTargetWeighted(): MapTile | null {
    const knownTiles: Array<{ tile: MapTile; weight: number }> = [];

    for (let x = 0; x < this.enemyMap.mapWidth; x++) {
      for (let y = 0; y < this.enemyMap.mapHeight; y++) {
        const tile = this.enemyMap.getTile(x, y);
        if (!tile) continue;
        const seen = this.enemyMap.lastSeenBuilding[x][y];
        if (seen >= -1) {
          let weight = 10;
          if (seen >= 0) {
            weight += 50;
            if (seen === BuildingType.BASE || seen === BuildingType.BASE_UB) {
              weight += 200;
            }
          }
          knownTiles.push({ tile, weight });
        }
      }
    }

    if (knownTiles.length === 0) {
      return this.selectReconTarget();
    }

    const totalWeight = knownTiles.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (const item of knownTiles) {
      random -= item.weight;
      if (random <= 0) {
        return item.tile;
      }
    }

    return knownTiles[0].tile;
  }
}
