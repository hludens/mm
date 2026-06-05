/**
 * Фабрика спрайтов для создания визуальных объектов игры
 * Инкапсулирует логику создания спрайтов из атласов
 */

import * as PIXI from "pixi.js";
import { textureManager } from "./TextureManager";
import { BUILDING_CONFIGS, BuildingType, TileType } from "../config/Constants";

// ═══════════════════════════════════════════════════════════════
// ФАБРИКА СПРАЙТОВ
// ═══════════════════════════════════════════════════════════════

export class SpriteFactory {
  // ═══════════════════════════════════════════════════════════
  // ЗДАНИЯ
  // ═══════════════════════════════════════════════════════════

  /**
   * Создать спрайт здания
   */
  static createBuildingSprite(
    buildingType: BuildingType,
    frame: number = 2, // По умолчанию - кадр "готово"
  ): PIXI.Sprite | null {
    const config = BUILDING_CONFIGS[buildingType];
    if (!config) return null;
    const frameStr = frame.toString().padStart(2, "0");
    const textureKey = `${config.atlasName}_${frameStr}`;

    const texture = textureManager.getTexture(textureKey);
    if (!texture) {
      console.warn(`Building texture not found: ${textureKey}`);
      return null;
    }

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5, 1);
    return sprite;
  }

  /**
   * Создать спрайт тайла местности
   */
  static createTileSprite(tileType: TileType): PIXI.Sprite | null {
    const textureKey = `tile_${tileType}`;
    const texture = textureManager.getTexture(textureKey);

    if (!texture) {
      console.warn(`Tile texture not found: ${textureKey}`);
      return null;
    }

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5, 0.5);
    return sprite;
  }

  // ═══════════════════════════════════════════════════════════
  // СНАРЯДЫ
  // ═══════════════════════════════════════════════════════════

  /**
   * Создать спрайт ракеты
   */
  static createMissileSprite(): PIXI.Sprite | null {
    const texture = textureManager.getTexture("missile");
    if (!texture) return null;

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5);
    return sprite;
  }

  /**
   * Создать спрайт ракеты ПРО
   */
  static createPROMissileSprite(): PIXI.Sprite | null {
    const texture = textureManager.getTexture("missilePRO");
    if (!texture) return null;

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5);
    return sprite;
  }

  // ═══════════════════════════════════════════════════════════
  // ВЕРТОЛЁТЫ
  // ═══════════════════════════════════════════════════════════

  /**
   * Создать спрайт вертолёта
   */
  static createHelicopterSprite(): PIXI.Sprite | null {
    const texture = textureManager.getTexture("helicopter");
    if (!texture) return null;

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5);
    return sprite;
  }


  // ═══════════════════════════════════════════════════════════
  // ИНТЕРФЕЙС
  // ═══════════════════════════════════════════════════════════

  /**
   * Создать спрайт выделения
   */
  static createSelectionSprite(): PIXI.Sprite | null {
    const texture = textureManager.getTexture("selection");
    if (!texture) return null;

    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5);
    return sprite;
  }

  // ═══════════════════════════════════════════════════════════
  // ЗАГЛУШКИ (для разработки)
  // ═══════════════════════════════════════════════════════════

  /**
   * Создать цветной прямоугольник как заглушку
   */
  static createPlaceholder(
    color: number,
    width: number = 40,
    height: number = 40,
    alpha: number = 1,
  ): PIXI.Graphics {
    const graphics = new PIXI.Graphics();
    graphics.beginFill(color, alpha);
    graphics.drawRect(-width / 2, -height / 2, width, height);
    graphics.endFill();
    return graphics;
  }
}
