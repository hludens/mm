// Настройки экрана
export const SCREEN_CONFIG = {
  PLAYER_ZONE_X: 100,
  PLAYER_ZONE_Y: 50,

  ENEMY_ZONE_X: 700,
  ENEMY_ZONE_Y: 50,
  DEFAULT_WIDTH: 1200,
  DEFAULT_HEIGHT: 800,
} as const;

// Изометрические параметры
export const ISO_CONFIG = {
  SCALE_X: 0.866,
  SCALE_Y: 0.5,
  TILE_WIDTH: 84,
  TILE_HEIGHT: 84,
} as const;

// Размеры карты по умолчанию
export const DEFAULT_MAP_WIDTH = 12;
export const DEFAULT_MAP_HEIGHT = 12;

// Индивидуальные экспорты для обратной совместимости
export const TILE_WIDTH = ISO_CONFIG.TILE_WIDTH;
export const TILE_HEIGHT = ISO_CONFIG.TILE_HEIGHT;
export const ISO_SCALE_X = ISO_CONFIG.SCALE_X;
export const ISO_SCALE_Y = ISO_CONFIG.SCALE_Y;

// Типы тайлов местности для визуального отображения
export enum TileType {
  DEEP_SEA = 0, // Глубокое море
  SHELF = 1, //  море
  PLAIN = 2, // Равнина
  HILLS = 3, // Холмы (все  остальные типы для AIигрока)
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
    cost: 15000,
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
    description: "Маскировка под дорогое здание",
    atlasName: "launcher",
    buildSpeed: 0.5,
    live: 30,
    cost: 30,
    aiAllowedTiles: [2, 9],
  },
};

/**
 * Стартовые ресурсы из миссии — переопределяют GameBalance.STARTING_RESOURCES
 */
export interface StartingResources {
  startingMoney: number;
  radarLevel: number;
  moneyBonus: number;
  buildSpeed: number;
  reloadSpeed: number;
  incomeBase: number;
  lockedBuildings?: number[];
}
