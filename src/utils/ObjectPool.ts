/**
 * Пул объектов для переиспользования
 * Используется для частиц, ракет и других часто создаваемых объектов
 */

export class ObjectPool<T> {
    private pool: T[] = [];
    private createFn: () => T;
    private resetFn: (obj: T) => void;
    private activeCount: number = 0;

    /**
     * @param createFn Функция создания нового объекта
     * @param resetFn Функция сброса объекта перед повторным использованием
     * @param initialSize Начальный размер пула
     */
    constructor(
        createFn: () => T,
        resetFn: (obj: T) => void,
        initialSize: number = 10
    ) {
        this.createFn = createFn;
        this.resetFn = resetFn;

        // Предварительно создаём объекты
        for (let i = 0; i < initialSize; i++) {
            this.pool.push(createFn());
        }
    }

    /**
     * Получить объект из пула
     */
    get(): T {
        this.activeCount++;
        
        if (this.pool.length > 0) {
            return this.pool.pop()!;
        }
        
        // Пуст - создаём новый
        return this.createFn();
    }

    /**
     * Вернуть объект в пул
     */
    release(obj: T): void {
        this.resetFn(obj);
        this.activeCount--;
        this.pool.push(obj);
    }

    /**
     * Получить количество объектов в пуле
     */
    get poolSize(): number {
        return this.pool.length;
    }

    /**
     * Получить количество активных объектов
     */
    get active(): number {
        return this.activeCount;
    }

    /**
     * Получить общий размер (пул + активные)
     */
    get totalSize(): number {
        return this.pool.length + this.activeCount;
    }

    /**
     * Очистить пул
     */
    clear(): void {
        this.pool.length = 0;
    }

    /**
     * Установить минимальный размер пула
     */
    ensureSize(minSize: number): void {
        while (this.pool.length < minSize) {
            this.pool.push(this.createFn());
        }
    }
}

// ═══════════════════════════════════════════════════════════════
// СПЕЦИАЛИЗИРОВАННЫЕ ПУЛЫ
// ═══════════════════════════════════════════════════════════════

/**
 * Пул для массивов (для временных вычислений)
 */
export class ArrayPool<T> {
    private pool: T[][] = [];
    private maxLength: number;

    constructor(maxPoolSize: number = 20, maxLength?: number) {
        this.maxLength = maxLength ?? 100;
    }

    /**
     * Получить массив
     */
    get(): T[] {
        if (this.pool.length > 0) {
            return this.pool.pop()!;
        }
        return [];
    }

    /**
     * Вернуть массив
     */
    release(arr: T[]): void {
        if (this.pool.length < this.maxLength) {
            arr.length = 0;
            this.pool.push(arr);
        }
    }
}
