/**
 * Тесты для класса Building
 */
import { Building, BuildingConfig } from '../../src/entities/Building';
import { BuildingType, TileState, BUILDING_CONFIGS } from '../../src/utils/Constants';
import { MapTile } from '../../src/entities/MapTile';

// Мок для текстур
const mockTextures: Record<string, any> = {
    building_0: {} as any,
    building_1: {} as any,
    building_2: {} as any,
};

describe('Building', () => {
    let config: BuildingConfig;
    let building: Building;

    beforeEach(() => {
        config = {
            buildSpeed: 0.3,
            frame: 4,
            live: 100,
            cost: 100
        };
    });

    describe('создание', () => {
        test('создание здания с правильным типом', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.buildingType).toBe(BuildingType.LANCHER);
        });

        test('начальное состояние - BUILD', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.state).toBe(TileState.BUILD);
        });

        test('начальное здоровье - 0', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.live).toBe(0);
        });

        test('макс. здоровье из конфига', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.maxLive).toBe(config.live);
        });

        test('isAdvanced по умолчанию false', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.isAdvanced).toBe(false);
        });
    });

    describe('строительство', () => {
        test('startBuild устанавливает состояние BUILD', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.startBuild(0);
            expect(building.state).toBe(TileState.BUILD);
        });

        test('startBuild увеличивает здоровье при бонусе', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.startBuild(5);
            expect(building.maxLive).toBe(config.live + 50); // 5 * 10
        });

        test('updateBuild увеличивает здоровье', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.startBuild(0);
            const initialLive = building.live;
            building.updateBuild(1, 0);
            expect(building.live).toBeGreaterThan(initialLive);
        });

        test('updateBuild возвращает true при завершении', () => {
            config.buildSpeed = 1000; // Быстрое строительство
            building = new Building(BuildingType.LANCHER, config);
            building.startBuild(0);
            const result = building.updateBuild(1, 0);
            expect(result).toBe(true);
            expect(building.state).toBe(TileState.READY);
        });

        test('updateBuild возвращает false если не BUILD', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            const result = building.updateBuild(1, 0);
            expect(result).toBe(false);
        });

        test('completeBuild устанавливает состояние READY', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.startBuild(0);
            building.completeBuild();
            expect(building.state).toBe(TileState.READY);
            expect(building.live).toBe(building.maxLive);
        });
    });

    describe('перезарядка', () => {
        test('startReload устанавливает состояние RELOAD', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.startReload();
            expect(building.state).toBe(TileState.RELOAD);
        });

        test('updateReload увеличивает здоровье', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.startReload();
            const initialLive = building.live;
            building.updateReload(1, 0);
            expect(building.live).toBeGreaterThan(initialLive);
        });

        test('completeReload устанавливает состояние READY', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.startReload();
            building.completeReload();
            expect(building.state).toBe(TileState.READY);
        });

        test('updateReload возвращает false если не RELOAD', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            const result = building.updateReload(1, 0);
            expect(result).toBe(false);
        });
    });

    describe('урон', () => {
        test('takeDamage уменьшает здоровье', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            const initialLive = building.live;
            building.takeDamage(30);
            expect(building.live).toBeLessThan(initialLive);
        });

        test('takeDamage возвращает true при уничтожении', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            const destroyed = building.takeDamage(150); // Больше чем HP
            expect(destroyed).toBe(true);
        });

        test('takeDamage возвращает false если здание живо', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            const destroyed = building.takeDamage(50);
            expect(destroyed).toBe(false);
        });
    });

    describe('улучшение', () => {
        test('upgrade устанавливает isAdvanced', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.upgrade();
            expect(building.isAdvanced).toBe(true);
        });

        test('upgrade увеличивает макс. здоровье на 20%', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.upgrade();
            expect(building.maxLive).toBeCloseTo(config.live * 1.2);
        });

        test('getUpgradeCost возвращает двойную стоимость', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.getUpgradeCost()).toBe(config.cost * 2);
        });
    });

    describe('проверка состояний', () => {
        test('canFire возвращает true для READY', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            expect(building.canFire()).toBe(true);
        });

        test('canFire возвращает true для SELECTED', () => {
            building = new Building(BuildingType.LANCHER, config);
            building.completeBuild();
            building.state = TileState.SELECTED;
            expect(building.canFire()).toBe(true);
        });

        test('canFire возвращает false для BUILD', () => {
            building = new Building(BuildingType.LANCHER, config);
            expect(building.canFire()).toBe(false);
        });

        test('canIntercept возвращает true только для PRO', () => {
            const proBuilding = new Building(BuildingType.PRO, config);
            proBuilding.completeBuild();
            expect(proBuilding.canIntercept()).toBe(true);

            const lancherBuilding = new Building(BuildingType.LANCHER, config);
            lancherBuilding.completeBuild();
            expect(lancherBuilding.canIntercept()).toBe(false);
        });

        test('canAntiAir возвращает true только для ZENIT', () => {
            const zenitBuilding = new Building(BuildingType.ZENIT, config);
            zenitBuilding.completeBuild();
            expect(zenitBuilding.canAntiAir()).toBe(true);

            const lancherBuilding = new Building(BuildingType.LANCHER, config);
            lancherBuilding.completeBuild();
            expect(lancherBuilding.canAntiAir()).toBe(false);
        });

        test('canBuildHelicopter возвращает true для VPP в RELOAD', () => {
            const vppBuilding = new Building(BuildingType.VPP, config);
            vppBuilding.completeBuild();
            vppBuilding.startReload();
            expect(vppBuilding.canBuildHelicopter()).toBe(true);
        });
    });

    describe('статические методы', () => {
        test('getCost возвращает правильную стоимость', () => {
            expect(Building.getCost(BuildingType.LANCHER)).toBe(100);
            expect(Building.getCost(BuildingType.PRO)).toBe(75);
            expect(Building.getCost(BuildingType.ZENIT)).toBe(30);
        });

        test('getName возвращает правильное название', () => {
            expect(Building.getName(BuildingType.LANCHER)).toBe('Ракетная пусковая');
            expect(Building.getName(BuildingType.PRO)).toBe('Пусковая ПРО');
            expect(Building.getName(BuildingType.BASE)).toBe('База');
        });
    });
});
