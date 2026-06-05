/**
 * Вертолёт
 */
import * as PIXI from "pixi.js";
import { MapTile } from "./MapTile";
import { ParticleSystem } from "../utils/ParticleSystem";
import { SoundManager, Sound } from "../utils/SoundManager";
import { HELICOPTER_STATS, MISC } from "../config/GameBalance";
import { GameEvents, globalEvents } from "../utils/EventEmitter";
import { TextureManager } from "../utils/TextureManager";
import { isoToCart } from "../utils/IsometricUtils";

// ═══════════════════════════════════════════════════════════════
// КОНСТАНТЫ ВЕРТОЛЁТА
// ═══════════════════════════════════════════════════════════════

const HELI_MAX_SPEED = HELICOPTER_STATS.MAX_SPEED;
const HELI_FUEL_BASE = HELICOPTER_STATS.FUEL_BASE;
const HELI_LIVE_BASE = HELICOPTER_STATS.LIVE_BASE;
const HELI_ATTACK_DISTANCE = HELICOPTER_STATS.ATTACK_DISTANCE;
const HELI_DESTROY_POWER = HELICOPTER_STATS.DESTROY_POWER;
const HELI_ADVANCED_SPEED_BONUS = HELICOPTER_STATS.ADVANCED_SPEED_BONUS;
const HELI_ADVANCED_LIVE_MULTIPLIER = HELICOPTER_STATS.ADVANCED_LIVE_MULTIPLIER;
const HELI_ADVANCED_FUEL_MULTIPLIER = HELICOPTER_STATS.ADVANCED_FUEL_MULTIPLIER;
const HELI_ADVANCED_DISTANCE_BONUS = HELICOPTER_STATS.ADVANCED_DISTANCE_BONUS;
const HELI_ADVANCED_POWER_BONUS = HELICOPTER_STATS.ADVANCED_POWER_BONUS;
const HELI_TARGET_DIVISOR = MISC.HELICOPTER_TARGET_DIVISOR;

// Направления спрайтов (3 кадра на направление: 0-аним, 1-аним, 2-выстрел)
const DIR_RIGHT = 0;
const DIR_UP = 1;
const DIR_LEFT = 2;
const DIR_DOWN = 3;
const ANIM_SPEED = 15; // тиков между сменой кадра (~4fps при 60fps)

enum HelicopterState {
  MOVE,
  ATTACK,
  RETURN,
  ATTACK_HELI,
}

export class Helicopter extends PIXI.Container {
  // База (откуда вылетел)
  public readonly base: MapTile;

  // Цель для атаки
  public target: MapTile | null;

  // Цель-вертолёт для атаки
  public targetHelicopter: Helicopter | null = null;

  // Текущее состояние
  private state: HelicopterState = HelicopterState.MOVE;

  // Координаты цели
  private targetX: number = 0;
  private targetY: number = 0;

  // Параметры
  public live: number;
  public fuel: number;
  private readonly maxSpeed: number;
  private readonly attackDistance: number;
  private readonly destroyPower: number;

  // Скорость
  private dx: number = 0;
  private dy: number = 0;

  // Спрайты
  private readonly sprite: PIXI.Sprite;
  private useSpriteSheet: boolean = false;
  private currentDir: number = DIR_RIGHT;
  private animFrame: number = 0;
  private animTimer: number = 0;

  // Система частиц
  private readonly particleSystem: ParticleSystem;

  // Менеджер текстур
  private readonly textureManager: TextureManager;

  // Флаг принадлежности
  public readonly isEnemy: boolean;

  // Мировые координаты базы
  private baseWorldX: number = 0;
  private baseWorldY: number = 0;

  // Альтернативная цель (если основная уничтожена)
  private alternativeTarget: MapTile | null = null;

  // Флаг видимости
  public isVisible: boolean = false;

  // Коллбек раскрытия клетки при пролёте
  public onRevealCell: ((gridX: number, gridY: number) => void) | null = null;
  private lastRevealedTileX: number = -999;
  private lastRevealedTileY: number = -999;

  // Смещение карты противника (чтобы перевести экранные координаты в локальные карты)
  public revealMapOffsetX: number = 0;
  public revealMapOffsetY: number = 0;

  // Коллбек проверки зенитного огня (возвращает урон, если зенитка стреляет)
  public onCheckAntiAir: (() => number) | null = null;

  // Коллбек поиска новой цели (возвращает тайл с вражеским зданием или null)
  public onFindNewTarget: (() => MapTile | null) | null = null;

  constructor(
    base: MapTile,
    target: MapTile | null,
    particleSystem: ParticleSystem,
    textures: TextureManager,
    isAdvanced: boolean = false,
    isEnemy: boolean = false,
  ) {
    super();

    this.base = base;
    this.target = target;
    this.particleSystem = particleSystem;
    this.isEnemy = isEnemy;
    this.textureManager = textures;

    // Настройка параметров
    this.live = isAdvanced
      ? HELI_LIVE_BASE * HELI_ADVANCED_LIVE_MULTIPLIER
      : HELI_LIVE_BASE;
    this.fuel = isAdvanced
      ? HELI_FUEL_BASE * HELI_ADVANCED_FUEL_MULTIPLIER
      : HELI_FUEL_BASE;
    this.maxSpeed = isAdvanced
      ? HELI_MAX_SPEED + HELI_ADVANCED_SPEED_BONUS
      : HELI_MAX_SPEED;
    this.attackDistance = isAdvanced
      ? HELI_ATTACK_DISTANCE + HELI_ADVANCED_DISTANCE_BONUS
      : HELI_ATTACK_DISTANCE;
    this.destroyPower = isAdvanced
      ? HELI_DESTROY_POWER + HELI_ADVANCED_POWER_BONUS
      : HELI_DESTROY_POWER;

    // Создаём спрайт (приоритет — кадры из спрайт-листа)
    this.sprite = new PIXI.Sprite();
    this.sprite.anchor.set(0.5);
    this.addChild(this.sprite);

    const heliFrame = this.textureManager.getTexture("heli0000");
    if (heliFrame) {
      this.useSpriteSheet = true;
      this.sprite.texture = heliFrame;
    } else {
      const fallback = this.textureManager.getTexture("helicopter");
      if (fallback) this.sprite.texture = fallback;
    }

    // Позиционируем (глобальные координаты — контейнер без смещения)
    const baseGlobal = base.toGlobal(new PIXI.Point(0, 0));
    this.x = baseGlobal.x;
    this.y = baseGlobal.y;
    this.baseWorldX = this.x;
    this.baseWorldY = this.y;

    // Устанавливаем цель
    if (target) {
      this.setTarget(target);
    }

    SoundManager.play(Sound.HELICOPTER);
  }

  /**
   * Инициализация для атаки вражеского вертолёта
   */
  initAttackHelicopter(_base: MapTile, targetHeli: Helicopter): void {
    this.targetHelicopter = targetHeli;
    this.state = HelicopterState.ATTACK_HELI;

    const bg = _base.toGlobal(new PIXI.Point(0, 0));
    this.x = bg.x;
    this.y = bg.y;
    this.baseWorldX = this.x;
    this.baseWorldY = this.y;

    this.setTargetHelicopter(targetHeli);
  }

  /**
   * Установить цель
   */
  setTarget(target: MapTile): void {
    this.target = target;
    const t = target.toGlobal(new PIXI.Point(0, 0));
    this.targetX = t.x;
    this.targetY = t.y;
    this.state = HelicopterState.MOVE;
  }

  /**
   * Установить цель-вертолёт
   */
  setTargetHelicopter(heli: Helicopter): void {
    this.targetHelicopter = heli;
    this.targetX = heli.x;
    this.targetY = heli.y;
    this.state = HelicopterState.ATTACK_HELI;
  }

  /**
   * Обновление вертолёта
   */
  update(delta: number): boolean {
    if (this.live <= 0) {
      this.destroy();
      return true;
    }

    switch (this.state) {
      case HelicopterState.MOVE:
        this.updateMove(delta);
        break;
      case HelicopterState.ATTACK:
        this.updateAttack(delta);
        break;
      case HelicopterState.RETURN:
        this.updateReturn(delta);
        break;
      case HelicopterState.ATTACK_HELI:
        this.updateAttackHeli(delta);
        break;
    }

    // Раскрываем туман войны во всех состояниях
    this.checkVisibility();

    return false;
  }

  /**
   * Обновление движения к цели
   */
  private updateMove(delta: number): void {
    this.fuel--;
    this.updateAnimation(false);

    this.x += this.dx;
    this.y += this.dy;

    // Проверяем достижение цели
    const dist = Math.sqrt(
      Math.pow(this.targetX - this.x, 2) + Math.pow(this.targetY - this.y, 2),
    );

    if (dist < this.attackDistance) {
      this.state = HelicopterState.ATTACK;
    }

    // Проверяем топливо
    if (this.fuel <= 0) {
      this.returnToBase();
    }
  }

  /**
   * Обновление атаки
   */
  private updateAttack(delta: number): void {
    const dist = Math.sqrt(
      Math.pow(this.targetX - this.x, 2) + Math.pow(this.targetY - this.y, 2),
    );

    this.updateAnimation(dist < this.attackDistance);

    if (dist < this.attackDistance) {
      // Наносим урон
      if (this.target && this.target.building) {
        const destroyed = this.target.takeDamage(
          (Math.random() * this.destroyPower) / 2 + this.destroyPower / 2,
        );

        if (destroyed) {
          this.target.destroyBuilding();
          this.selectNewTarget();
        }
      } else {
        this.selectNewTarget();
      }
    } else {
      // Двигаемся к цели
      this.state = HelicopterState.MOVE;
    }

    // Проверяем зенитный огонь
    this.checkAntiAir();
  }

  /**
   * Обновление возврата на базу
   */
  private updateReturn(delta: number): void {
    this.updateAnimation(false);

    this.x += this.dx;
    this.y += this.dy;

    // Проверяем прибытие на базу
    const dist = Math.sqrt(
      Math.pow(this.baseWorldX - this.x, 2) +
        Math.pow(this.baseWorldY - this.y, 2),
    );

    if (dist < this.attackDistance / 3) {
      this.returnCompleted();
    }
  }

  /**
   * Обновление атаки вертолёта
   */
  private updateAttackHeli(delta: number): void {
    if (this.targetHelicopter && this.targetHelicopter.live > 0) {
      this.targetX = this.targetHelicopter.x;
      this.targetY = this.targetHelicopter.y;
    }

    if (this.targetHelicopter && this.targetHelicopter.live > 0) {
      const dist = Math.sqrt(
        Math.pow(this.targetX - this.x, 2) + Math.pow(this.targetY - this.y, 2),
      );

      this.updateAnimation(dist < this.attackDistance);

      if (dist < this.attackDistance) {
        // Атакуем вертолёт
        this.targetHelicopter.takeDamage(
          Math.random() * this.destroyPower * 2 + this.destroyPower * 2,
          this,
        );
      }
    } else {
      // Цель-вертолёт уничтожена
      const fallbackTarget = this.target;
      if (fallbackTarget) {
        this.setTarget(fallbackTarget);
      } else {
        this.returnToBase();
      }
    }
  }

  /**
   * Обновление направления и анимации спрайта
   */
  private updateAnimation(shooting: boolean = false): void {
    // Ограничиваем скорость
    this.dx = Math.min(
      this.maxSpeed,
      Math.max(-this.maxSpeed, (this.targetX - this.x) / HELI_TARGET_DIVISOR),
    );
    this.dy = Math.min(
      this.maxSpeed,
      Math.max(-this.maxSpeed, (this.targetY - this.y) / HELI_TARGET_DIVISOR),
    );

    if (!this.useSpriteSheet) {
      // Fallback: поворот спрайта
      this.sprite.rotation = Math.atan2(this.dy, this.dx) + Math.PI / 2;
      return;
    }

    // Определяем направление по вектору движения
    if (Math.abs(this.dx) >= Math.abs(this.dy)) {
      this.currentDir = this.dx >= 0 ? DIR_LEFT : DIR_RIGHT;
    } else {
      this.currentDir = this.dy >= 0 ? DIR_UP : DIR_DOWN;
    }

    // Анимация: переключаем кадр каждые ANIM_SPEED тиков
    this.animTimer++;
    if (this.animTimer >= ANIM_SPEED) {
      this.animTimer = 0;
      this.animFrame = this.animFrame === 0 ? 1 : 0;
    }

    // Выбираем кадр: shooting → кадр 2, иначе 0/1 по анимации
    const subFrame = shooting ? 2 : this.animFrame;
    const frameIndex = this.currentDir * 3 + subFrame;
    const frameKey = `heli${String(frameIndex).padStart(4, "0")}`;
    const tex = this.textureManager.getTexture(frameKey);
    if (tex) this.sprite.texture = tex;
  }

  /**
   * Успешное возвращение на базу (без взрыва)
   */
  private returnCompleted(): void {
    // Заряжаем вертолётную площадку
    if (this.base && this.base.building) {
      this.base.building.completeReload();
    }

    globalEvents.emit(GameEvents.HELICOPTER_ARRIVED, {
      helicopter: this,
      x: this.x,
      y: this.y,
      isEnemy: this.isEnemy,
    });

    this.parent?.removeChild(this);
    if (this.sprite) {
      this.sprite.destroy();
    }
  }

  /**
   * Выбор новой цели при уничтожении текущей
   */
  private selectNewTarget(): void {
    if (this.fuel <= 0) {
      this.returnToBase();
      return;
    }

    if (this.onFindNewTarget) {
      const newTarget = this.onFindNewTarget();
      if (newTarget && newTarget.building) {
        this.setTarget(newTarget);
        return;
      }
    }

    this.returnToBase();
  }

  /**
   * Возврат на базу
   */
  private returnToBase(): void {
    this.state = HelicopterState.RETURN;
    this.targetX = this.baseWorldX;
    this.targetY = this.baseWorldY;
  }

  /**
   * Проверка видимости (туман войны) — раскрываем клетку над которой пролетаем
   */
  private checkVisibility(): void {
    if (!this.parent) return;
    // Определяем тайл над которым летим (локальные координаты карты)
    const grid = isoToCart(
      this.x - this.revealMapOffsetX,
      this.y - this.revealMapOffsetY,
    );
    const gx = Math.round(grid.x);
    const gy = Math.round(grid.y);
    if (gx !== this.lastRevealedTileX || gy !== this.lastRevealedTileY) {
      this.lastRevealedTileX = gx;
      this.lastRevealedTileY = gy;
      // Обе карты имеют одинаковую сетку — координаты тайла одинаковы
      if (this.onRevealCell) {
        this.onRevealCell(gx, gy);
      }
    }
  }

  /**
   * Проверка зенитного огня
   */
  private checkAntiAir(): void {
    if (this.onCheckAntiAir) {
      const damage = this.onCheckAntiAir();
      if (damage > 0) {
        this.takeDamage(damage);
      }
    }
  }

  /**
   * Нанести урон вертолёту
   */
  takeDamage(damage: number, attacker: Helicopter | null = null): void {
    this.live -= damage;

    // Вызываем событие урона
    globalEvents.emit(GameEvents.BUILDING_DAMAGED, {
      entity: this,
      damage,
      attacker,
    });

    if (this.live <= 0) {
      this.destroy();
    }
  }

  /**
   * Уничтожение вертолёта
   */
  destroy(): void {
    SoundManager.play(Sound.DESTROY);
    const worldPos = this.toGlobal(new PIXI.Point(0, 0));
    this.particleSystem.addMissileExplosion(worldPos.x, worldPos.y);

    // Вызываем событие уничтожения
    globalEvents.emit(GameEvents.HELICOPTER_DESTROYED, {
      helicopter: this,
      x: this.x,
      y: this.y,
      isEnemy: this.isEnemy,
    });

    this.parent?.removeChild(this);

    if (this.sprite) {
      this.sprite.destroy();
    }
  }
}
