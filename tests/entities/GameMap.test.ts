/**
 * Тесты для класса GameMap
 */
import { GameMap } from '../../src/entities/GameMap';
import { BuildingType, TileState, StartingResources } from '../../src/config/Constants';
import { ParticleSystem } from '../../src/utils/ParticleSystem';

// Мок для текстур
const mockTextures: Record<string, any> = {};
for (let i = 0; i < 15; i++) {
    mockTextures[`building_${i}`] = {} as any;
}
mockTextures['missile'] = {} as any;
mockTextures['missilePRO'] = {} as any;
mockTextures['helicopter'] = {} as any;

// Мок для ParticleSystem
const mockParticleSystem = {
    addSmoke: jest.fn(),
    addExplosion: jest.fn(),
    addPROIntercept: jest.fn(),
    addLaunchEffect: jest.fn(),
    update: jest.fn(),
    clear: jest.fn(),
    getActiveCount: jest.fn().mockReturnValue(0),
} as unknown as ParticleSystem;

// Стандартные стартовые ресурсы
const defaultResources: StartingResources = {
    startingMoney: 100,
    radarLevel: 0,
    moneyBonus: 1,
    buildSpeed: 5,
    reloadSpeed: 0,
    incomeBase: 3,
};

// Мок для PIXI.Container (projectileContainer)
const mockContainer = {
    addChild: jest.fn(),
    removeChild: jest.fn(),
} as any;

// Тестовая карта 5x5
const testMap = [
    [0, 0, 0, 0, 0],
    [0, 2, 2, 2, 0],
    [0, 2, 8, 2, 0],
    [0, 2, 2, 2, 0],
    [0, 0, 0, 0, 0],
];

describe('GameMap', () => {
    let gameMap: GameMap;

    beforeEach(() => {
        gameMap = new GameMap(
            testMap,
            mockTextures,
            mockParticleSystem,
            defaultResources,
            mockContainer,
            false,
        );
    });

    describe('создание', () => {
        test('создание карты с правильными размерами', () => {
            expect(gameMap.mapWidth).toBe(5);
            expect(gameMap.mapHeight).toBe(5);
        });

        test('начальные параметры экономики', () => {
            expect(gameMap.money).toBe(100);
            expect(gameMap.radarLevel).toBe(0);
            expect(gameMap.moneyBonus).toBe(1);
            expect(gameMap.buildSpeed).toBe(5);
            expect(gameMap.reloadSpeed).toBe(0);
        });

        test('isEnemy устанавливается правильно', () => {
            expect(gameMap.isEnemy).toBe(false);
            
            const enemyMap = new GameMap(
                testMap,
                mockTextures,
                mockParticleSystem,
                defaultResources,
                mockContainer,
                true,
            );
            expect(enemyMap.isEnemy).toBe(true);
        });
    });

    describe('получение тайлов', () => {
        test('getTile возвращает тайл по координатам', () => {
            const tile = gameMap.getTile(1, 1);
            expect(tile).not.toBeNull();
            expect(tile!.mapX).toBe(1);
            expect(tile!.mapY).toBe(1);
        });

        test('getTile возвращает null для неверных координат', () => {
            expect(gameMap.getTile(-1, 0)).toBeNull();
            expect(gameMap.getTile(0, -1)).toBeNull();
            expect(gameMap.getTile(5, 0)).toBeNull();
            expect(gameMap.getTile(0, 5)).toBeNull();
        });

        test('тайлы правильного типа', () => {
            const seaTile = gameMap.getTile(0, 0);
            expect(seaTile!.tileType).toBe(0); // DEEP_SEA
            
            const landTile = gameMap.getTile(1, 1);
            expect(landTile!.tileType).toBe(2); // SHELF
            
            const baseTile = gameMap.getTile(2, 2);
            expect(baseTile!.dopTip).toBe(8); // BASE zone
        });
    });

    describe('строительство', () => {
        test('setBuilding создаёт здание', () => {
            const building = gameMap.setBuilding(1, 1, BuildingType.LANCHER);
            expect(building).not.toBeNull();
            expect(gameMap.getTile(1, 1)!.building).toBe(building);
        });

        test('setBuilding уменьшает деньги', () => {
            const initialMoney = gameMap.money;
            gameMap.money = 1000; // Достаточно денег
            gameMap.setBuilding(1, 1, BuildingType.LANCHER);
            expect(gameMap.money).toBeLessThan(1000);
        });

        test('setBuilding возвращает null если нельзя строить', () => {
            const building = gameMap.setBuilding(0, 0, BuildingType.LANCHER); // Море
            expect(building).toBeNull();
        });

        test('setBuildingAtStart создаёт готовое здание', () => {
            const building = gameMap.setBuildingAtStart(1, 1, BuildingType.LANCHER);
            expect(building).not.toBeNull();
            expect(building!.state).toBe(TileState.READY);
        });

        test('setBuildingAtStart обновляет счётчики', () => {
            gameMap.setBuildingAtStart(1, 1, BuildingType.RADAR);
            expect(gameMap.radarLevel).toBe(1);
            
            gameMap.setBuildingAtStart(1, 2, BuildingType.MONEY);
            expect(gameMap.moneyBonus).toBe(2);
            
            gameMap.setBuildingAtStart(1, 3, BuildingType.BUILD);
            expect(gameMap.buildSpeed).toBe(6);
        });
    });

    describe('туман войны', () => {
        test('visibilityMap инициализируется правильно', () => {
            expect(gameMap.visibilityMap.length).toBe(5);
            expect(gameMap.visibilityMap[0].length).toBe(5);
            
            // Для игрока - всё не видно
            expect(gameMap.visibilityMap[1][1]).toBe(0);
        });

        test('revealArea открывает видимость', () => {
            gameMap.revealArea(2, 2, 1);
            
            // Тайл в центре видим
            expect(gameMap.visibilityMap[2][2]).toBe(1);
            // Соседние тайлы тоже видимы
            expect(gameMap.visibilityMap[1][2]).toBe(1);
            expect(gameMap.visibilityMap[3][2]).toBe(1);
            expect(gameMap.visibilityMap[2][1]).toBe(1);
            expect(gameMap.visibilityMap[2][3]).toBe(1);
        });

        test('revealArea работает с краями', () => {
            gameMap.revealArea(0, 0, 1);
            expect(gameMap.visibilityMap[0][0]).toBe(1);
            expect(gameMap.visibilityMap[1][0]).toBe(1);
            expect(gameMap.visibilityMap[0][1]).toBe(1);
        });
    });

    describe('поиск зданий', () => {
        test('getBuildings возвращает здания правильного типа', () => {
            gameMap.setBuildingAtStart(1, 1, BuildingType.LANCHER);
            gameMap.setBuildingAtStart(1, 2, BuildingType.LANCHER);
            gameMap.setBuildingAtStart(1, 3, BuildingType.PRO);
            
            const launchers = gameMap.getBuildings(BuildingType.LANCHER);
            expect(launchers.length).toBe(2);
            
            const pros = gameMap.getBuildings(BuildingType.PRO);
            expect(pros.length).toBe(1);
        });

        test('getBuildings возвращает пустой массив если нет зданий', () => {
            const buildings = gameMap.getBuildings(BuildingType.LANCHER);
            expect(buildings.length).toBe(0);
        });
    });

    describe('свободные тайлы', () => {
        test('getFreeTiles возвращает только свободные тайлы', () => {
            const freeTiles = gameMap.getFreeTiles();
            // В тестовой карте 9 тайлов суши (3x3)
            expect(freeTiles.length).toBe(9);
        });

        test('getSeaTiles возвращает только морские тайлы', () => {
            const seaTiles = gameMap.getSeaTiles();
            // 16 тайлов моря (5x5 - 3x3)
            expect(seaTiles.length).toBe(16);
        });
    });

    describe('экономика', () => {
        test('getIncome возвращает базовый доход', () => {
            expect(gameMap.getIncome()).toBe(4); // 3 + 1
        });

        test('getIncome учитывает бонус', () => {
            gameMap.moneyBonus = 3;
            expect(gameMap.getIncome()).toBe(6); // 3 + 3
        });

        test('canAfford проверяет наличие денег', () => {
            gameMap.money = 100;
            expect(gameMap.canAfford(BuildingType.LANCHER)).toBe(true);
            expect(gameMap.canAfford(BuildingType.MONEY)).toBe(false);
        });

        test('spendMoney уменьшает баланс', () => {
            gameMap.money = 100;
            gameMap.spendMoney(BuildingType.LANCHER);
            expect(gameMap.money).toBe(0);
        });

        test('spendMoney возвращает false если недостаточно денег', () => {
            gameMap.money = 10;
            const result = gameMap.spendMoney(BuildingType.LANCHER);
            expect(result).toBe(false);
            expect(gameMap.money).toBe(10);
        });

        test('getBuildSpeedBonus возвращает бонус', () => {
            expect(gameMap.getBuildSpeedBonus()).toBeCloseTo(0.6); // 0.1 + 5/10
        });

        test('getReloadSpeedBonus возвращает бонус', () => {
            expect(gameMap.getReloadSpeedBonus()).toBeCloseTo(0.1); // 0.1 + 0/10
        });
    });

    describe('проверка поражения', () => {
        test('getBaseCount возвращает начальное значение', () => {
            expect(gameMap.getBaseCount()).toBe(0);
        });

        test('isDefeated возвращает true если нет баз', () => {
            expect(gameMap.isDefeated()).toBe(true);
        });

        test('isDefeated возвращает false если есть базы', () => {
            gameMap.setBuildingAtStart(2, 2, BuildingType.BASE);
            expect(gameMap.isDefeated()).toBe(false);
        });
    });

    describe('обновление', () => {
        test('update вызывает обновление тайлов', () => {
            const updateSpy = jest.fn();
            const tile = gameMap.getTile(1, 1);
            if (tile) {
                tile.update = updateSpy;
            }
            
            gameMap.update(1);
            expect(updateSpy).toHaveBeenCalledWith(1);
        });

        test('update обновляет ракеты', () => {
            const missile = {
                update: jest.fn().mockReturnValue(false),
            };
            gameMap.projectileManager.missiles.push(missile as any);
            
            gameMap.update(1);
            expect(missile.update).toHaveBeenCalledWith(1);
        });

        test('update обновляет вертолёты', () => {
            const helicopter = {
                update: jest.fn().mockReturnValue(false),
            };
            gameMap.helicopters.push(helicopter as any);
            
            gameMap.update(1);
            expect(helicopter.update).toHaveBeenCalledWith(1);
        });
    });

    describe('PRO interception', () => {
        let proTile: any;

        beforeEach(() => {
            // Ставим ПРО установку (READY state)
            const building = gameMap.setBuildingAtStart(1, 1, BuildingType.PRO);
            proTile = gameMap.getTile(1, 1);
            // Настраиваем opponentMap
            gameMap.opponentMap = {
                projectileManager: {
                    missiles: [],
                },
            } as any;
        });

        test('firePROMissile создаёт ракету и добавляет в менеджер', () => {
            const targetMissile = { x: 100, y: 100, dx: 1, dy: 0, timeToFly: 30 } as any;
            const missile = gameMap.firePROMissile(proTile!, targetMissile);

            expect(missile).not.toBeNull();
            expect(mockContainer.addChild).toHaveBeenCalled();
            // Проверяем что ПРО на перезарядке
            expect(proTile!.building?.canIntercept()).toBe(false);
        });

        test('firePROMissile возвращает null если нет здания', () => {
            const emptyTile = gameMap.getTile(2, 2);
            const targetMissile = { x: 100, y: 100, dx: 1, dy: 0, timeToFly: 30 } as any;
            const missile = gameMap.firePROMissile(emptyTile!, targetMissile);
            expect(missile).toBeNull();
        });

        test('firePROMissile возвращает null если ПРО на перезарядке', () => {
            const targetMissile = { x: 100, y: 100, dx: 1, dy: 0, timeToFly: 30 } as any;
            // Первый запуск — ок
            gameMap.firePROMissile(proTile!, targetMissile);
            // Второй — должен вернуть null (reload)
            const missile2 = gameMap.firePROMissile(proTile!, targetMissile);
            expect(missile2).toBeNull();
        });

        test('onPRODetonate уничтожает ракеты в радиусе поражения', () => {
            // Добавляем вражеские ракеты
            const enemyMissile1 = {
                x: 500, y: 500,
                destroyProjectile: jest.fn(),
                parent: {} as any,
            };
            const enemyMissile2 = {
                x: 1000, y: 1000, // Далеко за радиусом
                destroyProjectile: jest.fn(),
                parent: {} as any,
            };
            gameMap.opponentMap!.projectileManager.missiles.push(
                enemyMissile1 as any,
                enemyMissile2 as any,
            );

            // Вызываем onPRODetonate с координатами рядом с enemyMissile1
            (gameMap as any).onPRODetonate(500, 500, 100, 1.0);

            expect(enemyMissile1.destroyProjectile).toHaveBeenCalled();
            expect(enemyMissile2.destroyProjectile).not.toHaveBeenCalled();
        });

        test('onPRODetonate не уничтожает ракеты вне радиуса', () => {
            const enemyMissile = {
                x: 1000, y: 1000,
                destroyProjectile: jest.fn(),
                parent: {} as any,
            };
            gameMap.opponentMap!.projectileManager.missiles.push(enemyMissile as any);

            // Взрыв вдали от ракеты
            (gameMap as any).onPRODetonate(0, 0, 50, 1.0);

            expect(enemyMissile.destroyProjectile).not.toHaveBeenCalled();
        });

        test('onPRODetonate учитывает effectiveness', () => {
            const enemyMissile = {
                x: 500, y: 500,
                destroyProjectile: jest.fn(),
                parent: {} as any,
            };
            gameMap.opponentMap!.projectileManager.missiles.push(enemyMissile as any);

            // effectiveness = 0 — никогда не сбивает
            (gameMap as any).onPRODetonate(500, 500, 100, 0.0);

            expect(enemyMissile.destroyProjectile).not.toHaveBeenCalled();
        });

        test('onPRODetonate чистит удалённые из сцены ракеты', () => {
            const liveMissile = {
                x: 500, y: 500,
                destroyProjectile: jest.fn(),
                parent: {} as any,
            };
            const deadMissile = {
                x: 500, y: 500,
                destroyProjectile: jest.fn(),
                parent: null, // Уже удалён из сцены
            };
            const missiles = gameMap.opponentMap!.projectileManager.missiles;
            missiles.push(liveMissile as any, deadMissile as any);

            (gameMap as any).onPRODetonate(500, 500, 100, 1.0);

            // deadMissile должен быть удалён из списка, не вызывая destroyProjectile
            expect(deadMissile.destroyProjectile).not.toHaveBeenCalled();
            expect(liveMissile.destroyProjectile).toHaveBeenCalled();
            // deadMissile больше нет в списке
            expect(missiles.length).toBe(0);
        });

        test('proEffectivenessBonus и proBlastRadiusMultiplier передаются в PROMissile', () => {
            gameMap.proEffectivenessBonus = 0.2;
            gameMap.proBlastRadiusMultiplier = 3;

            const targetMissile = { x: 100, y: 100, dx: 1, dy: 0, timeToFly: 30 } as any;
            const missile = gameMap.firePROMissile(proTile!, targetMissile);

            expect(missile).not.toBeNull();
        });
    });

    describe('helicopter intercept', () => {
        let vppTile: any;

        beforeEach(() => {
            // Ставим ВПП и делаем её готовой к запуску
            const building = gameMap.setBuildingAtStart(1, 1, BuildingType.VPP);
            expect(building).not.toBeNull();
            vppTile = gameMap.getTile(1, 1);
            // Состояние READY после setBuildingAtStart
            building!.live = building!.maxLive;
            // Делаем вертолёт готовым (завершаем перезарядку)
            building!.completeReload();
        });

        test('launchInterceptorHelicopter создаёт перехватчик с ATTACK_HELI', () => {
            const enemyHeli = {
                x: 500, y: 500,
                live: 100,
                takeDamage: jest.fn(),
                destroy: jest.fn(),
                toGlobal: jest.fn().mockReturnValue({ x: 500, y: 500 }),
            } as any;

            const heli = gameMap.launchInterceptorHelicopter(vppTile, enemyHeli);
            expect(heli).not.toBeNull();
            expect(heli!.targetHelicopter).toBe(enemyHeli);
            // должен быть добавлен в менеджер
            expect(gameMap.projectileManager.helicopters.length).toBe(1);
        });

        test('launchInterceptorHelicopter возвращает null если ВПП не готова', () => {
            // Расходуем вертолёт
            gameMap.projectileManager.helicopters.length = 0;
            const building = vppTile?.building;
            if (building) building.setDischarged();

            const enemyHeli = {
                x: 500, y: 500,
                live: 100,
            } as any;
            const heli = gameMap.launchInterceptorHelicopter(vppTile, enemyHeli);
            expect(heli).toBeNull();
        });
    });
});
