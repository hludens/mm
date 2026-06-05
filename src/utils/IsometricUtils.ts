/**
 * Утилиты для работы с изометрической проекцией
 */
import * as PIXI from "pixi.js";
import {
  TILE_WIDTH,
  TILE_HEIGHT,
  ISO_SCALE_X,
  ISO_SCALE_Y,
} from "../config/Constants";

/**
 * Конвертация декартовых координат в изометрические
 */
export function cartToIso(x: number, y: number): { x: number; y: number } {
  return {
    x: ((x - y) * TILE_WIDTH * ISO_SCALE_X) / 2,
    y: ((x + y) * TILE_HEIGHT * ISO_SCALE_Y) / 2,
  };
}

/**
 * Конвертация изометрических координат в декартовые
 */
export function isoToCart(
  isoX: number,
  isoY: number,
): { x: number; y: number } {
  const x =
    (isoX / ((TILE_WIDTH * ISO_SCALE_X) / 2) +
      isoY / ((TILE_HEIGHT * ISO_SCALE_Y) / 2)) /
    2;
  const y =
    (isoY / ((TILE_HEIGHT * ISO_SCALE_Y) / 2) -
      isoX / ((TILE_WIDTH * ISO_SCALE_X) / 2)) /
    2;
  return { x, y };
}

/**
 * Получить размеры карты в изометрии
 */
export function getMapIsoSize(
  mapWidth: number,
  mapHeight: number,
): { width: number; height: number } {
  return {
    width: ((mapWidth + mapHeight) * TILE_WIDTH * ISO_SCALE_X) / 2,
    height: ((mapWidth + mapHeight) * TILE_HEIGHT * ISO_SCALE_Y) / 2,
  };
}

/**
 * Конвертация экранных координат в координаты тайла (с учётом смещения контейнера)
 */
export function screenToTile(
  screenX: number,
  screenY: number,
  containerX: number,
  containerY: number,
): { tileX: number; tileY: number } {
  const localX = screenX - containerX;
  const localY = screenY - containerY;

  const iso = isoToCart(localX, localY);
  return {
    tileX: Math.floor(iso.x),
    tileY: Math.floor(iso.y),
  };
}

/**
 * Конвертация координат тайла в экранные координаты (верхний левый угол)
 */
export function tileToScreen(
  tileX: number,
  tileY: number,
): { x: number; y: number } {
  return cartToIso(tileX, tileY);
}

/**
 * Проверка, находится ли точка внутри тайла
 */
export function isPointInTile(
  pointX: number,
  pointY: number,
  tileX: number,
  tileY: number,
): boolean {
  const tilePos = cartToIso(tileX, tileY);
  const halfWidth = (TILE_WIDTH * ISO_SCALE_X) / 2;
  const halfHeight = (TILE_HEIGHT * ISO_SCALE_Y) / 2;

  // Ромбовидная форма тайла
  const dx = Math.abs(pointX - (tilePos.x + halfWidth));
  const dy = Math.abs(pointY - (tilePos.y + halfHeight));

  return dx / halfWidth + dy / halfHeight <= 1;
}

/**
 * Создаёт ромбовидную маску для тайла
 */
export function createTileMask(): PIXI.Graphics {
  const graphics = new PIXI.Graphics();
  const halfWidth = (TILE_WIDTH * ISO_SCALE_X) / 2;
  const halfHeight = (TILE_HEIGHT * ISO_SCALE_Y) / 2;

  graphics.beginFill(0xffffff);
  graphics.moveTo(halfWidth, 0);
  graphics.lineTo(halfWidth * 2, halfHeight);
  graphics.lineTo(halfWidth, halfHeight * 2);
  graphics.lineTo(0, halfHeight);
  graphics.lineTo(halfWidth, 0);
  graphics.endFill();

  return graphics;
}
