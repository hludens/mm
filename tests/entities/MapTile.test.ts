/**
 * Тесты для класса MapTile
 */
import { MapTile } from '../../src/entities/MapTile';
import { BuildingType, TileState, BUILDING_CONFIGS, TileType } from '../../src/utils/Constants';

// Мок для текстур
const mockTextures: Record<string, any> = {
    tile_0: {} as any,
    tile_1: {} as,
    tile_2: {} as any,
    tile_3: {} as any,
    selection: {} as any,
    fog: {} as any,
    building_0: {} as any,
    building_1: {} as any,
};

describe('MapTile', () => {
    let tile: MapTile;

    beforeEach(() => {
        tile = new MapTile(0, 0);
    });

    describe('создание', () => {
        test('создание тайла с координатами', () => {
            expect(tile.mapX).toBe(0);
            expect(tile.mapY).toBe(0);
        });

        test('начальное состояние - NO_USE', () => {
            expect(tile.state).toBe(TileState.NO_USE);
        });

        test('building по умолчанию null', () => {
            expect(tile.building).toBeNull();
        });

        test('isVisible по умолчанию false', () => {
            expect(tile.isVisible).toBe(false);
        });

        test('isEnemy по умолчанию false', () => {
            expect(tile.isEnemy).toBe(false);
        });
    });

    describe('инициализация', () => {
        test('init с DEEP_SEA устанавливает NO_USE', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            expect(tile.state).toBe(TileState.NO_USE);
            expect(tile.tileType).toBe(TileType.DEEP_SEA);
        });

        test('init с HILLS устанавливает NO_USE', () => {
            tile.init(TileType.HILLS, 1, mockTextures);
            expect(tile.state).toBe(TileState.NO_USE);
            expect(tile.tileType).toBe(TileType.HILLS);
        });

        test('init с SHELF устанавливает FREE', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            expect(tile.state).toBe(TileState.FREE);
            expect(tile.tileType).toBe(TileType.SHELF);
        });

        test('init с PLAIN устанавливает FREE', () => {
            tile.init(TileType.PLAIN, 3, mockTextures);
            expect(tile.state).toBe(TileState.FREE);
            expect(tile.tileType).toBe(TileType.PLAIN);
        });

        test('dopTip сохраняется', () => {
            tile.init(TileType.SHELF, 5, mockTextures);
            expect(tile.dopTip).toBe(5);
        });
    });

    describe('видимость', () => {
        test('setVisible устанавливает видимость', () => {
            tile.setVisible(true);
            expect(tile.isVisible).toBe(true);
        });

        test('getVisible возвращает правильное значение', () => {
            expect(tile.getVisible()).toBe(false);
            tile.setVisible(true);
            expect(tile.getVisible()).toBe(true);
        });
    });

    describe('выделение', () => {
        test('setSelected с true устанавливает SELECTED если READY', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            tile.state = TileState.READY;
            tile.setSelected(true);
            expect(tile.state).toBe(TileState.SELECTED);
        });

        test('setSelected с false возвращает READY', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            tile.state = TileState.SELECTED;
            tile.setSelected(false);
            expect(tile.state).toBe(TileState.READY);
        });
    });

    describe('проверка строительства', () => {
        test('canBuild возвращает false для DEEP_SEA', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            expect(tile.canBuild(BuildingType.LANCHER)).toBe(false);
        });

        test('canBuild возвращает false для HILLS', () => {
            tile.init(TileType.HILLS, 1, mockTextures);
            expect(tile.canBuild(BuildingType.LANCHER)).toBe(false);
        });

        test('canBuild возвращает true для SHELF', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            expect(tile.canBuild(BuildingType.LANCHER)).toBe(true);
        });

        test('canBuild возвращает false если тайл занят', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            tile.state = TileState.BUILD;
            expect(tile.canBuild(BuildingType.LANCHER)).toBe(false);
        });

        test('MIS_UB можно строить только в море', () => {
            const seaTile = new MapTile(1, 1);
            seaTile.init(TileType.DEEP_SEA, 0, mockTextures);
            expect(seaTile.canBuild(BuildingType.MIS_UB)).toBe(true);

            const landTile = new MapTile(1, 1);
            landTile.init(TileType.SHELF, 2, mockTextures);
            expect(landTile.canBuild(BuildingType.MIS_UB)).toBe(false);
        });

        test('PRO можно строить только на dopTip 4', () => {
            const proTile = new MapTile(1, 1);
            proTile.init(TileType.SHELF, 4, mockTextures);
            expect(proTile.canBuild(BuildingType.PRO)).toBe(true);

            const normalTile = new MapTile(1, 1);
            normalTile.init(TileType.SHELF, 2, mockTextures);
            expect(normalTile.canBuild(BuildingType.PRO)).toBe(false);
        });

        test('ZENIT можно строить только на dopTip 5', () => {
            const zenitTile = new MapTile(1, 1);
            zenitTile.init(TileType.SHELF, 5, mockTextures);
            expect(zenitTile.canBuild(BuildingType.ZENIT)).toBe(true);

            const normalTile = new MapTile(1, 1);
            normalTile.init(TileType.SHELF, 2, mockTextures);
            expect(normalTile.canBuild(BuildingType.ZENIT)).toBe(false);
        });

        test('BASE можно строить только на dopTip 8', () => {
            const baseTile = new MapTile(1, 1);
            baseTile.init(TileType.SHELF, 8, mockTextures);
            expect(baseTile.canBuild(BuildingType.BASE)).toBe(true);

            const normalTile = new MapTile(1, 1);
            normalTile.init(TileType.SHELF, 2, mockTextures);
            expect(normalTile.canBuild(BuildingType.BASE)).toBe(false);
        });
    });

    describe('строительство', () => {
        test('build создаёт здание', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            const building = tile.build(BuildingType.LANCHER, config);
            expect(building).not.toBeNull();
            expect(tile.building).toBe(building);
        });

        test('build меняет состояние на BUILD', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            tile.build(BuildingType.LANCHER, config);
            expect(tile.state).toBe(TileState.BUILD);
        });

        test('build возвращает null если нельзя строить', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            const building = tile.build(BuildingType.LANCHER, config);
            expect(building).toBeNull();
        });
    });

    describe('уничтожение', () => {
        test('destroyBuilding удаляет здание', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            tile.build(BuildingType.LANCHER, config);
            tile.destroyBuilding();
            expect(tile.building).toBeNull();
        });

        test('destroyBuilding устанавливает DESTROY для суши', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            tile.build(BuildingType.LANCHER, config);
            tile.destroyBuilding();
            expect(tile.state).toBe(TileState.DESTROY);
        });

        test('destroyBuilding устанавливает NO_USE для моря', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            tile.destroyBuilding();
            expect(tile.state).toBe(TileState.NO_USE);
        });
    });

    describe('снос', () => {
        test('demolish возвращает FREE для суши', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            tile.demolish();
            expect(tile.state).toBe(TileState.FREE);
        });

        test('demolish возвращает NO_USE для моря', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            tile.demolish();
            expect(tile.state).toBe(TileState.NO_USE);
        });
    });

    describe('урон', () => {
        test('takeDamage возвращает false если нет здания', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const result = tile.takeDamage(50);
            expect(result).toBe(false);
        });

        test('takeDamage возвращает true при уничтожении', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            const config = BUILDING_CONFIGS[BuildingType.LANCHER];
            const building = tile.build(BuildingType.LANCHER, config);
            building!.completeBuild();
            const result = tile.takeDamage(150);
            expect(result).toBe(true);
        });
    });

    describe('isFreeSea', () => {
        test('возвращает true для свободного моря', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            expect(tile.isFreeSea()).toBe(true);
        });

        test('возвращает false для суши', () => {
            tile.init(TileType.SHELF, 2, mockTextures);
            expect(tile.isFreeSea()).toBe(false);
        });

        test('возвращает false если море занято', () => {
            tile.init(TileType.DEEP_SEA, 0, mockTextures);
            tile.state = TileState.BUILD;
            expect(tile.isFreeSea()).toBe(false);
        });
    });
});
