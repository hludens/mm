import { BuildingType, TileState } from '../utils/Constants';
import { ITile } from './ITile';

export interface IBuilding {
    buildingType: BuildingType;
    tile: ITile | null;
    live: number;
    maxLive: number;
    state: TileState;
    isAdvanced: boolean;
    buildSpeed: number;

    setTexture(texture: PIXI.Texture): void;
    setTile(tile: ITile): void;
    startBuild(mapBonus?: number): void;
    updateBuild(delta: number, mapBuildSpeed: number): boolean;
    completeBuild(): void;
    startReload(): void;
    updateReload(delta: number, mapReloadSpeed: number): boolean;
    completeReload(): void;
    takeDamage(damage: number): boolean;
    upgrade(): void;
    startUpgrade(mapBonus?: number): void;
    getUpgradeCost(): number;
    canFire(): boolean;
    canIntercept(): boolean;
    canAntiAir(): boolean;
    canBuildHelicopter(): boolean;
    destroy(): void;
    update(delta: number): void;
}
