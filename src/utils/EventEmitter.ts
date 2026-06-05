/**
 * Система событий для связи компонентов
 * Позволяет компонентам общаться без прямых зависимостей
 */

export type EventCallback = (...args: any[]) => void;

/**
 * Простой EventEmitter для внутриигровых событий
 */
export class EventEmitter {
    private listeners: Map<string, Set<EventCallback>> = new Map();

    /**
     * Подписаться на событие
     */
    on(event: string, callback: EventCallback): this {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback);
        return this;
    }

    /**
     * Подписаться на событие однократно
     */
    once(event: string, callback: EventCallback): this {
        const wrapper = (...args: any[]) => {
            this.off(event, wrapper);
            callback(...args);
        };
        return this.on(event, wrapper);
    }

    /**
     * Отписаться от события
     */
    off(event: string, callback: EventCallback): this {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.delete(callback);
            if (callbacks.size === 0) {
                this.listeners.delete(event);
            }
        }
        return this;
    }

    /**
     * Вызвать событие
     */
    emit(event: string, ...args: any[]): this {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            for (const callback of callbacks) {
                try {
                    callback(...args);
                } catch (error) {
                    console.error(`EventEmitter error in "${event}":`, error);
                }
            }
        }
        return this;
    }

    /**
     * Удалить все слушатели события
     */
    removeAllListeners(event?: string): this {
        if (event) {
            this.listeners.delete(event);
        } else {
            this.listeners.clear();
        }
        return this;
    }

    /**
     * Получить количество слушателей
     */
    listenerCount(event: string): number {
        return this.listeners.get(event)?.size ?? 0;
    }
}

// ═══════════════════════════════════════════════════════════════
// ГЛОБАЛЬНЫЕ СОБЫТИЯ ИГРЫ
// ═══════════════════════════════════════════════════════════════

export const GameEvents = {
    // Здания
    BUILDING_CREATED: 'building:created',
    BUILDING_DESTROYED: 'building:destroyed',
    BUILDING_UPGRADED: 'building:upgraded',
    BUILDING_DAMAGED: 'building:damaged',
    
    // Ракеты
    MISSILE_LAUNCHED: 'missile:launched',
    MISSILE_HIT: 'missile:hit',
    MISSILE_INTERCEPTED: 'missile:intercepted',
    
    // Вертолёты
    HELICOPTER_LAUNCHED: 'helicopter:launched',
    HELICOPTER_DESTROYED: 'helicopter:destroyed',
    HELICOPTER_ARRIVED: 'helicopter:arrived',
    
    // Экономика
    MONEY_CHANGED: 'money:changed',
    INCOME_RECEIVED: 'income:received',

    // Перемещение
    BUILDING_RELOCATED: 'building:relocated',
    
    // Игра
    GAME_STARTED: 'game:started',
    GAME_PAUSED: 'game:paused',
    GAME_RESUMED: 'game:resumed',
    GAME_OVER: 'game:over',
    VICTORY: 'game:victory',
    DEFEAT: 'game:defeat',
    
    // Интерфейс
    TILE_SELECTED: 'tile:selected',
    TILE_DESELECTED: 'tile:deselected',
    BUILD_MODE_CHANGED: 'buildMode:changed',
    
    // ИИ
    AI_DECISION: 'ai:decision',
    AI_ATTACK: 'ai:attack',
    AI_BUILD: 'ai:build',
} as const;

// Тип для событий игры
export type GameEventType = typeof GameEvents[keyof typeof GameEvents];

// ═══════════════════════════════════════════════════════════════
// ГЛОБАЛЬНЫЙ ЭМИТТЕР
// ═══════════════════════════════════════════════════════════════

class GlobalEventBus {
    private static instance: GlobalEventBus;
    private emitter: EventEmitter;

    private constructor() {
        this.emitter = new EventEmitter();
    }

    static getInstance(): GlobalEventBus {
        if (!GlobalEventBus.instance) {
            GlobalEventBus.instance = new GlobalEventBus();
        }
        return GlobalEventBus.instance;
    }

    get bus(): EventEmitter {
        return this.emitter;
    }
}

export const globalEvents = GlobalEventBus.getInstance().bus;
