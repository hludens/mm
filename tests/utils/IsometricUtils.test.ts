/**
 * Тесты для утилит изометрической проекции
 */
import { cartToIso, isoToCart, getMapIsoSize, tileToScreen } from '../../src/utils/IsometricUtils';

describe('IsometricUtils', () => {
    describe('cartToIso', () => {
        test('конвертация начала координат', () => {
            const result = cartToIso(0, 0);
            expect(result.x).toBeCloseTo(0);
            expect(result.y).toBeCloseTo(0);
        });

        test('конвертация точки (1, 0)', () => {
            const result = cartToIso(1, 0);
            expect(result.x).toBeCloseTo(40 * 0.866 / 2);
            expect(result.y).toBeCloseTo(40 * 0.5 / 2);
        });

        test('конвертация точки (0, 1)', () => {
            const result = cartToIso(0, 1);
            expect(result.x).toBeCloseTo(-40 * 0.866 / 2);
            expect(result.y).toBeCloseTo(40 * 0.5 / 2);
        });

        test('конвертация точки (1, 1)', () => {
            const result = cartToIso(1, 1);
            expect(result.x).toBeCloseTo(0);
            expect(result.y).toBeCloseTo(40 * 0.5);
        });

        test('конвертация отрицательных координат', () => {
            const result = cartToIso(-1, -1);
            expect(result.x).toBeCloseTo(0);
            expect(result.y).toBeCloseTo(-40 * 0.5);
        });
    });

    describe('isoToCart', () => {
        test('обратная конвертация начала координат', () => {
            const result = isoToCart(0, 0);
            expect(result.x).toBeCloseTo(0);
            expect(result.y).toBeCloseTo(0);
        });

        test('обратная конвертация точки', () => {
            const iso = cartToIso(2, 3);
            const cart = isoToCart(iso.x, iso.y);
            expect(cart.x).toBeCloseTo(2);
            expect(cart.y).toBeCloseTo(3);
        });

        test('обратная конвертация для разных точек', () => {
            const testPoints = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
                { x: 5, y: 5 },
                { x: 10, y: 3 },
            ];

            for (const point of testPoints) {
                const iso = cartToIso(point.x, point.y);
                const cart = isoToCart(iso.x, iso.y);
                expect(cart.x).toBeCloseTo(point.x, 5);
                expect(cart.y).toBeCloseTo(point.y, 5);
            }
        });
    });

    describe('getMapIsoSize', () => {
        test('размер карты 1x1', () => {
            const size = getMapIsoSize(1, 1);
            expect(size.width).toBeCloseTo(40 * 0.866);
            expect(size.height).toBeCloseTo(40 * 0.5);
        });

        test('размер карты 2x2', () => {
            const size = getMapIsoSize(2, 2);
            expect(size.width).toBeCloseTo(4 * 40 * 0.866 / 2);
            expect(size.height).toBeCloseTo(4 * 40 * 0.5 / 2);
        });

        test('размер прямоугольной карты', () => {
            const size = getMapIsoSize(3, 5);
            expect(size.width).toBeCloseTo(8 * 40 * 0.866 / 2);
            expect(size.height).toBeCloseTo(8 * 40 * 0.5 / 2);
        });
    });

    describe('tileToScreen', () => {
        test('конвертация тайла (0, 0)', () => {
            const result = tileToScreen(0, 0);
            expect(result.x).toBeCloseTo(0);
            expect(result.y).toBeCloseTo(0);
        });

        test('конвертация тайла (2, 3)', () => {
            const result = tileToScreen(2, 3);
            const expected = cartToIso(2, 3);
            expect(result.x).toBeCloseTo(expected.x);
            expect(result.y).toBeCloseTo(expected.y);
        });
    });

    describe('симметрия конвертаций', () => {
        test('cart → iso → cart даёт исходные координаты', () => {
            const originalX = 7;
            const originalY = 4;
            
            const iso = cartToIso(originalX, originalY);
            const back = isoToCart(iso.x, iso.y);
            
            expect(back.x).toBeCloseTo(originalX, 10);
            expect(back.y).toBeCloseTo(originalY, 10);
        });

        test('множественные конвертации сохраняют точность', () => {
            let x = 5, y = 3;
            
            for (let i = 0; i < 10; i++) {
                const iso = cartToIso(x, y);
                const cart = isoToCart(iso.x, iso.y);
                x = cart.x;
                y = cart.y;
            }
            
            expect(x).toBeCloseTo(5, 5);
            expect(y).toBeCloseTo(3, 5);
        });
    });
});
