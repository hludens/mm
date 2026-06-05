/**
 * Менеджер звуков - заглушка
 * В будущем можно будет подключить Web Audio API или Howler.js
 */

export enum Sound {
    BUILD = 'build',
    BUILD_COMPLETE = 'build_complete',
    MISSILE_LAUNCH = 'missile_launch',
    MISSILE_EXPLOSION = 'missile_explosion',
    HIT = 'hit',
    DESTROY = 'destroy',
    HELICOPTER = 'helicopter',
    MONEY = 'money',
    CLICK = 'click',
    ERROR = 'error',
    SOVETNIK = 'sovietnik',
    VICTORY = 'victory',
    DEFEAT = 'defeat',
}

class SoundManagerClass {
    private enabled: boolean = true;
    private volume: number = 0.5;
    private sounds: Map<string, any> = new Map();

    /**
     * Воспроизвести звук
     */
    play(sound: Sound): void {
        if (!this.enabled) return;
        
        // Заглушка - в консоли можно видеть вызовы
        console.log(`[Sound] Playing: ${sound}`);
        
        // В будущем здесь будет реальное воспроизведение:
        // const audio = this.sounds.get(sound);
        // if (audio) {
        //     audio.volume = this.volume;
        //     audio.play();
        // }
    }

    /**
     * Остановить звук
     */
    stop(sound: Sound): void {
        console.log(`[Sound] Stopped: ${sound}`);
    }

    /**
     * Установить громкость
     */
    setVolume(volume: number): void {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Включить/выключить звуки
     */
    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    /**
     * Загрузить звук (для будущей реализации)
     */
    loadSound(sound: Sound, url: string): void {
        console.log(`[Sound] Loading: ${sound} from ${url}`);
        // const audio = new Audio(url);
        // this.sounds.set(sound, audio);
    }

    /**
     * Предзагрузка всех звуков
     */
    async preloadSounds(): Promise<void> {
        console.log('[Sound] Preloading sounds...');
        // В будущем - загрузка всех звуковых файлов
    }
}

export const SoundManager = new SoundManagerClass();
