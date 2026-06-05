/**
 * Тесты для системы частиц
 */
import { ParticleSystem, ParticleConfig } from '../../src/utils/ParticleSystem';

// Мок для PIXI
const mockSprite = {
    x: 0,
    y: 0,
    rotation: 0,
    scale: { set: jest.fn() },
    alpha: 1,
    destroy: jest.fn(),
    anchor: { set: jest.fn() },
};

const mockTexture = {} as any;

const mockContainer = {
    addChild: jest.fn(),
    removeChild: jest.fn(),
    children: [],
};

describe('ParticleSystem', () => {
    let particleSystem: ParticleSystem;

    beforeEach(() => {
        particleSystem = new ParticleSystem(mockContainer as any);
    });

    describe('создание', () => {
        test('создание системы частиц', () => {
            expect(particleSystem).toBeDefined();
        });

        test('getActiveCount возвращает 0 для пустой системы', () => {
            expect(particleSystem.getActiveCount()).toBe(0);
        });
    });

    describe('загрузка текстур', () => {
        test('loadTextures загружает текстуры', () => {
            const textures = {
                smoke: mockTexture,
                explosion: mockTexture,
                spark: mockTexture,
            };
            
            particleSystem.loadTextures(textures);
            // Не должно быть ошибок
        });
    });

    describe('дым', () => {
        test('addSmoke создаёт частицу', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(100, 200, 45);
            expect(particleSystem.getActiveCount()).toBe(1);
        });

        test('addSmoke без текстуры не создаёт частицу', () => {
            particleSystem.addSmoke(100, 200, 45);
            expect(particleSystem.getActiveCount()).toBe(0);
        });

        test('множественные частицы дыма', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            
            for (let i = 0; i < 10; i++) {
                particleSystem.addSmoke(i * 10, i * 10, i * 10);
            }
            
            expect(particleSystem.getActiveCount()).toBe(10);
        });
    });

    describe('взрывы', () => {
        test('addExplosion создаёт частицу', () => {
            particleSystem.loadTextures({ explosion: mockTexture });
            particleSystem.addExplosion(100, 200);
            expect(particleSystem.getActiveCount()).toBe(1);
        });

        test('addExplosion создаёт искры если есть текстура', () => {
            particleSystem.loadTextures({
                explosion: mockTexture,
                spark: mockTexture,
            });
            particleSystem.addExplosion(100, 200);
            // 1 взрыв + 5 искр
            expect(particleSystem.getActiveCount()).toBe(6);
        });

        test('addExplosion без текстуры не создаёт частицу', () => {
            particleSystem.addExplosion(100, 200);
            expect(particleSystem.getActiveCount()).toBe(0);
        });
    });

    test('addPROIntercept создаёт частицу', () => {
        particleSystem.loadTextures({ boomPRO: mockTexture });
        particleSystem.addPROIntercept(100, 200);
        expect(particleSystem.getActiveCount()).toBe(1);
    });

    test('addPROIntercept без текстуры не создаёт частицу', () => {
        particleSystem.addPROIntercept(100, 200);
        expect(particleSystem.getActiveCount()).toBe(0);
    });

    describe('эффект запуска', () => {
        test('addLaunchEffect создаёт частицу', () => {
            particleSystem.loadTextures({ smokeStart: mockTexture });
            particleSystem.addLaunchEffect(100, 200);
            expect(particleSystem.getActiveCount()).toBe(1);
        });

        test('addLaunchEffect без текстуры не создаёт частицу', () => {
            particleSystem.addLaunchEffect(100, 200);
            expect(particleSystem.getActiveCount()).toBe(0);
        });
    });

    describe('обновление', () => {
        test('update обновляет все частицы', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(100, 200, 45);
            
            particleSystem.update();
            // Не должно быть ошибок
        });

        test('update уменьшает время жизни', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(100, 200, 45);
            
            // Обновляем много раз
            for (let i = 0; i < 30; i++) {
                particleSystem.update();
            }
            
            // Частицы должны исчезнуть
            expect(particleSystem.getActiveCount()).toBe(0);
        });

        test('update с пустой системой', () => {
            expect(() => particleSystem.update()).not.toThrow();
        });
    });

    describe('очистка', () => {
        test('clear удаляет все частицы', () => {
            particleSystem.loadTextures({
                smoke: mockTexture,
                explosion: mockTexture,
                spark: mockTexture,
            });
            
            particleSystem.addSmoke(100, 200, 45);
            particleSystem.addExplosion(200, 300);
            particleSystem.addPROIntercept(300, 400);
            
            const initialCount = particleSystem.getActiveCount();
            expect(initialCount).toBeGreaterThan(0);
            
            particleSystem.clear();
            expect(particleSystem.getActiveCount()).toBe(0);
        });

        test('clear на пустой системе', () => {
            expect(() => particleSystem.clear()).not.toThrow();
        });
    });

    describe('граничные случаи', () => {
        test('очень много частиц', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            
            for (let i = 0; i < 100; i++) {
                particleSystem.addSmoke(Math.random() * 800, Math.random() * 600, Math.random() * 360);
            }
            
            expect(particleSystem.getActiveCount()).toBe(100);
            
            // Обновляем пока все не исчезнут
            for (let i = 0; i < 50; i++) {
                particleSystem.update();
            }
            
            expect(particleSystem.getActiveCount()).toBe(0);
        });

        test('отрицательные координаты', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(-100, -200, 0);
            expect(particleSystem.getActiveCount()).toBe(1);
        });

        test('нулевые координаты', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(0, 0, 0);
            expect(particleSystem.getActiveCount()).toBe(1);
        });

        test('экстремальные значения', () => {
            particleSystem.loadTextures({ smoke: mockTexture });
            particleSystem.addSmoke(999999, 999999, 3600);
            expect(particleSystem.getActiveCount()).toBe(1);
        });
    });

    describe('порядок вызовов', () => {
        test('правильная последовательность операций', () => {
            // 1. Загрузка текстур
            particleSystem.loadTextures({
                smoke: mockTexture,
                explosion: mockTexture,
            });
            
            // 2. Добавление частиц
            particleSystem.addSmoke(100, 100, 0);
            particleSystem.addExplosion(200, 200);
            
            expect(particleSystem.getActiveCount()).toBe(2);
            
            // 3. Обновление
            particleSystem.update();
            expect(particleSystem.getActiveCount()).toBe(2);
            
            // 4. Очистка
            particleSystem.clear();
            expect(particleSystem.getActiveCount()).toBe(0);
        });
    });
});
