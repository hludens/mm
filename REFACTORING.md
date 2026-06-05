# План рефакторинга проекта "Война островов"

## 1. Вынос "магических цифр" в конфигурационные файлы

### 1.1 Проблема: Магические цифры в коде

**Файл: `src/entities/Helicopter.ts`**

```typescript
let frame = 1;
if (dx > 0) frame++;
if (dy > 0) frame += 2;
// Почему 1, 2, 4? Это направления спрайтов
```

**Файл: `src/entities/GameMap.ts`**

```typescript
// Магические числа в инициализации
money = 100;
radarLevel = 0;
moneyBonus = 1;
buildSpeed = 5;
reloadSpeed = 0;
```

**Файл: `src/core/Game.ts`**

```typescript
// Позиции контейнеров
this.enemyZoneContainer.x = 400;
this.enemyZoneContainer.y = 0;
// Почему 400? Размер зоны просмотра
```

### 1.2 Решение: Создать файл `src/config/GameBalance.ts`

```typescript
/**
 * Балансные конфигурации игры
 * Все "магические числа" вынесены сюда для удобства балансировки
 */

export const STARTING_RESOURCES = {
  MONEY: 100,
  RADAR_LEVEL: 0,
  MONEY_BONUS: 1,
  BUILD_SPEED: 5,
  RELOAD_SPEED: 0,
  INCOME_BASE: 3,
} as const;

// Коэффициенты изометрии
export const ISO_CONFIG = {
  SCALE_X: 0.866, // cos(30°)
  SCALE_Y: 0.5, // sin(30°)
  TILE_WIDTH: 40,
  TILE_HEIGHT: 40,
} as const;

// Зоны экрана
export const SCREEN_ZONES = {
  PLAYER_ZONE_X: 0,
  PLAYER_ZONE_Y: 0,
  ENEMY_ZONE_X: 400,
  ENEMY_ZONE_Y: 0,
  UI_WIDTH: 800,
  UI_HEIGHT: 600,
} as const;

// Бонусы от зданий
export const BUILDING_BONUSES = {
  RADAR_INTERCEPT_BONUS: 0.5, // Шанс перехвата за уровень
  MONEY_INCOME_BONUS: 1, // Бонус дохода за здание
  BUILD_SPEED_BONUS: 0.1, // Бонус скорости за завод
  RELOAD_SPEED_BONUS: 0.1, // Бонус перезарядки за реактор
  REACTOR_MISSILE_DAMAGE: 12, // Бонус урона ракеты за реактор
  FUEL_RELOAD_BONUS: 0.1, // Бонус скорости перезарядки
} as const;

// Физика ракет
export const MISSILE_PHYSICS = {
  GRAVITY: 0.3,
  BASE_DAMAGE: 100,
  DAMAGE_RADIUS_TILES: 1,
  MIN_PEAK_HEIGHT: 20,
  MAX_PEAK_HEIGHT: 50,
} as const;

// Физика вертолётов
export const HELICOPTER_STATS = {
  MAX_SPEED: 3,
  FUEL_BASE: 200,
  LIVE_BASE: 100,
  ATTACK_DISTANCE: 60,
  DESTROY_POWER: 2,
  COST: 50,
  ADVANCED_SPEED_BONUS: 1,
  ADVANCED_LIVE_MULTIPLIER: 1.5,
  ADVANCED_FUEL_MULTIPLIER: 1.5,
  ADVANCED_DISTANCE_BONUS: 10,
  ADVANCED_POWER_BONUS: 1,
} as const;

// Состояния вертолётов (для спрайт-листа)
export const HELICOPTER_FRAMES = {
  UP_LEFT: 1,
  UP_RIGHT: 2,
  DOWN_LEFT: 3,
  DOWN_RIGHT: 4,
} as const;

// Параметры ИИ
export const AI_CONFIG = {
  TICK_RATE_MS: 100,
  REQUIRED_BASES: 3,
  ATTACK_COOLDOWN_MIN: 40,
  ATTACK_COOLDOWN_MAX: 50,
  BUILD_COOLDOWN_MIN: 50,
  BUILD_COOLDOWN_MAX: 100,
  RAZED_LAND_REGENERATION_CHANCE: 0.7,
} as const;

// Советники (кулдауны в тиках)
export const SOVETNIK_COOLDOWNS = {
  RAZVEDKA: 100, //отображает 3-5 случайных строений врага
  UDAR: 150, // неотбиваемый удар 3х3
  ANTIRADAR: 200, // на 15 секунд снижжает число вражеских радаров вдвое.
  REMONT: 180, //  все здания бесплатно  ремонтируются в течении следующих 15 секунд
  SPONSOR: 120, // + 100 монет.
  KAMUFLAZH: 250, // внесение во вражеские данные ложных целей.
} as const;
```

### 1.3 Файл `src/config/TerrainConfig.ts`

```typescript
/**
 * Конфигурация типов местности
 */

export const TERRAIN_TYPES = {
  DEEP_SEA: { id: 0, name: "Глубокое море", buildable: false },
  HILLS: { id: 1, name: "Холмы", buildable: false },
  SHELF: { id: 2, name: "Шельф", buildable: true },
  PLAIN: { id: 3, name: "Поле", buildable: true },
  PRO_ZONE: { id: 4, name: "Зона ПРО", buildable: true, specialFor: "PRO" },
  ZENIT_ZONE: {
    id: 5,
    name: "Зона зениток",
    buildable: true,
    specialFor: "ZENIT",
  },
  COMBINED_ZONE: {
    id: 6,
    name: "Комбинированная зона",
    buildable: true,
    specialFor: "VPP",
  },
  RADAR_ZONE: {
    id: 7,
    name: "Зона радара",
    buildable: true,
    specialFor: "RADAR",
  },
  BASE_ZONE: { id: 8, name: "Зона базы", buildable: true, specialFor: "BASE" },
  UNIVERSAL_ZONE: { id: 9, name: "Универсальная зона", buildable: true },
} as const;
```

## 2. Обработка ошибок и логирование

### 2.1 Создать `src/utils/Logger.ts`

```typescript
/**
 * Система логирования с уровнями
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private static instance: Logger;
  private level: LogLevel = LogLevel.INFO;

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.INFO) {
      console.info(`[INFO] ${message}`, ...args);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  error(message: string, ...args: any[]): void {
    console.error(`[ERROR] ${message}`, ...args);
  }
}

export const logger = Logger.getInstance();
```

### 2.2 Создать `src/utils/ErrorHandler.ts`

```typescript
/**
 * Централизованная обработка ошибок
 */

import { logger } from "./Logger";

export enum GameErrorType {
  INVALID_TILE_COORDINATES = "INVALID_TILE_COORDINATES",
  INSUFFICIENT_FUNDS = "INSUFFICIENT_FUNDS",
  TILE_OCCUPIED = "TILE_OCCUPIED",
  INVALID_BUILDING_TYPE = "INVALID_BUILDING_TYPE",
  ENTITY_NOT_FOUND = "ENTITY_NOT_FOUND",
  TEXTURE_NOT_LOADED = "TEXTURE_NOT_LOADED",
}

export interface GameError {
  type: GameErrorType;
  message: string;
  context?: Record<string, any>;
}

export class ErrorHandler {
  static handle(error: GameError): void {
    logger.error(`Game Error: ${error.type} - ${error.message}`, error.context);

    // В будущем - показ игроку, отправка на сервер и т.д.
  }

  static createError(
    type: GameErrorType,
    message: string,
    context?: Record<string, any>,
  ): GameError {
    return { type, message, context };
  }
}
```

## 3. Рефакторинг архитектуры

### 3.1 Выделить интерфейсы в `src/interfaces/`

```typescript
// src/interfaces/IBuilding.ts
export interface IBuilding {
  buildingType: number;
  live: number;
  maxLive: number;
  state: number;
  isAdvanced: boolean;
  tile: ITile | null;

  canFire(): boolean;
  canIntercept(): boolean;
  takeDamage(damage: number): boolean;
  completeBuild(): void;
}

// src/interfaces/ITile.ts
export interface ITile {
  mapX: number;
  mapY: number;
  tileType: number;
  state: number;
  isVisible: boolean;
  building: IBuilding | null;

  canBuild(buildingType: number): boolean;
  takeDamage(damage: number): boolean;
}

// src/interfaces/IMap.ts
export interface IMap {
  mapWidth: number;
  mapHeight: number;
  money: number;
  radarLevel: number;

  getTile(x: number, y: number): ITile | null;
  getBuildings(type: number): IBuilding[];
  fireMissile(from: ITile, to: ITile): void;
}
```

### 3.2 Создать `src/utils/Pool.ts` для объектного пула

```typescript
/**
 * Пул объектов для переиспользования (ракеты, частицы)
 */

export class ObjectPool<T> {
  private pool: T[] = [];
  private createFn: () => T;
  private resetFn: (obj: T) => void;

  constructor(
    createFn: () => T,
    resetFn: (obj: T) => void,
    initialSize: number = 10,
  ) {
    this.createFn = createFn;
    this.resetFn = resetFn;

    for (let i = 0; i < initialSize; i++) {
      this.pool.push(createFn());
    }
  }

  get(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.createFn();
  }

  release(obj: T): void {
    this.resetFn(obj);
    this.pool.push(obj);
  }

  get size(): number {
    return this.pool.length;
  }
}
```

### 3.3 Создать `src/utils/EventEmitter.ts`

```typescript
/**
 * Система событий для связи компонентов
 */

type EventCallback = (...args: any[]) => void;

export class EventEmitter {
  private listeners: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      for (const callback of callbacks) {
        callback(...args);
      }
    }
  }
}

// Глобальные события игры
export const GameEvents = {
  BUILDING_CREATED: "building:created",
  BUILDING_DESTROYED: "building:destroyed",
  MISSILE_LAUNCHED: "missile:launched",
  MISSILE_HIT: "missile:hit",
  HELICOPTER_LAUNCHED: "helicopter:launched",
  MONEY_CHANGED: "money:changed",
  GAME_OVER: "game:over",
  VICTORY: "game:victory",
} as const;
```

## 4. Улучшение TypeScript типизации

### 4.1 Заменить `any` на конкретные типы

```typescript
// БЫЛО
private textures: Record<string, any> = {};

// СТАЛО
private textures: Map<string, PIXI.Texture> = new Map();
```

### 4.2 Использовать `readonly` для констант

```typescript
// БЫЛО
public mapWidth: number;

// СТАЛО
public readonly mapWidth: number;
```

### 4.3 Заменить цепочки `if-else` на `switch` или `Map`

```typescript
// БЫЛО
if (buildingType === BuildingType.LANCHER) { ... }
else if (buildingType === BuildingType.PRO) { ... }

// СТАЛО
const handlers = new Map<BuildingType, () => void>([
    [BuildingType.LANCHER, () => this.handleLancher()],
    [BuildingType.PRO, () => this.handlePRO()],
]);
handlers.get(buildingType)?.();
```

## 5. Тесты

### 5.1 Добавить тесты для миссий

```typescript
// tests/core/MissionManager.test.ts
describe("MissionManager", () => {
  test("загрузка миссий из JSON", async () => {
    await missionManager.loadMissions();
    const missions = missionManager.getAllMissions();
    expect(missions.length).toBeGreaterThan(0);
  });

  test("получение миссии по ID", () => {
    const mission = missionManager.getMission("mission_1");
    expect(mission).not.toBeNull();
    expect(mission?.name).toBe("Первая миссия");
  });
});
```

### 5.2 Добавить интеграционные тесты

```typescript
// tests/integration/GameFlow.test.ts
describe("Game Flow", () => {
  test("полный цикл строительства", () => {
    const game = new Game(mockApp);
    // Выбрать здание
    game.selectBuild(BuildingType.LANCHER);
    // Кликнуть на тайл
    game.clickTile(2, 2);
    // Подождать строительство
    game.tick(100);
    // Проверить что здание построено
    expect(game.playerMap.getTile(2, 2)?.building).toBeDefined();
  });
});
```

## 6. Оптимизация производительности

### 6.1 Пространственное хеширование для поиска тайлов

```typescript
// src/utils/SpatialHash.ts
export class SpatialHash<T> {
  private cellSize: number;
  private cells: Map<string, T[]> = new Map();

  constructor(cellSize: number = 100) {
    this.cellSize = cellSize;
  }

  private getKey(x: number, y: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    return `${cx},${cy}`;
  }

  insert(x: number, y: number, item: T): void {
    const key = this.getKey(x, y);
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }
    this.cells.get(key)!.push(item);
  }

  query(x: number, y: number, radius: number): T[] {
    const results: T[] = [];
    const minX = Math.floor((x - radius) / this.cellSize);
    const maxX = Math.floor((x + radius) / this.cellSize);
    const minY = Math.floor((y - radius) / this.cellSize);
    const maxY = Math.floor((y + radius) / this.cellSize);

    for (let cx = minX; cx <= maxX; cx++) {
      for (let cy = minY; cy <= maxY; cy++) {
        const key = `${cx},${cy}`;
        const items = this.cells.get(key);
        if (items) {
          results.push(...items);
        }
      }
    }

    return results;
  }
}
```

### 6.2 Ленивая загрузка текстур

```typescript
// src/utils/TextureManager.ts
export class TextureManager {
  private cache: Map<string, PIXI.Texture> = new Map();
  private loading: Map<string, Promise<PIXI.Texture>> = new Map();

  async getTexture(
    key: string,
    path?: string,
  ): Promise<PIXI.Texture | undefined> {
    // Проверяем кэш
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // Проверяем загрузку
    if (this.loading.has(key)) {
      return this.loading.get(key)!;
    }

    // Загружаем
    if (path) {
      const promise = PIXI.Texture.fromURL(path);
      this.loading.set(key, promise);
      const texture = await promise;
      this.cache.set(key, texture);
      this.loading.delete(key);
      return texture;
    }

    return undefined;
  }
}
```

## 7. Улучшение UX

### 7.1 Добавить подсказки при наведении (Tooltip)

```typescript
// src/ui/Tooltip.ts
export class Tooltip {
  private container: PIXI.Container;
  private text: PIXI.Text;

  show(content: string, x: number, y: number): void {
    this.text.text = content;
    this.container.x = x;
    this.container.y = y;
    this.container.visible = true;
  }

  hide(): void {
    this.container.visible = false;
  }
}
```

## 8. Структура папок после рефакторинга

```
src/
├── index.ts
├── index.html
│
├── config/                     # Конфигурационные файлы
│   ├── GameBalance.ts          # Балансные константы
│   ├── TerrainConfig.ts        # Конфигурация местности
│   └── BuildingConfig.ts       # Конфигурация зданий
│
├── core/                       # Ядро игры
│   ├── Game.ts
│   ├── EnemyAI.ts
│   └── MissionManager.ts
│
├── entities/                   # Игровые объекты
│   ├── Building.ts
│   ├── GameMap.ts
│   ├── Helicopter.ts
│   ├── MapTile.ts
│   └── Missile.ts
│
├── interfaces/                 # TypeScript интерфейсы
│   ├── IBuilding.ts
│   ├── ITile.ts
│   └── IMap.ts
│
├── ui/                         # Интерфейс
│   ├── GameUI.ts
│   ├── IconButton.ts
│   ├── ProgressBar.ts
│   ├── Tooltip.ts
│   └── ContextMenu.ts
│
└── utils/                      # Утилиты
    ├── Constants.ts
    ├── IsometricUtils.ts
    ├── ParticleSystem.ts
    ├── SoundManager.ts
    ├── Logger.ts
    ├── ErrorHandler.ts
    ├── EventEmitter.ts
    ├── ObjectPool.ts
    ├── SpatialHash.ts
    └── TextureManager.ts
```

---

## Приоритеты рефакторинга

### Высший припритет (критично)

1. ✅ Вынести магические цифры в `GameBalance.ts`
2. ✅ Добавить `ObjectPool` для ракет и частиц
3. ✅ Исправить `any` типы
4. ✅ Добавить `EventEmitter`

### Средний приоритет (улучшения)

5. Создать систему логирования
6. Добавить интерфейсы в `interfaces/`
7. Оптимизировать поиск тайлов через `SpatialHash`
8. Добавить ленивую загрузку текстур

### Низкий приоритет (nice to have)

9. Добавить Tooltip
10. Добавить ContextMenu
11. Интеграционные тесты

Refactor `BuildingConfig` into a single object containing all building data (name, description, atlas name, stats, and AI allowed tiles).

- Update `MapTile` to distinguish between visual terrain (sea, hills, plain) and AI/strategic data (0-9).
- Implement the "Fog of War" logic where terrain is always visible, but buildings are only visible if the tile is "discovered".
- Refactor building construction and initialization to use the new config.
  - `BuildingType`, `TileState`, `TileType`.
  - The big `BUILDING_CONFIGS` object.
  - Remove redundant arrays (`BUILDING_NAMES`, etc.).

  - Update `constructor` and `init` to accept/use the new structure.
  - Ensure it uses `config.atlasName`.

  - Add `visualType: TileType`.
  - Add `aiData: number`.
  - Add `isDiscovered: boolean`.
  - Update `init` to set these based on the logic provided by the user.
  - Update rendering/visibility logic.

  - Update map creation to pass the correct values to tiles.
  - Implement discovery mechanism (placeholder or basic trigger).

- _Constants_: Define `BuildingConfig`. Populate it with all data from previous files.
- _MapTile_: Change how it handles terrain and buildings.
- _GameMap_: When creating a tile, pass the raw number for `aiData` and calculate `visualType`.

- The user mentioned: "For the displayed map all cells > 3 turn into 2 (plain). For AI, we need original numbers."
- Terrain types: 0=sea, 1=hills, 2=shelf/plain. Everything else (4-9) is visually a plain (2).

- "As long as the player hasn't seen the cell, they see only terrain (sea, hills, plain)."
- "Once discovered, they see last known info."
