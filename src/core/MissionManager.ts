/**
 * Менеджер миссий - загрузка и управление миссиями из JSON
 */
import { StartingResources } from "../config/Constants";
import { MapArrayType } from "../entities/GameMap";
import { AIDifficulty } from "./EnemyAI";

export interface MissionConfig {
  id: string;
  parent: string;
  name: string;
  description: string;
  difficulty: number; // 1-10
  briefing: string[];
  archipelagoX: number; // Позиция на карте архипелага
  archipelagoY: number;
  // Размеры карты
  mapWidth: number;
  mapHeight: number;

  // Данные карты (матрица типов тайлов)
  // 0 - глубокое море
  // 1 - холмы
  // 2 - шельф (можно строить)
  // 3 - поле (можно строить)
  // 4 - зона ПРО
  // 5 - зона зениток
  // 6 - комбинированная зона
  // 7 - зона радара
  // 8 - зона баз
  // 9 - любое строительство
  playerMap: MapArrayType;
  enemyMap: MapArrayType;

  // Экономика
  incomeBonus: number;

  // Стартовые ресурсы (переопределяют GameBalance.STARTING_RESOURCES)
  startingResources: StartingResources;
  enemyStartingResources: StartingResources;

  // Начальные здания игрока (координаты и тип)
  playerStartBuildings: Array<{
    x: number;
    y: number;
    type: number;
  }>;

  // Параметры ИИ
  aiDifficulty: AIDifficulty;
}

//aiDifficulty.buildsLike - возможность задать характер ИИ Черепаха (1,1,2,2,6), Агрессор (0,0,0,0), Хамелеон (14,14,5)

export class MissionsManager {
  private missions: Map<string, MissionConfig> = new Map();

  /**
   * Загрузка списка миссий
   */
  async loadMissions(): Promise<void> {
    try {
      // В будущем - загрузка из JSON файла
      const response = await fetch("/assets/missions/missions.json");
      const data = await response.json();

      for (const mission of data.missions) {
        this.missions.set(mission.id, mission);
      }
    } catch (error) {
      console.error("Ошибка загрузки миссий:", error);
      // Загрузка миссий по умолчанию
    }
  }

  /**
   * Получение миссии по ID
   */
  getMission(id: string): MissionConfig | null {
    return this.missions.get(id) || null;
  }

  /**
   * Получение списка всех миссий
   */
  getAllMissions(): MissionConfig[] {
    return Array.from(this.missions.values());
  }

  /**
   * Генерация карты по умолчанию
   */
  //   private generateDefaultMap(width: number, height: number): MapArrayType {
  //     const map: MapArrayType = [];

  //     for (let x = 0; x < width; x++) {
  //       map[x] = [];
  //       for (let y = 0; y < height; y++) {
  //         const distanceFromEdge = Math.min(x, y, width - x - 1, height - y - 1);

  //         if (distanceFromEdge === 0) {
  //           map[x][y] = 0; // Глубокое море
  //         } else if (distanceFromEdge === 1) {
  //           map[x][y] = 2; // Шельф
  //         } else if (distanceFromEdge < 4 && Math.random() > 0.7) {
  //           map[x][y] = 1; // Холмы
  //         } else {
  //           map[x][y] = 2 + Math.floor(Math.random() * 2); // Шельф или поле
  //         }

  //         // Специальные зоны
  //         if (distanceFromEdge >= 3 && distanceFromEdge < 5) {
  //           if (Math.random() > 0.8) {
  //             map[x][y] = 8; // Базовая зона
  //           } else if (Math.random() > 0.6) {
  //             map[x][y] = 4 + Math.floor(Math.random() * 3); // PRO, Zenit, или комбинированный
  //           }
  //         }
  //       }
  //     }

  //     return map;
  //   }
}

export const missionManager = new MissionsManager();
