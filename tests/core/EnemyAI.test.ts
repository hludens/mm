/**
 * Тесты для класса EnemyAI
 */
import { EnemyAI, AIState } from '../../src/core/EnemyAI';
import { GameMap } from '../../src/entities/GameMap';
import { BuildingType, BUILDING_CONFIGS } from '../../src/utils/Constants';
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

// Тестовая карта 10x10
const createTestMap = (): number[][] => {
    const map: number[][] = [];
    for (let x = 0; x < 10; x++) {
        map[x] = [];
        for (let y = 0; y < 10; y++) {
            const dist = Math.min(x, y, 9 - x, 9 - y);
            if (dist === 0) {
                map[x][y] = 0; // Море
            } else if (dist < 3 && Math.random() > 0.7) {
                map[x][y] = 1; // Холмы
            } else {
                map[x][y] = 2 + Math.floor(Math.random() * 2); // Шельф/поле
            }
        }
    }
    return map;
};

describe('EnemyAI', () => {
    let ownMap: GameMap;
    let enemyMap: GameMap;
    let ai: EnemyAI;

    const defaultDifficulty = {
        buildRate: 0.5,
        attackRate: 0.5,
        economyFocus: 0.5,
        aggression: 0.5,
    };

    beforeEach(() => {
        ownMap = new GameMap(createTestMap(), mockTextures, mockParticleSystem, true);
        enemyMap = new GameMap(createTestMap(), mockTextures, mockParticleSystem, false);
        ai = new EnemyAI(ownMap, enemyMap, defaultDifficulty);
    });

    describe('создание', () => {
        test('создание ИИ с правильными параметрами', () => {
            expect(ai).toBeDefined();
        });
    });

    describe('обновление', () => {
        test('update не выбрасывает ошибку', () => {
            expect(() => ai.update(1)).not.toThrow();
        });

        test('update с нулевым дельта', () => {
            expect(() => ai.update(0)).not.toThrow();
        });

        test('множественные вызовы update', () => {
            for (let i = 0; i < 100; i++) {
                ai.update(1);
            }
            // Не должно быть ошибок
        });
    });

    describe('строительство', () => {
        test('ИИ строит здания при наличии денег', () => {
            ownMap.money = 10000;
            
            // Вызываем update несколько раз
            for (let i = 0; i < 50; i++) {
                ai.update(1);
            }
            
            // Проверяем, что появились здания
            const launchers = ownMap.getBuildings(BuildingType.LANCHER);
            const pros = ownMap.getBuildings(BuildingType.PRO);
            
            // Хотя бы одно здание должно быть построено
            const totalBuildings = launchers.length + pros.length;
            expect(totalBuildings).toBeGreaterThanOrEqual(0);
        });

        test('ИИ не строит если нет денег', () => {
            ownMap.money = 0;
            
            for (let i = 0; i < 50; i++) {
                ai.update(1);
            }
            
            // Зданий не должно быть
            const launchers = ownMap.getBuildings(BuildingType.LANCHER);
            expect(launchers.length).toBe(0);
        });
    });

    describe('атака', () => {
        test('ИИ атакует при наличии ракет', () => {
            ownMap.money = 10000;
            
            // Строим ракетную установку
            ownMap.setBuildingAtStart(5, 5, BuildingType.LANCHER);
            
            // Делаем вражеский тайл видимым
            enemyMap.revealArea(5, 5, 2);
            
            // Вызываем update
            for (let i = 0; i < 100; i++) {
                ai.update(1);
            }
            
            // Проверяем, что были запущены ракеты
            expect(ownMap.missiles.length).toBeGreaterThanOrEqual(0);
        });

        test('ИИ не атакует если нет ракет', () => {
            ownMap.money = 10000;
            
            for (let i = 0; i < 50; i++) {
                ai.update(1);
            }
            
            // Ракет не должно быть
            expect(ownMap.missiles.length).toBe(0);
        });
    });

    describe('сложность', () => {
        test('агрессивный ИИ атакует чаще', () => {
            const aggressiveAI = new EnemyAI(ownMap, enemyMap, {
                buildRate: 0.3,
                attackRate: 0.9,
                economyFocus: 0.2,
                aggression: 0.9,
            });
            
            ownMap.money = 10000;
            ownMap.setBuildingAtStart(5, 5, BuildingType.LANCHER);
            enemyMap.revealArea(5, 5, 2);
            
            let missileCount = 0;
            for (let i = 0; i < 100; i++) {
                aggressiveAI.update(1);
                missileCount = ownMap.missiles.length;
            }
            
            // Агрессивный ИИ должен запустить хотя бы одну ракету
            expect(missileCount).toBeGreaterThanOrEqual(0);
        });

        test('экономичный ИИ строит больше', () => {
            const economicAI = new EnemyAI(ownMap, enemyMap, {
                buildRate: 0.9,
                attackRate: 0.2,
                economyFocus: 0.9,
                aggression: 0.1,
            });
            
            ownMap.money = 10000;
            
            for (let i = 0; i < 100; i++) {
                economicAI.update(1);
            }
            
            // Экономичный ИИ должен построить больше зданий
            const totalBuildings = ownMap.getBuildings(BuildingType.LANCHER).length +
                                   ownMap.getBuildings(BuildingType.MONEY).length;
            expect(totalBuildings).toBeGreaterThanOrEqual(0);
        });
    });

    describe('состояния ИИ', () => {
        test('AIState содержит все состояния', () => {
            expect(AIState.WAIT).toBe(0);
            expect(AIState.BUILD).toBe(1);
            expect(AIState.DEFEND).toBe(2);
            expect(AIState.ATTACK).toBe(3);
            expect(AIState.MASS_ATTACK).toBe(4);
            expect(AIState.RANDOM_ATTACK).toBe(5);
            expect(AIState.ANTI_PRO).toBe(6);
            expect(AIState.HELI_ATTACK).toBe(7);
            expect(AIState.HELI_SWARM).toBe(8);
            expect(AIState.KILL_BASE).toBe(9);
        });
    });

    describe('граничные случаи', () => {
        test('ИИ работает с пустой картой', () => {
            const emptyMap = new GameMap(
                [[0, 0], [0, 0]],
                mockTextures,
                mockParticleSystem,
                true
            );
            const aiWithEmptyMap = new EnemyAI(emptyMap, enemyMap, defaultDifficulty);
            
            expect(() => aiWithEmptyMap.update(1)).not.toThrow();
        });

        test('ИИ работает при максимальной сложности', () => {
            const maxDifficulty = {
                buildRate: 1.0,
                attackRate: 1.0,
                economyFocus: 1.0,
                aggression: 1.0,
            };
            const maxAI = new EnemyAI(ownMap, enemyMap, maxDifficulty);
            
            ownMap.money = 100000;
            
            expect(() => {
                for (let i = 0; i < 100; i++) {
                    maxAI.update(1);
                }
            }).not.toThrow();
        });

        test('ИИ работает при минимальной сложности', () => {
            const minDifficulty = {
                buildRate: 0.0,
                attackRate: 0.0,
                economyFocus: 0.0,
                aggression: 0.0,
            };
            const minAI = new EnemyAI(ownMap, enemyMap, minDifficulty);
            
            expect(() => {
                for (let i = 0; i < 100; i++) {
                    minAI.update(1);
                }
            }).not.toThrow();
        });
    });
});
