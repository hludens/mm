// Типы тайлов местности для визуального отображения
export enum TileType {
  DEEP_SEA = 0, // Глубокое море
  SHELF = 1, // Глубокое море
  PLAIN = 2, // Равнина (все  остальные типы для AIигрока)
  HILLS = 3, // Холмы
  SEA_PLAN = 4, //
}

// Типы зданий
export enum BuildingType {
  LANCHER = 0, // Ракетная пусковая
  PRO = 1, // ПУ ПРО
  ZENIT = 2, // Зенитная пушка
  VPP = 3, // Вертолётная  база
  SEA_PLAN = 4, // Морская платформа
  MIS_UB = 5, // Ракетная подводная лодка
  RADAR = 6, // Радар
  MONEY = 7, // Финансовый центр
  BUILD = 8, // Завод
  FUEL = 9, // Ядерный реактор
  BASE = 10, // База
  BASE_UB = 11, // Подводная лодка-командный центр
  DESTROY = 12, // Снос
  HELI = 13, // Вертолёт
  KAMUFLAZH = 14, // Камуфляж
}

// Состояния  тайла (логическое состояние)
export enum TileState {
  NO_USE = -1, // Не используется
  FREE = 0, // Свободно для строительства
  BUILD = 1, // Строится
  READY = 2, // Готово к использованию
  RELOAD = 3, // Перезарядка
  DESTROY = 4, // Разрушено
  SELECTED = 5, // Выбрано игроком
  ONLY_SEA_PLAN = 6,
  ONLY_UBOAT = 7,
}

/**
 * Единый конфиг для всех зданий.
 * Содержит все параметры: от визуальных до логики ИИ.

 */
export interface BuildingConfig {
  name: string;
  description: string;
  atlasName: string; // Имя спрайта в атласе (без префикса и номера кадра)
  buildSpeed: number;
  live: number;
  cost: number;
  aiAllowedTiles: number[]; // Какие цифры на карте подходят для этого здания (0-9)
}

export const BUILDING_CONFIGS: Record<number, BuildingConfig> = {
  [BuildingType.LANCHER]: {
    name: "Ракетная пусковая",
    description: "Атака ракетами",
    atlasName: "launcher",
    buildSpeed: 0.3,
    live: 100,
    cost: 100,
    aiAllowedTiles: [2, 9],
  },

  [BuildingType.PRO]: {
    name: "ПУ ПРО",
    description: "Перехват ракет",
    atlasName: "pro",
    buildSpeed: 0.35,
    live: 80,
    cost: 75,
    aiAllowedTiles: [4, 6, 9],
  },

  [BuildingType.ZENIT]: {
    name: "Зенитная пушка",
    description: "Защита от вертолётов",
    atlasName: "zenit",
    buildSpeed: 0.4,
    live: 110,
    cost: 30,
    aiAllowedTiles: [5, 6, 9],
  },
  [BuildingType.VPP]: {
    name: "Вертолётная база",
    description: "Производство вертолётов",
    atlasName: "vpp",
    buildSpeed: 0.2,
    live: 60,
    cost: 100,
    aiAllowedTiles: [2, 9],
  },
  [BuildingType.SEA_PLAN]: {
    name: "Морская платформа",
    description: "Расширение территории",
    atlasName: "sea_platform",
    buildSpeed: 0.1,
    live: 1000,
    cost: 30,
    aiAllowedTiles: [1],
  },
  [BuildingType.MIS_UB]: {
    name: "Ракетная подлодка",
    description: "Мобильная платформа",
    atlasName: "amis_ub",
    buildSpeed: 0.15,
    live: 200,
    cost: 250,
    aiAllowedTiles: [0],
  },
  [BuildingType.RADAR]: {
    name: "Радар",
    description: "Улучшение ПРО",
    atlasName: "radar",
    buildSpeed: 0.2,
    live: 40,
    cost: 150,
    aiAllowedTiles: [7, 8, 9],
  },
  [BuildingType.MONEY]: {
    name: "Финансовый центр",
    description: "Увеличение дохода",
    atlasName: "money",
    buildSpeed: 0.1,
    live: 80,
    cost: 500,
    aiAllowedTiles: [8, 9],
  },
  [BuildingType.BUILD]: {
    name: "Завод",
    description: "Ускорение строительства",
    atlasName: "factory",
    buildSpeed: 0.2,
    live: 80,
    cost: 300,
    aiAllowedTiles: [8, 9],
  },
  [BuildingType.FUEL]: {
    name: "Ядерный реактор",
    description: "Ускорение перезарядки",
    atlasName: "fuel",
    buildSpeed: 0.15,
    live: 50,
    cost: 400,
    aiAllowedTiles: [8, 9],
  },
  [BuildingType.BASE]: {
    name: "База",
    description: "Главная база",
    atlasName: "base",
    buildSpeed: 90,
    live: 300,
    cost: 0,
    aiAllowedTiles: [8, 9],
  },
  [BuildingType.BASE_UB]: {
    name: "Подводная лодка-база",
    description: "Мобильная база",
    atlasName: "base_ub",
    buildSpeed: 0.1,
    live: 350,
    cost: 1500,
    aiAllowedTiles: [0],
  },
  [BuildingType.DESTROY]: {
    name: "Снос",
    description: "Работы по сносу",
    atlasName: "unknown",
    buildSpeed: 0.15,
    live: 0,
    cost: 5,
    aiAllowedTiles: [2, 4, 5, 6, 7, 8, 9],
  },
  [BuildingType.KAMUFLAZH]: {
    name: "Камуфляж",
    description: "Скрытие объектов",
    atlasName: "unknown",
    buildSpeed: 0.1,
    live: 50,
    cost: 200,
    aiAllowedTiles: [9],
  },
};

// Спецспособности (Советники)
export enum SovetnikType {
  RAZVEDKA = 20,
  UDAR = 21,
  ANTIRADAR = 22,
  REMONT = 23,

  SPONSOR = 24,
  KAMUFLAZH_SOV = 25,
}

// Экономика
export const ECONOMY = {
  BASE_INCOME: 3,
  INCOME_BONUS_PER_MONEY_BUILDING: 1,
  BUILD_SPEED_BONUS_PER_FACTORY: 0.1,

  RELOAD_SPEED_BONUS_PER_REACTOR: 0.1,
  MISSILE_DAMAGE_BONUS_PER_REACTOR: 12,
  BUILD_SPEED_HP_BONUS: 10,
} as const;

// Физика ракет
export const MISSILE_PHYSICS = {
  GRAVITY: 0.3,
  BASE_DAMAGE: 100,

  DAMAGE_RADIUS_TILES: 1,
  MIN_PEAK_HEIGHT: 20,
  MAX_PEAK_HEIGHT: 50,
  MAX_INTERCEPTS: 3,
  HIT_DISTANCE: 15,
  TRAIL_SPAWN_INTERVAL: 2,
  RANDOM_OFFSET: 30,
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

// Настройки ИИ
export const AI_CONFIG = {
  TICK_RATE_MS: 100,
  REQUIRED_BASES: 3,
  ATTACK_COOLDOWN_MIN: 40,

  ATTACK_COOLDOWN_MAX: 50,
  BUILD_COOLDOWN_MIN: 50,
  BUILD_COOLDOWN_MAX: 100,
  STARTING_MONEY: 10000,
} as const;

// Настройки экрана
export const SCREEN_CONFIG = {
  PLAYER_ZONE_X: 0,
  PLAYER_ZONE_Y: 0,

  ENEMY_ZONE_X: 400,
  ENEMY_ZONE_Y: 0,
  DEFAULT_WIDTH: 800,
  DEFAULT_HEIGHT: 600,
  MAP_CLICK_TILE_DIVISOR: 40,
} as const;

// Изометрические параметры
export const ISO_CONFIG = {
  SCALE_X: 0.866,
  SCALE_Y: 0.5,
  TILE_WIDTH: 40,
  TILE_HEIGHT: 40,
} as const;

// Вероятности спавна (для генератора)
export const PROBABILITY = {
  RAZED_LAND_REGENERATION: 0.7,
  BASE_ZONE_SPAWN_CHANCE: 0.8,

  SPECIAL_ZONE_SPAWN_CHANCE: 0.6,
  HILLS_SPAWN_CHANCE: 0.3,
  PLAIN_SPAWN_CHANCE: 0.5,
} as const;

// Советники (кулдауны в тиках)
export const SOVETNIK_COOLDOWNS = {
  RAZVEDKA: 100,
  UDAR: 150,
  ANTIRADAR: 200,

  REMONT: 180,
  SPONSOR: 120,
  KAMUFLAZH: 250,
  ANTIRADAR_DURATION: 200,
} as const;

// Прочие константы
export const MISC = {
  BUILD_START_MIN_LIVE: 30,
  PRO_INTERCEPT_EFFECTIVENESS_MIN: 5,

  PRO_INTERCEPT_EFFECTIVENES_MAX: 10,
  HELICOPTER_TARGET_DIVISOR: 3,
  DELTA_DIVISOR_FOR_INCOME: 60,
  DELTA_DIVISOR_FOR_BUILD_SPEED: 8,
} as const;

export const VISIBILITY = {
  PLAYER_START_RADIUS: 3,
  ENEMY_START_BASE_COUNT: 3,
  ENEMY_MIN_LAUNCHERS: 2,
  ENEMY_MAX_LAUNCHERS: 5,
  ENEMY_MIN_PRO: 1,

  ENEMY_MAX_PRO: 3,
  ENEMY_MIN_ZENIT: 1,
  ENEMY_MAX_ZENIT: 3,
} as const;

// Размеры карты по умолчанию
export const DEFAULT_MAP_WIDTH = 12;
export const DEFAULT_MAP_HEIGHT = 12;
