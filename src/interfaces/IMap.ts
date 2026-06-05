import { MapArrayType } from '../entities/GameMap';
import { ITile } from './ITile';
import { IBuilding } from './IBuilding';
import { BuildingType } from '../utils/Constants';
import { ParticleSystem } from '../utils/ParticleSystem';
import { Missile } from '../entities/Missile';
import { PROMissile } from '../entities/PROMissile'; // wait, missile.ts has both classes? Let me check
import { Helicopter } from '../entities/Helicopter';

export interface IMap {
    mapWidth: number;
    mapHeight: number;
    money: number;
    radarLevel: number;
    moneyBonus: number;
    buildSpeed: number;
    reloadSpeed: number;
    isEnemy: boolean;
    
    getTile(x: number, y: number): ITile | null;
    setBuilding(x: number, y: number, buildingType: BuildingType): IBuilding | null;
    setBuildingAtStart(x: number, y: number, buildingType: BuildingType): IBuilding | null;
    revealArea(x: number, y: number, radius: number): void;
    getBuildings(buildingType: BuildingType): IBuilding[];
    getFreeTiles(): ITile[];
    getSeaTiles(): ITile[];
    fireMissile(fromTile: ITile, toTile: ITile): Missile | null;
    firePROMissile(fromTile: ITile, targetMissile: Missile): PROMissile | null;
    launchHelicopter(fromTile: ITile, toTile: ITile): Helicopter | null;
    getIncome(): number;
    getBuildSpeedBonus(): number;
    getReloadSpeedBonus(): number;
    getPROReloadSpeedBonus(): number;
    canAfford(buildingType: BuildingType): boolean;
    spendMoney(buildingType: BuildingType): boolean;
    damageArea(centerX: number, centerY: number, damage: number): void;
    update(delta: number): void;
    getBaseCount(): number;
    isDefeated(): boolean;
}
