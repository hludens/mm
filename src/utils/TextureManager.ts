/**
 * Менеджер текстур для загрузки и управления спрайтами
 * Поддерживает спрайт-листы (atlas) и отдельные текстуры
 */

import * as PIXI from 'pixi.js';

// ═══════════════════════════════════════════════════════════════
// ТИПЫ
// ═══════════════════════════════════════════════════════════════

/** Формат JSON спрайт-листа (TexturePacker/Adobe Animate) */
export interface AtlasFrame {
    frame: { x: number; y: number; w: number; h: number };
    rotated: boolean;
    trimmed: boolean;
    spriteSourceSize: { x: number; y: number; w: number; h: number };
    sourceSize: { w: number; h: number };
}

export interface AtlasData {
    frames: Record<string, AtlasFrame>;
    meta: {
        app: string;
        version: string;
        image: string;
        format: string;
        size: { w: number; h: number };
        scale: string;
    };
}

/** Опции загрузки текстур */
export interface TextureLoadOptions {
    basePath?: string;
    imageExtension?: string;
}

// ═══════════════════════════════════════════════════════════════
// МЕНЕДЖЕР ТЕКСТУР
// ═══════════════════════════════════════════════════════════════

export class TextureManager {
    private static instance: TextureManager;
    
    // Кэш текстур: ключ → текстура
    private textureCache: Map<string, PIXI.Texture> = new Map();
    
    // Кэш атласов: имя → данные атласа
    private atlasCache: Map<string, AtlasData> = new Map();
    
    // Базовый путь к ассетам
    private basePath: string = 'assets/sprites/';
    
    // Расширение файлов изображений
    private imageExtension: string = '.png';

    private constructor() {}

    static getInstance(): TextureManager {
        if (!TextureManager.instance) {
            TextureManager.instance = new TextureManager();
        }
        return TextureManager.instance;
    }

    /**
     * Установить базовый путь к ассетам
     */
    setBasePath(path: string): void {
        this.basePath = path;
    }

    /**
     * Установить расширение файлов
     */
    setImageExtension(ext: string): void {
        this.imageExtension = ext;
    }

    // ═══════════════════════════════════════════════════════════
    // ЗАГРУЗКА АТЛАСОВ
    // ═══════════════════════════════════════════════════════════

    /**
     * Загрузить спрайт-лист (атлас) из JSON + PNG
     * @param name Имя атласа (без расширения)
     * @param jsonPath Путь к JSON файлу (опционально, если отличается от name)
     */
    async loadAtlas(name: string, jsonPath?: string): Promise<void> {
        const path = jsonPath || `${this.basePath}${name}`;
        const jsonUrl = `${path}.json`;
        const imageUrl = `${path}${this.imageExtension}`;

        try {
            // Загружаем JSON с данными кадров
            const response = await fetch(jsonUrl);
            if (!response.ok) {
                throw new Error(`Failed to load atlas JSON: ${jsonUrl}`);
            }
            const atlasData: AtlasData = await response.json();
            this.atlasCache.set(name, atlasData);

            // Загружаем изображение
            const texture = await PIXI.Texture.fromURL(imageUrl);
            
            // Создаём текстуры для каждого кадра
            const baseTexture = texture.baseTexture;
            
            for (const [rawName, frameData] of Object.entries(atlasData.frames)) {
                const { x, y, w, h } = frameData.frame;
                const trimmedName = rawName.trim();
                
                const frameTexture = new PIXI.Texture(
                    baseTexture,
                    new PIXI.Rectangle(x, y, w, h),
                    new PIXI.Rectangle(0, 0, frameData.sourceSize.w, frameData.sourceSize.h),
                    frameData.trimmed
                        ? new PIXI.Rectangle(
                            frameData.spriteSourceSize.x,
                            frameData.spriteSourceSize.y,
                            frameData.sourceSize.w,
                            frameData.sourceSize.h
                        )
                        : undefined,
                );
                
                this.textureCache.set(trimmedName, frameTexture);
            }

            console.log(`Atlas loaded: ${name} (${Object.keys(atlasData.frames).length} frames)`);
        } catch (error) {
            console.error(`Error loading atlas ${name}:`, error);
            throw error;
        }
    }

    /**
     * Загрузить несколько атласов параллельно
     */
    async loadAtlases(atlasList: Array<{ name: string; path?: string }>): Promise<void> {
        const promises = atlasList.map(({ name, path }) => this.loadAtlas(name, path));
        await Promise.all(promises);
    }

    // ═══════════════════════════════════════════════════════════
    // ЗАГРУЗКА АНИМИРОВАННЫХ АТЛАСОВ (Adobe Animate)
    // ═══════════════════════════════════════════════════════════

    /**
     * Загрузить атлас в формате Adobe Animate
     * Формат: {"ATLAS": {"SPRITES":[{"SPRITE":{"name":"...","x":...,"y":...,"w":...,"h":...}}]}}
     * Регистрирует каждый кадр как {name}_{frameName}, а первый кадр — как {name}
     */
    async loadAnimateAtlas(name: string, jsonPath?: string): Promise<void> {
        const path = jsonPath || `${this.basePath}${name}`;
        const jsonUrl = `${path}.json`;
        const imageUrl = `${path}${this.imageExtension}`;

        try {
            const response = await fetch(jsonUrl);
            if (!response.ok) { throw new Error(`Failed to load Animate atlas JSON: ${jsonUrl}`); }
            const atlasData = await response.json();

            const sprites: Array<{ SPRITE: { name: string; x: number; y: number; w: number; h: number } }> =
                atlasData.ATLAS?.SPRITES || [];

            const texture = await PIXI.Texture.fromURL(imageUrl);
            const baseTexture = texture.baseTexture;

            for (const item of sprites) {
                const { name: frameName, x, y, w, h } = item.SPRITE;
                const frameTexture = new PIXI.Texture(
                    baseTexture,
                    new PIXI.Rectangle(x, y, w, h),
                );
                this.textureCache.set(`${name}_${frameName}`, frameTexture);
            }

            // Первый кадр регистрируем под именем атласа для простого доступа
            if (sprites.length > 0) {
                const first = sprites[0].SPRITE;
                const firstTexture = new PIXI.Texture(
                    baseTexture,
                    new PIXI.Rectangle(first.x, first.y, first.w, first.h),
                );
                this.textureCache.set(name, firstTexture);
            }

            this.atlasCache.set(name, atlasData);
        } catch (error) {
            console.error(`Error loading Animate atlas ${name}:`, error);
            throw error;
        }
    }

    /**
     * Загрузить Animate-атлас по произвольным URL (для файлов с нестандартными именами)
     */
    async loadAnimateAtlasRaw(name: string, jsonUrl: string, imageUrl: string): Promise<void> {
        try {
            const response = await fetch(jsonUrl);
            if (!response.ok) { throw new Error(`Failed to load Animate atlas JSON: ${jsonUrl}`); }
            const atlasData = await response.json();

            const sprites: Array<{ SPRITE: { name: string; x: number; y: number; w: number; h: number } }> =
                atlasData.ATLAS?.SPRITES || [];

            const texture = await PIXI.Texture.fromURL(imageUrl);
            const baseTexture = texture.baseTexture;

            for (const item of sprites) {
                const { name: frameName, x, y, w, h } = item.SPRITE;
                const frameTexture = new PIXI.Texture(
                    baseTexture,
                    new PIXI.Rectangle(x, y, w, h),
                );
                this.textureCache.set(`${name}_${frameName}`, frameTexture);
            }

            if (sprites.length > 0) {
                const first = sprites[0].SPRITE;
                const firstTexture = new PIXI.Texture(
                    baseTexture,
                    new PIXI.Rectangle(first.x, first.y, first.w, first.h),
                );
                this.textureCache.set(name, firstTexture);
            }

            this.atlasCache.set(name, atlasData);
        } catch (error) {
            console.error(`Error loading Animate atlas raw ${name}:`, error);
            throw error;
        }
    }

    // ═══════════════════════════════════════════════════════════
    // ЗАГРУЗКА ОТДЕЛЬНЫХ ТЕКСТУР
    // ═══════════════════════════════════════════════════════════

    /**
     * Загрузить отдельную текстуру
     */
    async loadTexture(key: string, url: string): Promise<PIXI.Texture> {
        // Проверяем кэш
        if (this.textureCache.has(key)) {
            return this.textureCache.get(key)!;
        }

        const fullUrl = `${this.basePath}${url}`;
        const texture = await PIXI.Texture.fromURL(fullUrl);
        this.textureCache.set(key, texture);
        
        return texture;
    }

    /**
     * Загрузить несколько текстур параллельно
     */
    async loadTextures(textureMap: Record<string, string>): Promise<void> {
        const entries = Object.entries(textureMap);
        const promises = entries.map(([key, url]) => this.loadTexture(key, url));
        await Promise.all(promises);
    }

    // ═══════════════════════════════════════════════════════════
    // ПОЛУЧЕНИЕ ТЕКСТУР
    // ═══════════════════════════════════════════════════════════

    /**
     * Получить текстуру по ключу
     */
    getTexture(key: string): PIXI.Texture | undefined {
        return this.textureCache.get(key);
    }

    /**
     * Получить текстуру или выбросить ошибку
     */
    getTextureOrThrow(key: string): PIXI.Texture {
        const texture = this.textureCache.get(key);
        if (!texture) {
            throw new Error(`Texture not found: ${key}`);
        }
        return texture;
    }

    /**
     * Получить текстуру здания по типу и кадру
     */
    getBuildingTexture(buildingType: number, frame: number = 0): PIXI.Texture | undefined {
        const key = this.getBuildingFrameKey(buildingType, frame);
        return this.textureCache.get(key);
    }

    /**
     * Получить текстуру эффекта
     */
    getEffectTexture(effectName: string): PIXI.Texture | undefined {
        return this.textureCache.get(effectName);
    }

    /**
     * Получить текстуру тайла
     */
    getTileTexture(tileType: number): PIXI.Texture | undefined {
        return this.textureCache.get(`tile_${tileType}`);
    }

    // ═══════════════════════════════════════════════════════════
    // ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
    // ═══════════════════════════════════════════════════════════

    /**
     * Сгенерировать ключ кадра здания
     */
    getBuildingFrameKey(buildingType: number, frame: number): string {
        const buildingNames: Record<number, string> = {
            0: 'launcher',
            1: 'pro',
            2: 'zenit',
            3: 'vpp',
            4: 'sea_platform',
            5: 'amis_ub',
            6: 'radar',
            7: 'money',
            8: 'factory',
            9: 'fuel',
            10: 'base',
            11: 'base_ub',
        };
        
        const name = buildingNames[buildingType] || 'unknown';
        const frameStr = frame.toString().padStart(2, '0');
        return `${name}_${frameStr}`;
    }

    /**
     * Проверить, загружена ли текстура
     */
    hasTexture(key: string): boolean {
        return this.textureCache.has(key);
    }

    /**
     * Получить все ключи текстур по префиксу
     */
    getKeysByPrefix(prefix: string): string[] {
        return Array.from(this.textureCache.keys()).filter(key => key.startsWith(prefix));
    }

    /**
     * Установить текстуру в кэш (для заглушек)
     */
    setTexture(key: string, texture: PIXI.Texture): void {
        this.textureCache.set(key, texture);
    }

    /**
     * Очистить кэш текстур
     */
    clearCache(): void {
        for (const texture of this.textureCache.values()) {
            texture.destroy(true);
        }
        this.textureCache.clear();
        this.atlasCache.clear();
    }

    /**
     * Получить статистику кэша
     */
    getCacheStats(): { textures: number; atlases: number } {
        return {
            textures: this.textureCache.size,
            atlases: this.atlasCache.size,
        };
    }
}

// ═══════════════════════════════════════════════════════════════
// ЭКСПОРТ СИНГЛТОНА
// ═══════════════════════════════════════════════════════════════

export const textureManager = TextureManager.getInstance();
