/**
 * Основной класс игры
 * Использует TextureManager для загрузки спрайт-листов
 */
import * as PIXI from "pixi.js";
import { GameMap, MapArrayType } from "../entities/GameMap";
import { GameUI } from "../ui/GameUI";
import { MapTile } from "../entities/MapTile";
import { EnemyAI } from "./EnemyAI";

import { isoToCart, getMapIsoSize } from "../utils/IsometricUtils";
import { ParticleSystem } from "../utils/ParticleSystem";
import { SoundManager, Sound } from "../utils/SoundManager";
import { missionManager, MissionConfig } from "./MissionManager";
import {
  BuildingType,
  TileState,
  DEFAULT_MAP_WIDTH,
  DEFAULT_MAP_HEIGHT,
  BUILDING_CONFIGS,
} from "../config/Constants";
import { textureManager } from "../utils/TextureManager";
import {
  AI_CONFIG,
  VISIBILITY,
  MISC,
  HELICOPTER_STATS,
  ADVISOR_CONFIG,
  AdvisorType,
} from "../config/GameBalance";
import { metagameState } from "../ui/screens/MetagameState";
import { logger } from "../utils/Logger";
import { GameEvents, globalEvents } from "../utils/EventEmitter";
import { ScreenShake } from "../utils/ScreenShake";

// ═══════════════════════════════════════════════════════════════
// ИНТЕРФЕЙСЫ
// ═══════════════════════════════════════════════════════════════

export interface GameCallbacks {
  onGameEnd: (result: {
    victory: boolean;
    missionId: string;
    time: number;
    damageTaken: number;
    enemiesDestroyed: number;
  }) => void;
}

// ═══════════════════════════════════════════════════════════════
// ОСНОВНОЙ КЛАСС ИГРЫ
// ═══════════════════════════════════════════════════════════════

export class Game {
  // PIXI приложение
  private readonly app: PIXI.Application;

  // Основные контейнеры
  private readonly gameContainer: PIXI.Container;
  private readonly playerZoneContainer: PIXI.Container;
  private readonly enemyZoneContainer: PIXI.Container;

  // Размеры экрана
  private screenWidth: number = 0;
  private screenHeight: number = 0;

  // Карты
  private playerMap!: GameMap;
  private enemyMap!: GameMap;

  // Интерфейс
  private ui!: GameUI;

  // Система частиц
  private particleSystem!: ParticleSystem;

  // Screen shake
  private screenShake: ScreenShake = new ScreenShake();

  // Состояние игры
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private selectedTiles: MapTile[] = [];

  public AIplayer!: EnemyAI;

  // Текущий режим строительства
  private buildMode: number = -1;

  // Данные миссии
  private currentMission: MissionConfig | null = null;

  // Статистика
  private startTime: number = 0;
  private gameTime: number = 0;
  private damageTaken: number = 0;
  private enemiesDestroyed: number = 0;
  private currentMissionId: string = "";

  // Фаза расстановки баз
  private basePlacementPhase: boolean = false;
  private basesToPlace: number = 3;
  private placementMessage!: PIXI.Text;

  // Состояние советников
  private advisorTimers: Map<number, number> = new Map();
  private enemyRadarBackup: number = 0;
  private massInterceptRadarBackup: number = 0;

  // Коллбеки
  public callbacks: GameCallbacks | null = null;

  constructor(app: PIXI.Application) {
    this.app = app;
    this.screenWidth = app.screen.width;
    this.screenHeight = app.screen.height;

    // Создаём контейнеры
    this.gameContainer = new PIXI.Container();
    this.playerZoneContainer = new PIXI.Container();
    this.enemyZoneContainer = new PIXI.Container();

    this.gameContainer.addChild(this.playerZoneContainer);
    this.gameContainer.addChild(this.enemyZoneContainer);
  }

  /**
   * Инициализация миссии (вызывается после загрузки текстур)
   */
  initGame(missionId: string): void {
    this.currentMissionId = missionId;
    this.currentMission = missionManager.getMission(missionId);

    if (!this.currentMission) {
      logger.error(`Mission ${missionId} not found`);
      return;
    }

    this.app.stage.addChild(this.gameContainer);

    this.createIconTextures();

    // Создание системы частиц
    this.particleSystem = new ParticleSystem(this.gameContainer);
    this.particleSystem.loadTextures(this.getParticleTextures());

    // Создание карт
    this.createMaps();

    this.AIplayer = new EnemyAI(
      this.enemyMap,
      this.playerMap,
      this.currentMission.aiDifficulty,
      this.currentMission.enemyStartingResources.lockedBuildings,
    );

    // Создание интерфейса
    this.ui = new GameUI(this.playerMap, this.enemyMap, this.getUITextures());

    // Применяем блокировку зданий из миссии
    if (this.currentMission.startingResources.lockedBuildings) {
      this.ui.setLockedBuildings(
        this.currentMission.startingResources.lockedBuildings,
      );
    }

    // Привязка кнопок массового выделения
    this.ui.onSelectAllMissiles = () =>
      this.selectAllByType([BuildingType.LANCHER, BuildingType.BASE_UB]);
    this.ui.onSelectAllVPP = () => this.selectAllByType([BuildingType.VPP]);
    this.ui.onSelectAll = () =>
      this.selectAllByType([
        BuildingType.LANCHER,
        BuildingType.BASE_UB,
        BuildingType.VPP,
      ]);

    // Привязка кнопок действий на мониторе
    this.ui.onUpgradeBuilding = (tile) => this.handleUpgrade(tile);
    this.ui.onBuildHelicopter = (tile) => this.handleBuildHelicopter(tile);
    this.ui.onRelocateBuilding = (tile) => this.handleRelocateBuilding(tile);

    // Привязка советников
    this.setupAdvisorCallbacks();

    this.app.stage.addChild(this.ui);

    // Настройка обработчиков событий
    this.setupEventHandlers();

    this.startTime = Date.now();
    this.gameTime = 0;

    // Запускаем фазу расстановки баз вместо обычного старта
    this.startBasePlacementPhase();

    logger.info(`Game initialized for mission: ${missionId}`);
  }

  /**
   * Создать иконки для UI-кнопок (2-й кадр строения или круг-заглушка)
   */
  private createIconTextures(): void {
    const buildingColors: Record<number, number> = {
      0: 0xff4444,
      1: 0x44aaff,
      2: 0x44cc44,
      3: 0xaa44ff,
      4: 0x44aaaa,
      5: 0xcc4444,
      6: 0xffff44,
      7: 0xffaa00,
      8: 0xff8800,
      9: 0xff44ff,
      10: 0x4488ff,
      11: 0x44ff88,
    };

    // Иконки для кнопок строительства
    for (const [btStr, config] of Object.entries(BUILDING_CONFIGS)) {
      const bt = Number(btStr);
      const iconKey = `icon_${bt}`;
      if (textureManager.hasTexture(iconKey)) continue;

      // Пробуем 2-й кадр строения
      if (config.atlasName && config.atlasName !== "unknown") {
        const frameKey = `${config.atlasName}_01`;
        const frameTex = textureManager.getTexture(frameKey);
        if (frameTex) {
          textureManager.setTexture(iconKey, frameTex);
          continue;
        }
      }

      // Заглушка — цветной круг
      const g2 = new PIXI.Graphics();
      g2.beginFill(buildingColors[bt] || 0x888888);
      g2.drawCircle(0, 0, 12);
      g2.endFill();
      g2.lineStyle(2, 0xffffff);
      g2.drawCircle(0, 0, 12);
      const tex = this.app.renderer.generateTexture(g2);
      textureManager.setTexture(iconKey, tex);
      g2.destroy();
    }

    // Иконки выделения / затемнения
    for (const [key, color] of Object.entries({
      icon_selection: 0xffff00,
      icon_disabled: 0x000000,
    } as Record<string, number>)) {
      if (textureManager.hasTexture(key)) continue;
      const g3 = new PIXI.Graphics();
      g3.beginFill(color, key === "icon_disabled" ? 0.5 : 1);
      g3.drawCircle(0, 0, 14);
      g3.endFill();
      const tex3 = this.app.renderer.generateTexture(g3);
      textureManager.setTexture(key, tex3);
      g3.destroy();
    }
  }

  private getUITextures(): Record<string, PIXI.Texture> {
    const textures: Record<string, PIXI.Texture> = {};
    const keys = [
      "icon_selection",
      "icon_disabled",
      "icon_0",
      "icon_1",
      "icon_2",
      "icon_3",
      "icon_4",
      "icon_5",
      "icon_6",
      "icon_7",
      "icon_8",
      "icon_10",
      "icon_11",
      "icon_12",
      "icon_13",
      "icon_14",
    ];
    for (const key of keys) {
      const t = textureManager.getTexture(key);
      if (t) textures[key] = t;
    }
    return textures;
  }
  /**
   * Получить текстуры для системы частиц
   */
  private getParticleTextures(): Record<string, PIXI.Texture> {
    const textures: Record<string, PIXI.Texture> = {};

    const keys = [
      "smoke",
      "explosion",
      "spark",
      "boomPRO",
      "smokeStart",
      "boomMiss",
    ];
    const countframe = [1, 12, 1, 12, 11, 16];
    for (const key of keys) {
      const texture = textureManager.getTexture(key);
      if (texture) {
        textures[key] = texture;
      }
    }

    for (let j = 0; j <= countframe.length; j++) {
      if (countframe[j] > 1) {
        for (let i = 0; i <= countframe[j]; i++) {
          const n = `${keys[j]}_${String(i).padStart(4, "0")}`;
          const t = textureManager.getTexture(n);
          if (t) textures[n] = t;
        }
      }
    }
    return textures;
  }

  // ═══════════════════════════════════════════════════════════
  // СОВЕТНИКИ
  // ═══════════════════════════════════════════════════════════

  private setupAdvisorCallbacks(): void {
    this.ui.onAdvisorUse.set(AdvisorType.RAZVEDKA, () =>
      this.useAdvisorRAZVEDKA(),
    );
    this.ui.onAdvisorUse.set(AdvisorType.UDAR, () => this.useAdvisorUDAR());
    this.ui.onAdvisorUse.set(AdvisorType.ANTIRADAR, () =>
      this.useAdvisorANTIRADAR(),
    );
    this.ui.onAdvisorUse.set(AdvisorType.REMONT, () => this.useAdvisorREMONT());
    this.ui.onAdvisorUse.set(AdvisorType.SPONSOR, () =>
      this.useAdvisorSPONSOR(),
    );
    this.ui.onAdvisorUse.set(AdvisorType.KAMUFLAZH_SOV, () =>
      this.useAdvisorKAMUFLAZH(),
    );
    this.ui.onAdvisorUse.set(AdvisorType.MASS_INTERCEPT, () =>
      this.useAdvisorMASS_INTERCEPT(),
    );
  }

  private getEnemyBuildingsWithTiles(): { building: any; tile: MapTile }[] {
    const result: { building: any; tile: MapTile }[] = [];
    for (let x = 0; x < this.enemyMap.mapWidth; x++) {
      for (let y = 0; y < this.enemyMap.mapHeight; y++) {
        const tile = this.enemyMap.getTile(x, y);
        if (tile && tile.building) {
          result.push({ building: tile.building, tile });
        }
      }
    }
    return result;
  }

  private useAdvisorRAZVEDKA(): void {
    const buildings = this.getEnemyBuildingsWithTiles();
    if (buildings.length === 0) return;
    const count = 3 + Math.floor(Math.random() * 3);
    const shuffled = this.shuffleArray(buildings);
    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      this.enemyMap.revealTile(shuffled[i].tile.mapX, shuffled[i].tile.mapY);
    }
    logger.info("Advisor: RAZVEDKA used");
  }

  private useAdvisorUDAR(): void {
    const buildings = this.getEnemyBuildingsWithTiles();
    if (buildings.length === 0) return;
    const target = buildings[Math.floor(Math.random() * buildings.length)];
    this.enemyMap.damageArea(target.tile.mapX, target.tile.mapY, 300);
    this.enemyMap.revealImpact(target.tile.mapX, target.tile.mapY);
    logger.info("Advisor: UDAR used");
  }

  private useAdvisorANTIRADAR(): void {
    const halfRadar = Math.max(1, Math.floor(this.enemyMap.radarLevel / 2));
    this.enemyRadarBackup = this.enemyMap.radarLevel;
    this.enemyMap.radarLevel = halfRadar;
    this.advisorTimers.set(AdvisorType.ANTIRADAR, 900);
    logger.info("Advisor: ANTIRADAR used");
  }

  private useAdvisorREMONT(): void {
    // Все здания игрока восстанавливают HP в течение 15 секунд
    this.advisorTimers.set(AdvisorType.REMONT, 900);
    // Каждый апдейт будем восстанавливать HP
    logger.info("Advisor: REMONT used");
  }

  private useAdvisorSPONSOR(): void {
    // +100 монет
    this.playerMap.money += 100;
    logger.info("Advisor: SPONSOR used");
  }

  private useAdvisorMASS_INTERCEPT(): void {
    this.massInterceptRadarBackup = this.playerMap.radarLevel;
    this.playerMap.radarLevel += 3;
    this.playerMap.proEffectivenessBonus = 0.1;
    this.playerMap.proBlastRadiusMultiplier = 2;
    this.advisorTimers.set(AdvisorType.MASS_INTERCEPT, 900);
    logger.info("Advisor: MASS_INTERCEPT used");
  }

  private useAdvisorKAMUFLAZH(): void {
    // Вносит ложные цели в разведданные врага
    // Ставим фальшивые lastSeenBuilding на карте игрока для врага (если бы враг смотрел)
    // Но механика односторонняя: враг видит lastSeenBuilding игрока
    // Заполняем случайные клетки на карте игрока ложными данными
    const disguiseTypes = [
      BuildingType.LANCHER,
      BuildingType.VPP,
      BuildingType.BASE,
      BuildingType.PRO,
    ];
    const freeTiles = this.playerMap.getFreeTiles();
    const shuffled = this.shuffleArray(freeTiles);
    const count = Math.min(5, shuffled.length);
    for (let i = 0; i < count; i++) {
      const tile = shuffled[i];
      const fakeType =
        disguiseTypes[Math.floor(Math.random() * disguiseTypes.length)];
      this.playerMap.lastSeenBuilding[tile.mapX][tile.mapY] = fakeType;
      tile.updateGhost(fakeType);
    }
    logger.info("Advisor: KAMUFLAZH used");
  }

  private updateAdvisorTimers(delta: number): void {
    for (const [type, timer] of this.advisorTimers) {
      const newVal = timer - delta;
      if (newVal <= 0) {
        this.advisorTimers.delete(type);
        this.onAdvisorTimerEnd(type);
      } else {
        this.advisorTimers.set(type, newVal);
      }
    }

    // REMONT: восстанавливаем HP всех зданий игрока
    if (this.advisorTimers.has(AdvisorType.REMONT)) {
      for (let x = 0; x < this.playerMap.mapWidth; x++) {
        for (let y = 0; y < this.playerMap.mapHeight; y++) {
          const tile = this.playerMap.getTile(x, y);
          if (tile && tile.building) {
            tile.building.live = Math.min(
              tile.building.maxLive,
              tile.building.live + delta * 2,
            );
          }
        }
      }
    }
  }

  private onAdvisorTimerEnd(type: number): void {
    switch (type) {
      case AdvisorType.ANTIRADAR:
        this.enemyMap.radarLevel = Math.max(
          this.enemyMap.radarLevel,
          this.enemyRadarBackup,
        );
        logger.info("Advisor: ANTIRADAR effect ended");
        break;
      case AdvisorType.REMONT:
        logger.info("Advisor: REMONT effect ended");
        break;
      case AdvisorType.MASS_INTERCEPT:
        this.playerMap.radarLevel = Math.max(
          this.playerMap.radarLevel - 3,
          this.massInterceptRadarBackup,
        );
        this.playerMap.proEffectivenessBonus = 0;
        this.playerMap.proBlastRadiusMultiplier = 1;
        logger.info("Advisor: MASS_INTERCEPT effect ended");
        break;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // СОЗДАНИЕ КАРТ
  // ═══════════════════════════════════════════════════════════

  private createMaps(): void {
    const mission = this.currentMission;
    if (!mission) return;
    const playerMapData = mission?.playerMap || this.generateDefaultMap();
    const enemyMapData = mission?.enemyMap || this.generateDefaultMap();

    this.playerMap = new GameMap(
      playerMapData,
      textureManager,
      this.particleSystem,
      mission.startingResources,
      this.gameContainer,
      false,
    );
    this.enemyMap = new GameMap(
      enemyMapData,
      textureManager,
      this.particleSystem,
      mission.enemyStartingResources,
      this.gameContainer,
      true,
    );

    this.playerMap.opponentMap = this.enemyMap;
    this.enemyMap.opponentMap = this.playerMap;

    this.playerZoneContainer.addChild(this.playerMap);
    this.enemyZoneContainer.addChild(this.enemyMap);

    this.repositionZones();
  }

  private repositionZones(): void {
    const leftPanelW = 80;
    const topBarH = 40;
    const bottomBarH = 50;
    const monitorH = this.ui ? 90 : 0;

    const zoneTop = topBarH + 5;
    const zoneBottom = this.screenHeight - bottomBarH - monitorH - 5;
    const zoneH = Math.max(200, zoneBottom - zoneTop);

    const playerZoneW = Math.floor(this.screenWidth / 2) - leftPanelW - 5;
    const enemyZoneW = Math.floor(this.screenWidth / 2) - 5;
    const zoneW = Math.min(playerZoneW, enemyZoneW);

    this.playerZoneContainer.x = leftPanelW + 5;
    this.playerZoneContainer.y = zoneTop;
    this.enemyZoneContainer.x = Math.floor(this.screenWidth / 2) + 5;
    this.enemyZoneContainer.y = zoneTop;

    if (this.playerMap) {
      const mapSize = getMapIsoSize(
        this.playerMap.mapWidth,
        this.playerMap.mapHeight,
      );
      this.playerMap.x = zoneW / 2;
      this.playerMap.y = (zoneH - mapSize.height) / 2;
    }
    if (this.enemyMap) {
      const mapSize = getMapIsoSize(
        this.enemyMap.mapWidth,
        this.enemyMap.mapHeight,
      );
      this.enemyMap.x = zoneW / 2;
      this.enemyMap.y = (zoneH - mapSize.height) / 2;
    }

    // Обновляем зоны перетаскивания (мутируем объект, т.к. на него есть ссылка)
    this.dragBounds.minX = -(zoneW / 2) + 50;
    this.dragBounds.maxX = (zoneW / 2) - 50;
    this.dragBounds.minY = -(zoneH / 2) + 50;
    this.dragBounds.maxY = (zoneH / 2) - 50;
  }

  private dragBounds = { minX: -200, maxX: 200, minY: -100, maxY: 400 };

  /**
   * Генерация карты по умолчанию
   * todo удалить за ненадобностью
   */
  private generateDefaultMap(): MapArrayType {
    const width = DEFAULT_MAP_WIDTH;
    const height = DEFAULT_MAP_HEIGHT;
    const map: MapArrayType = [];

    for (let x = 0; x < width; x++) {
      map[x] = [];
      for (let y = 0; y < height; y++) {
        const distanceFromEdge = Math.min(x, y, width - x - 1, height - y - 1);

        if (distanceFromEdge === 0) {
          map[x][y] = 0; // Глубокое море
        } else if (distanceFromEdge === 1) {
          map[x][y] = 2; // Шельф
        } else if (distanceFromEdge < 4 && Math.random() > 0.7) {
          map[x][y] = 1; // Холмы
        } else {
          map[x][y] = 2 + Math.floor(Math.random() * 2); // Шельф или поле
        }

        // Специальные зоны
        if (distanceFromEdge >= 3 && distanceFromEdge < 5) {
          if (Math.random() > 0.8) {
            map[x][y] = 8; // Базовая зона
          } else if (Math.random() > 0.6) {
            map[x][y] = 4 + Math.floor(Math.random() * 3); // PRO, Zenit, или комбинированный
          }
        }
      }
    }

    return map;
  }

  // ═══════════════════════════════════════════════════════════
  // ФАЗА РАССТАНОВКИ БАЗ
  // ═══════════════════════════════════════════════════════════

  private startBasePlacementPhase(): void {
    this.basePlacementPhase = true;
    this.basesToPlace = 3;
    this.isRunning = false;

    // Прячем вражеский остров
    this.enemyZoneContainer.visible = false;

    // Прячем UI
    this.ui.visible = false;

    // Создаём сообщение
    this.placementMessage = new PIXI.Text(
      `ПОСТРОЙТЕ БАЗЫ\nКликните по вашему острову, чтобы указать место базы\nОсталось: ${this.basesToPlace}`,
      {
        fontSize: 20,
        fill: 0xffd700,
        fontWeight: "bold",
        fontFamily: "Arial",
        align: "center",
        wordWrap: true,
        wordWrapWidth: 400,
      },
    );
    this.placementMessage.anchor.set(0.5);
    this.placementMessage.x = Math.floor(this.screenWidth / 2);
    this.placementMessage.y = Math.floor(this.screenHeight / 2);
    this.gameContainer.addChild(this.placementMessage);
  }

  private completeBasePlacement(): void {
    this.basePlacementPhase = false;

    // Убираем сообщение
    this.gameContainer.removeChild(this.placementMessage);
    this.placementMessage.destroy();

    this.ui.visible = true;
    // Настройка ИИ — базы + постройки
    this.setupAIBasesAndBuildings();

    // Показываем вражеский остров
    this.enemyZoneContainer.visible = true;

    // Стартуем игру
    this.isRunning = true;
  }

  private handleBasePlacementClick(tile: MapTile): void {
    // Нельзя ставить на занятую клетку
    if (tile.building) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    // Только на свободные клетки с dopTip >= 2 (суша, пригодно для стройки)
    // 0 = глубокое море, 1 = шельф (только платформы), 2+ = пригодно
    if (tile.dopTip < 2) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    SoundManager.play(Sound.BUILD);

    // Ставим базу бесплатно
    this.playerMap.setBuildingAtStart(tile.mapX, tile.mapY, BuildingType.BASE);
    this.basesToPlace--;

    if (this.basesToPlace <= 0) {
      this.completeBasePlacement();
    } else {
      this.placementMessage.text = `ПОСТРОЙТЕ БАЗЫ\nКликните по вашему острову, чтобы указать место базы\nОсталось: ${this.basesToPlace}`;
    }
  }

  private setupAIBasesAndBuildings(): void {
    const freeTiles = this.enemyMap.getFreeTiles();

    // 1. Ставим базы на клетках с dopTip 8 или 9 (базовые зоны)
    const baseZoneTiles = this.shuffleArray(
      freeTiles.filter((t) => t.dopTip === 8 || t.dopTip === 9),
    );
    const baseCount = Math.min(
      VISIBILITY.ENEMY_START_BASE_COUNT,
      baseZoneTiles.length,
    );
    for (let i = 0; i < baseCount; i++) {
      this.enemyMap.setBuildingAtStart(
        baseZoneTiles[i].mapX,
        baseZoneTiles[i].mapY,
        BuildingType.BASE,
      );
    }

    // 2. Деньги уже установлены из enemyStartingResources в completeBasePlacement
    while (this.AIplayer.StartingBuildEnabled()) {
      this.AIplayer.executeBuild();
    }
  }

  /**
   * Перемешивание массива (Fisher-Yates)
   */
  private shuffleArray<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ═══════════════════════════════════════════════════════════
  // ОБРАБОТКА СОБЫТИЙ
  // ═══════════════════════════════════════════════════════════

  private setupEventHandlers(): void {
    this.enableDragScroll(
      this.playerZoneContainer,
      this.playerMap,
      this.onPlayerMapClick.bind(this),
    );
    this.enableDragScroll(
      this.enemyZoneContainer,
      this.enemyMap,
      this.onEnemyMapClick.bind(this),
    );

    // Дым от старта ракеты
    globalEvents.on(GameEvents.MISSILE_LAUNCHED, (data: any) => {
      const fromTile: MapTile = data.from;
      if (fromTile) {
        const worldPos = fromTile.toGlobal(new PIXI.Point(0, 0));
        this.particleSystem.addLaunchEffect(worldPos.x, worldPos.y);
      }
    });

    // Screen shake при разрушении здания игрока
    globalEvents.on(GameEvents.BUILDING_DESTROYED, (data: any) => {
      if (data.map === this.playerMap) {
        this.screenShake.shake(8, 15, this.gameContainer);
      }
    });
  }

  private enableDragScroll(
    container: PIXI.Container,
    map: GameMap,
    onClick: (e: PIXI.InteractionEvent) => void,
  ): void {
    let dragging = false;
    let dragMoved = false;
    let lastPos = { x: 0, y: 0 };
    const bounds = this.dragBounds;

    container.interactive = true;
    container.buttonMode = false;

    container.on("pointerdown", (e: PIXI.InteractionEvent) => {
      dragging = true;
      dragMoved = false;
      lastPos = e.data.getLocalPosition(container.parent);
    });

    container.on("pointermove", (e: PIXI.InteractionEvent) => {
      if (!dragging) return;
      const pos = e.data.getLocalPosition(container.parent);
      const dx = pos.x - lastPos.x;
      const dy = pos.y - lastPos.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragMoved = true;
      }
      map.x = Math.max(bounds.minX, Math.min(bounds.maxX, map.x + dx));
      map.y = Math.max(bounds.minY, Math.min(bounds.maxY, map.y + dy));
      lastPos = pos;
    });

    container.on("pointerup", (e: PIXI.InteractionEvent) => {
      dragging = false;
      if (!dragMoved) {
        onClick(e);
      }
    });
    container.on("pointerupoutside", () => {
      dragging = false;
    });
  }

  private onPlayerMapClick(event: PIXI.InteractionEvent): void {
    const localPos = event.data.getLocalPosition(this.playerZoneContainer);
    const tile = this.getTileAtPosition(this.playerMap, localPos.x, localPos.y);

    if (!tile) return;

    // Фаза расстановки баз
    if (this.basePlacementPhase) {
      this.handleBasePlacementClick(tile);
      return;
    }

    SoundManager.play(Sound.CLICK);

    // Читаем выбранный режим из UI
    const uiMode = this.ui.getSelectedBuildType();

    if (uiMode === -1) {
      this.toggleSelectTile(tile);
    } else if (uiMode === BuildingType.DESTROY) {
      this.demolishTile(tile);
    } else {
      // Режим стройки
      if (tile.building) {
        // На занятой клетке → снимаем режим стройки, выделяем здание
        this.ui.resetBuildMode();
        this.toggleSelectTile(tile);
      } else {
        this.buildOnTile(tile, uiMode);
        this.deselectTile();
      }
    }
  }

  private onEnemyMapClick(event: PIXI.InteractionEvent): void {
    const localPos = event.data.getLocalPosition(this.enemyZoneContainer);
    const tile = this.getTileAtPosition(this.enemyMap, localPos.x, localPos.y);

    if (!tile) return;

    SoundManager.play(Sound.CLICK);

    if (tile.building) {
      this.ui.updateMonitor(tile.building.buildingType, tile);
    }
    this.attackTile(tile);
  }

  private getTileAtPosition(
    map: GameMap,
    x: number,
    y: number,
  ): MapTile | null {
    // Учитываем смещение карты внутри зоны и изометрическую проекцию
    const localX = x - map.x;
    const localY = y - map.y;
    const grid = isoToCart(localX, localY);
    return map.getTile(Math.round(grid.x), Math.round(grid.y));
  }

  private deselectTile(): void {
    for (const t of this.selectedTiles) {
      t.setSelected(false);
    }
    this.selectedTiles = [];
    this.ui.clearMonitor();
  }

  /** Выделить все здания указанных типов */
  private selectAllByType(types: BuildingType[]): void {
    this.deselectTile();
    for (const bt of types) {
      for (const b of this.playerMap.getBuildings(bt)) {
        if (b.tile) {
          b.tile.setSelected(true);
          this.selectedTiles.push(b.tile);
        }
      }
    }
  }

  /** Выделить/снять выделение с клетки. Только пусковые и вертолётные площадки. */
  private toggleSelectTile(tile: MapTile): void {
    const bt = tile.building?.buildingType;
    const isSelectable = bt === BuildingType.LANCHER || bt === BuildingType.VPP;

    if (!isSelectable) return;

    const idx = this.selectedTiles.indexOf(tile);
    if (idx >= 0) {
      // Уже выделена → снимаем
      tile.setSelected(false);
      this.selectedTiles.splice(idx, 1);
    } else {
      // Добавляем
      tile.setSelected(true);
      this.selectedTiles.push(tile);
    }

    if (tile.building) {
      this.ui.updateMonitor(tile.building.buildingType, tile);
    }
  }

  private buildOnTile(tile: MapTile, buildingType: number): void {
    if (!tile.canBuild(buildingType as BuildingType)) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    if (!this.playerMap.canAfford(buildingType as BuildingType)) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    this.playerMap.spendMoney(buildingType as BuildingType);
    this.playerMap.setBuilding(
      tile.mapX,
      tile.mapY,
      buildingType as BuildingType,
    );
  }

  private handleUpgrade(tile: MapTile): void {
    const building = tile.building;
    if (!building || !building.canUpgrade()) {
      SoundManager.play(Sound.ERROR);
      return;
    }
    const cost = building.getUpgradeCost();
    if (
      !this.playerMap.canAfford(BuildingType.DESTROY) ||
      this.playerMap.money < cost
    ) {
      SoundManager.play(Sound.ERROR);
      return;
    }
    this.playerMap.money -= cost;
    building.upgrade();
    SoundManager.play(Sound.BUILD);
    this.ui.updateMonitor(building.buildingType, tile);
  }

  private handleBuildHelicopter(tile: MapTile): void {
    const building = tile.building;
    if (!building || !building.canBuildHelicopter()) {
      SoundManager.play(Sound.ERROR);
      return;
    }
    const cost = HELICOPTER_STATS.COST;
    if (this.playerMap.money < cost) {
      SoundManager.play(Sound.ERROR);
      return;
    }
    this.playerMap.money -= cost;
    building.startBuildHelicopter();
    SoundManager.play(Sound.BUILD);
    this.ui.updateMonitor(building.buildingType, tile);
  }

  private handleRelocateBuilding(tile: MapTile): void {
    const building = tile.building;
    if (!building || !building.canRelocate()) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    // Ищем случайную свободную клетку DEEP_SEA в радиусе 5
    const map = this.playerMap;
    const cx = tile.mapX;
    const cy = tile.mapY;
    const candidates: MapTile[] = [];

    for (let dx = -5; dx <= 5; dx++) {
      for (let dy = -5; dy <= 5; dy++) {
        if (dx === 0 && dy === 0) continue;
        const tx = cx + dx;
        const ty = cy + dy;
        const t = map.getTile(tx, ty);
        if (t && t.isFreeSea()) {
          candidates.push(t);
        }
      }
    }

    if (candidates.length === 0) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    const target = candidates[Math.floor(Math.random() * candidates.length)];
    building.startRelocate(target.mapX, target.mapY);
    SoundManager.play(Sound.BUILD);
    this.ui.updateMonitor(building.buildingType, tile);
  }

  private demolishTile(tile: MapTile): void {
    if (!tile.building || !this.playerMap.canAfford(BuildingType.DESTROY)) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    this.playerMap.spendMoney(BuildingType.DESTROY);
    tile.demolish();
  }

  private attackTile(tile: MapTile): void {
    if (this.selectedTiles.length === 0) {
      SoundManager.play(Sound.ERROR);
      return;
    }

    for (const selTile of this.selectedTiles) {
      const b = selTile.building;
      if (!b) continue;
      if (!b.canFire() && !b.canLanchHelicopter()) continue;

      if (b.canLanchHelicopter()) {
        this.playerMap.launchHelicopter(selTile, tile, this.gameContainer);
      } else {
        this.playerMap.fireMissile(selTile, tile, this.gameContainer);
      }
    }
  }

  // ═══════════════════════════════════════════════════════════
  // ИГРОВОЙ ЦИКЛ
  // ═══════════════════════════════════════════════════════════

  update(delta: number): void {
    if (!this.isRunning || this.isPaused) return;
    if (this.basePlacementPhase) return;

    this.playerMap.update(delta);
    this.enemyMap.update(delta);
    this.particleSystem.update();
    this.screenShake.update(delta);
    this.updateAdvisorTimers(delta);
    this.ui.update(delta);

    this.playerMap.money +=
      (this.playerMap.getIncome() * delta) / MISC.DELTA_DIVISOR_FOR_INCOME;
    this.enemyMap.money +=
      (this.enemyMap.getIncome() * delta) / MISC.DELTA_DIVISOR_FOR_INCOME;

    this.AIplayer.update(delta);
    this.checkGameOver();
  }

  private checkGameOver(): void {
    if (this.enemyMap.isDefeated()) {
      this.gameWon();
    } else if (this.playerMap.isDefeated()) {
      this.gameLost();
    }
  }

  private gameWon(): void {
    SoundManager.play(Sound.VICTORY);
    this.isRunning = false;
    this.gameTime = (Date.now() - this.startTime) / 1000;
    logger.info("Victory!");

    if (this.callbacks) {
      this.callbacks.onGameEnd({
        victory: true,
        missionId: this.currentMissionId,
        time: this.gameTime,
        damageTaken: this.damageTaken,
        enemiesDestroyed: this.enemiesDestroyed,
      });
    }
  }

  private gameLost(): void {
    SoundManager.play(Sound.DEFEAT);
    this.isRunning = false;
    this.gameTime = (Date.now() - this.startTime) / 1000;
    logger.info("Defeat!");

    if (this.callbacks) {
      this.callbacks.onGameEnd({
        victory: false,
        missionId: this.currentMissionId,
        time: this.gameTime,
        damageTaken: this.damageTaken,
        enemiesDestroyed: this.enemiesDestroyed,
      });
    }
  }

  // ═══════════════════════════════════════════════════════════
  // ПУБЛИЧНЫЕ МЕТОДЫ
  // ═══════════════════════════════════════════════════════════

  resize(width: number, height: number): void {
    this.screenWidth = width;
    this.screenHeight = height;
    this.repositionZones();
    if (this.ui) {
      this.ui.resize(width, height);
    }
  }

  start(): void {
    // Если фаза расстановки баз активна, isRunning включится после её завершения
    if (this.basePlacementPhase) return;
    this.isRunning = true;
  }

  pause(): void {
    this.isPaused = true;
  }

  resume(): void {
    this.isPaused = false;
  }

  destroy(): void {
    this.particleSystem.clear();
    this.gameContainer.destroy({ children: true });
    if (this.ui) {
      this.ui.destroy({ children: true });
    }
  }

  /**
   * Очистить игровые контейнеры (для возврата в метаигру)
   */
  cleanup(): void {
    this.isRunning = false;
    if (this.gameContainer.parent) {
      this.gameContainer.parent.removeChild(this.gameContainer);
    }
    if (this.ui && this.ui.parent) {
      this.ui.parent.removeChild(this.ui);
    }
    this.destroy();
  }
}
