/**
 * Балансные конфигурации игры
 * Все "магические числа" вынесены сюда для удобства балансировки
 */

// ═══════════════════════════════════════════════════════════════
// НАЧАЛЬНЫЕ РЕСУРСЫ
// ═══════════════════════════════════════════════════════════════

export const STARTING_RESOURCES = {
  MONEY: 100,
  RADAR_LEVEL: 5,
  MONEY_BONUS: 1,
  BUILD_SPEED: 5,
  RELOAD_SPEED: 0,
  INCOME_BASE: 3,
} as const;

// ═══════════════════════════════════════════════════════════════
// ЭКОНОМИКА
// ═══════════════════════════════════════════════════════════════

export const ECONOMY = {
  BASE_INCOME: 3, // Базовый доход за тик
  INCOME_BONUS_PER_MONEY_BUILDING: 1, // Бонус дохода за фин. центр
  BUILD_SPEED_BONUS_PER_FACTORY: 0.1, // Бонус скорости за завод
  RELOAD_SPEED_BONUS_PER_REACTOR: 0.1, // Бонус перезарядки за реактор
  MISSILE_DAMAGE_BONUS_PER_REACTOR: 12, // Бонус урона ракеты за реактор
  BUILD_SPEED_HP_BONUS: 10, // Бонус HP за скорость строительства
} as const;

// ═══════════════════════════════════════════════════════════════
// ФИЗИКА РАКЕТ
// ═══════════════════════════════════════════════════════════════

export const MISSILE_PHYSICS = {
  GRAVITY: 0.3,
  BASE_DAMAGE: 100,
  DAMAGE_RADIUS_TILES: 2,
  MIN_PEAK_HEIGHT: 20,
  MAX_PEAK_HEIGHT: 200, // MIN + 30
  MAX_INTERCEPTS: 3,
  HIT_DISTANCE: 25,
  TRAIL_SPAWN_INTERVAL: 2, // Каждые N кадров
  RANDOM_OFFSET: 30,
  PRO_DEFENSE_RADIUS_TILES: 3,
  ALARM_LINE_COUNT: 3,
} as const;

// ═══════════════════════════════════════════════════════════════
// ФИЗИКА ВЕРТОЛЁТОВ
// ═══════════════════════════════════════════════════════════════

export const HELICOPTER_STATS = {
  MAX_SPEED: 5,
  FUEL_BASE: 400,
  LIVE_BASE: 100,
  ATTACK_DISTANCE: 160,
  DESTROY_POWER: 4,
  COST: 50,
  // Множители для улучшенной версии
  ADVANCED_SPEED_BONUS: 1,
  ADVANCED_LIVE_MULTIPLIER: 1.5,
  ADVANCED_FUEL_MULTIPLIER: 1.5,
  ADVANCED_DISTANCE_BONUS: 10,
  ADVANCED_POWER_BONUS: 1,
} as const;

// ═══════════════════════════════════════════════════════════════
// НАСТРОЙКИ ИИ
// ═══════════════════════════════════════════════════════════════

export const AI_CONFIG = {
  TICK_RATE_MS: 100,
  REQUIRED_BASES: 3,
  ATTACK_COOLDOWN_MIN: 40,
  ATTACK_COOLDOWN_MAX: 50,
  BUILD_COOLDOWN_MIN: 50,
  BUILD_COOLDOWN_MAX: 100,
  STARTING_MONEY: 10000,
} as const;

// ═══════════════════════════════════════════════════════════════
// СОВЕТНИКИ
// ═══════════════════════════════════════════════════════════════

export enum AdvisorType {
  RAZVEDKA = 0, // Разведка: отображает 3-5 случайных строений врага
  UDAR = 1, // Удар: неотбиваемый удар 3х3
  ANTIRADAR = 2, // Антирадар: на 15 сек снижает число вражеских радаров вдвое
  REMONT = 3, // Ремонт: все здания бесплатно ремонтируются 15 секунд
  SPONSOR = 4, // Спонсор: +100 монет
  KAMUFLAZH_SOV = 5, // Камуфляж: внесение во вражеские данные ложных целей
  MASS_INTERCEPT = 6, // Массовый перехват: +3 радара, +0.1 точности ПРО, двойной радиус
}

export const ADVISOR_CONFIG: Record<
  number,
  {
    name: string;
    description: string;
    cooldown: number; // кадров
    icon: string;
  }
> = {
  [AdvisorType.RAZVEDKA]: {
    name: "Спутниковая разведка",
    description: "Отображает 3-5 случайных строений врага",
    cooldown: 600, // ~10 сек при 60fps
    icon: "razvedka",
  },
  [AdvisorType.UDAR]: {
    name: "Точечный удар",
    description: "Неотбиваемый удар 3х3",
    cooldown: 900,
    icon: "udar",
  },
  [AdvisorType.ANTIRADAR]: {
    name: "РЭБ",
    description: "На 15 секунд снижает число вражеских радаров вдвое",
    cooldown: 1200,
    icon: "antiradar",
  },
  [AdvisorType.REMONT]: {
    name: "Аварийный ремонт",
    description: "Все здания бесплатно ремонтируются 15 секунд",
    cooldown: 1080,
    icon: "remont",
  },
  [AdvisorType.SPONSOR]: {
    name: "Спонсорский пакет",
    description: "+100 монет",
    cooldown: 720,
    icon: "sponsor",
  },
  [AdvisorType.KAMUFLAZH_SOV]: {
    name: "Камуфляж",
    description: "Вносит ложные цели в разведданные врага",
    cooldown: 1500,
    icon: "kamufly",
  },
  [AdvisorType.MASS_INTERCEPT]: {
    name: "Массовый перехват",
    description: "+3 радара, +0.1 точности ПРО, двойной радиус на 15 сек",
    cooldown: 1200,
    icon: "massintercept",
  },
};

export const ADVISOR_UPGRADE_COST = 200;
export const ADVISOR_COOLDOWN_REDUCTION_PER_LEVEL = 0.9; // -10% кулдауна за уровень

// ═══════════════════════════════════════════════════════════════
// ПРОЧИЕ КОНСТАНТЫ
// ═══════════════════════════════════════════════════════════════

export const MISC = {
  BUILD_START_MIN_LIVE: 30,
  HELICOPTER_TARGET_DIVISOR: 3,
  DELTA_DIVISOR_FOR_INCOME: 60,
  DELTA_DIVISOR_FOR_BUILD_SPEED: 8,
  BUILD_SPEED_HP_BONUS: 10,
} as const;

// ═══════════════════════════════════════════════════════════════
// ЗЕНИТНАЯ ОБОРОНА
// ═══════════════════════════════════════════════════════════════

export const ZENIT = {
  RANGE: 150,
  DAMAGE: 15,
  FIRE_INTERVAL: 30,
} as const;

// ═══════════════════════════════════════════════════════════════
// ПАРАМЕТРЫ ДАЛЬНОСТИ ВИДИМОСТИ
// ═══════════════════════════════════════════════════════════════

export const VISIBILITY = {
  ENEMY_START_BASE_COUNT: 3,
  ENEMY_MIN_LAUNCHERS: 2,
  ENEMY_MAX_LAUNCHERS: 5,
  ENEMY_MIN_PRO: 1,
  ENEMY_MAX_PRO: 3,
  ENEMY_MIN_ZENIT: 1,
  ENEMY_MAX_ZENIT: 3,
} as const;
