import { TileState } from '../utils/Constants';

export interface ITile {
    mapX: number;
    mapY: number;
    tileType: number;
    dopTip: number;
    state: TileState;
    building: IBuilding | null;
    isVisible: boolean;
    isEnemy: boolean;
    globalPoint: PIXI.Point;

    canBuild(buildingType: number): boolean;
    build(buildingType: number, config: any): IBuilding | null;
    setBuilding(building: IBuilding): void;
    destroyBuilding(): void;
    demolish(): void;
    takeDamage(damage: number): boolean;
    isFreeSea(): boolean;
    setVisible(visible: boolean): void;
    getVisible(): boolean;
    setSelected(selected: boolean): void;
    update(delta: number): void;
}
