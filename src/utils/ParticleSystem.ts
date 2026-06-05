/**
 * Простая система частиц для эффектов (дым, взрывы)
 * Использует ObjectPool для оптимизации
 */
import * as PIXI from "pixi.js";
import { ObjectPool } from "./ObjectPool";

export interface ParticleData {
  sprite: PIXI.Sprite;
  dx: number;
  dy: number;
  dr: number;
  ds: number;
  da: number;
  life: number;
  active: boolean;
  // Для анимированных частиц (последовательность кадров)
  frameTextures: PIXI.Texture[] | null;
  currentFrame: number;
  frameTick: number;
  frameInterval: number;
}

// ═══════════════════════════════════════════════════════════════
// КОНСТАНТЫ ЧАСТИЦ
// ═══════════════════════════════════════════════════════════════

const PARTICLE_DEFAULTS = {
  SMOKE: {
    SCALE_START: 0.3,
    SCALE_SPEED: 0.08,
    ALPHA_SPEED: -0.05,
    LIFE: 15,
    DX: 0,
    DY: -1,
    DR: 0,
  },
  EXPLOSION: {
    SCALE_START: 0.5,
    SCALE_SPEED: 0.05,
    ALPHA_SPEED: -0.07,
    LIFE: 20,
    SPARK_COUNT: 5,
  },
  SPARK: {
    SPARK_SPEED: 4,
    SCALE_START: 0.2,
    SCALE_SPEED: -0.01,
    ALPHA_SPEED: -0.08,
    LIFE: 15,
  },
  PRO_INTERCEPT: {
    SCALE_START: 0.5,
    SCALE_SPEED: 0.05,
    ALPHA_SPEED: -0.07,
    LIFE: 20,
  },
  LAUNCH: {
    SCALE_START: 0.3,
    SCALE_SPEED: 0.05,
    ALPHA_SPEED: -0.06,
    LIFE: 20,
  },
} as const;

export class ParticleSystem {
  private container: PIXI.Container;
  private particles: ParticleData[] = [];
  private textures: Record<string, PIXI.Texture> = {};

  // Пул для переиспользования частиц
  private particlePool: ObjectPool<ParticleData>;

  constructor(container: PIXI.Container) {
    this.container = container;

    // Инициализируем пул частиц
    this.particlePool = new ObjectPool<ParticleData>(
      () => ({
        sprite: new PIXI.Sprite(),
        dx: 0,
        dy: 0,
        dr: 0,
        ds: 0,
        da: 0,
        life: 0,
        active: false,
        frameTextures: null,
        currentFrame: 0,
        frameTick: 0,
        frameInterval: 2,
      }),
      (particle) => {
        particle.sprite.visible = false;
        particle.sprite.alpha = 1;
        particle.sprite.scale.set(1);
        particle.sprite.rotation = 0;
        particle.active = false;
        particle.life = 0;
        particle.frameTextures = null;
        particle.currentFrame = 0;
        particle.frameTick = 0;
        particle.frameInterval = 2;
      },
      50, // Начальный размер пула
    );
  }

  /**
   * Загрузка текстур частиц
   */
  loadTextures(resources: Record<string, PIXI.Texture>): void {
    this.textures = resources;
  }

  addParticle(
    x: number,
    y: number,
    textureName: string,
    life: number,
    scaleStart: number = 1,
  ): ParticleData {
    const pTexture = this.textures[textureName];
    // if (!pTexture) return ;

    const particle = this.particlePool.get();
    particle.sprite.texture = pTexture;
    particle.sprite.anchor.set(0.5);
    particle.sprite.x = x;
    particle.sprite.y = y;
    particle.sprite.alpha = 1;
    particle.sprite.scale.set(scaleStart);
    particle.life = life;
    particle.active = true;
    particle.sprite.visible = true;
    particle.da = 0;
    particle.ds = 0;
    particle.dx = 0;
    particle.dy = 0;
    particle.dr = 0;
    this.container.addChild(particle.sprite);
    this.particles.push(particle);
    return particle;
  }

  /**
   * Создание анимированной частицы (циклирование кадров)
   */
  addAnimatedParticle(
    x: number,
    y: number,
    frameTextures: PIXI.Texture[],
    life: number,
    scaleStart: number = 1,
    frameInterval: number = 2,
  ): ParticleData {
    const particle = this.particlePool.get();
    particle.sprite.texture = frameTextures[0] || PIXI.Texture.EMPTY;
    particle.sprite.anchor.set(0.5);
    particle.sprite.x = x;
    particle.sprite.y = y;
    particle.sprite.alpha = 1;
    particle.sprite.scale.set(scaleStart);
    particle.life = life;
    particle.active = true;
    particle.sprite.visible = true;
    particle.da = 0;
    particle.ds = 0;
    particle.dx = 0;
    particle.dy = 0;
    particle.dr = 0;
    particle.frameTextures = frameTextures;
    particle.currentFrame = 0;
    particle.frameTick = 0;
    particle.frameInterval = frameInterval;
    this.container.addChild(particle.sprite);
    this.particles.push(particle);
    return particle;
  }

  /**
   * Создание эффекта дыма от ракеты
   */
  addSmoke(x: number, y: number, rotation: number): void {
    const conf = PARTICLE_DEFAULTS.SMOKE;

    const particle = this.addParticle(
      x,
      y,
      "smoke",
      conf.LIFE,
      conf.SCALE_START,
    );

    particle.sprite.rotation = (rotation * Math.PI) / 180 + Math.PI / 2;
    particle.sprite.alpha = 0.9;
    particle.dx = conf.DX;
    particle.dy = conf.DY;
    particle.dr = conf.DR;
    particle.ds = conf.SCALE_SPEED;
    particle.da = conf.ALPHA_SPEED;
  }

  /**
   * Создание эффекта взрыва (анимированный)
   */
  addMissileExplosion(x: number, y: number): void {
    const conf = PARTICLE_DEFAULTS.EXPLOSION;
    const frames: PIXI.Texture[] = [];

    for (let i = 1; i <= 12; i++) {
      const key = `boomMiss_${String(i).padStart(4, "0")}`;
      const t = this.textures[key];
      if (t) frames.push(t);
    }
    this.addAnimatedParticle(x, y, frames, conf.LIFE, conf.SCALE_START);
    // Добавляем искры
    this.addSparks(x, y, conf.SPARK_COUNT);
  }

  /**
   * Добавление искр при взрыве
   */
  private addSparks(x: number, y: number, count: number): void {
    const conf = PARTICLE_DEFAULTS.SPARK;
    for (let i = 0; i < count; i++) {
      const particle = this.addParticle(
        x,
        y,
        "spark",
        conf.LIFE,
        conf.SCALE_START,
      );
      particle.dx = (Math.random() - 0.5) * conf.SPARK_SPEED;
      particle.dy = (Math.random() - 0.5) * conf.SPARK_SPEED;
      particle.ds = conf.SCALE_SPEED;
      particle.da = conf.ALPHA_SPEED;
    }
  }

  /**
   * Создание эффекта попадания ПРО
   */
  addPROIntercept(x: number, y: number): void {
    const conf = PARTICLE_DEFAULTS.PRO_INTERCEPT;
    const frames: PIXI.Texture[] = [];
    for (let i = 1; i <= 12; i++) {
      const key = `boomPRO_${String(i).padStart(4, "0")}`;
      const t = this.textures[key];
      if (t) frames.push(t);
    }
    // Анимированная частица (boomPRO кадры)
    const particle = this.addAnimatedParticle(
      x, y, frames, conf.LIFE, conf.SCALE_START,
    );
    particle.ds = conf.SCALE_SPEED;
    particle.da = conf.ALPHA_SPEED;
    // Искры для заметности
    this.addSparks(x, y, 5);
  }

  /**
   * Создание эффекта запуска ракеты
   */
  addLaunchEffect(x: number, y: number): void {
    const conf = PARTICLE_DEFAULTS.LAUNCH;
    const frames: PIXI.Texture[] = [];
    for (let i = 1; i <= 11; i++) {
      const key = `smokeStart_${String(i).padStart(4, "0")}`;
      const t = this.textures[key];
      if (t) frames.push(t);
    }
    const particle = this.addAnimatedParticle(
      x,
      y,
      frames,
      conf.LIFE,
      conf.SCALE_START,
    );
    particle.ds = conf.SCALE_SPEED;
    particle.da = conf.ALPHA_SPEED;
  }

  /**
   * Обновление всех частиц (вызывается каждый кадр)
   */
  update(): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      if (!particle.active) {
        this.removeParticle(i, particle);
        continue;
      }

      particle.life--;

      // Обновление позиции
      particle.sprite.x += particle.dx;
      particle.sprite.y += particle.dy;

      // Обновление вращения
      particle.sprite.rotation += particle.dr;

      // Обновление масштаба
      const scaleX = particle.sprite.scale.x + particle.ds;
      const scaleY = particle.sprite.scale.y + particle.ds;
      particle.sprite.scale.set(scaleX, scaleY);

      // Обновление прозрачности
      particle.sprite.alpha = Math.max(0, particle.sprite.alpha + particle.da);

      // Циклирование кадров анимации
      if (
        particle.frameTextures &&
        particle.currentFrame < particle.frameTextures.length - 1
      ) {
        particle.frameTick++;
        if (particle.frameTick >= particle.frameInterval) {
          particle.frameTick = 0;
          particle.currentFrame++;
          particle.sprite.texture =
            particle.frameTextures[particle.currentFrame];
        }
      }

      // Удаление мёртвых частиц
      if (particle.life <= 0 || particle.sprite.alpha <= 0) {
        this.removeParticle(i, particle);
      }
    }
  }

  /**
   * Удаление частицы и возврат в пул
   */
  private removeParticle(index: number, particle: ParticleData): void {
    this.container.removeChild(particle.sprite);
    this.particlePool.release(particle);
    this.particles.splice(index, 1);
  }

  /**
   * Очистка всех частиц
   */
  clear(): void {
    for (const particle of this.particles) {
      if (particle.sprite.parent) {
        this.container.removeChild(particle.sprite);
      }
      this.particlePool.release(particle);
    }
    this.particles = [];
  }

  /**
   * Получение количества активных частиц
   */
  getActiveCount(): number {
    return this.particles.filter((p) => p.active).length;
  }

  /**
   * Получение информации о пуле (для отладки)
   */
  getPoolStats(): { poolSize: number; active: number; total: number } {
    return {
      poolSize: this.particlePool.poolSize,
      active: this.particlePool.active,
      total: this.particlePool.totalSize,
    };
  }
}
