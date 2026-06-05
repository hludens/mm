import * as PIXI from "pixi.js";

export type MissionRating = "none" | "bronze" | "silver" | "gold";

export interface MissionProgress {
  completed: boolean;
  rating: MissionRating;
  stats: {
    time: number;
    damageTaken: number;
    enemiesDestroyed: number;
  };
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  maxProgress: number;
}

export interface AchievementProgress {
  id: string;
  current: number;
  unlocked: boolean;
}

export interface SaveData {
  missions: Record<string, MissionProgress>;
  achievements: AchievementProgress[];
  settings: {
    soundVolume: number;
    musicVolume: number;
  };
  unlockedUpgrades: string[];
  unlockedAdvisors: number[]; // AdvisorType[]
  advisorLevels: Record<number, number>; // AdvisorType -> level
  money: number;
  lastPlayedMission: string | null;
}

export class MetagameState {
  private static STORAGE_KEY = "island_war_metagame";

  public data: SaveData;
  public achievementDefs: AchievementDef[] = [];

  constructor() {
    this.data = this.getDefaultSave();
    this.initAchievementDefs();
  }

  private getDefaultSave(): SaveData {
    return {
      missions: {},
      achievements: [],
      settings: {
        soundVolume: 0.7,
        musicVolume: 0.5,
      },
      unlockedUpgrades: [],
      unlockedAdvisors: [],
      advisorLevels: {},
      money: 0,
      lastPlayedMission: null,
    };
  }

  private initAchievementDefs(): void {
    this.achievementDefs = [
      {
        id: "first_win",
        name: "Первая победа",
        description: "Выиграйте любую миссию",
        icon: "trophy",
        maxProgress: 1,
      },
      {
        id: "missile_master",
        name: "Ракетный мастер",
        description: "Уничтожьте 50 вражеских зданий",
        icon: "missile",
        maxProgress: 50,
      },
      {
        id: "survivor",
        name: "Живучий",
        description: "Выиграйте миссию, потеряв менее 5 зданий",
        icon: "shield",
        maxProgress: 1,
      },
      {
        id: "speedrunner",
        name: "Скоростник",
        description: "Выиграйте миссию за 5 минут",
        icon: "lightning",
        maxProgress: 1,
      },
      {
        id: "economist",
        name: "Экономист",
        description: "Накопите 5000 денег",
        icon: "coin",
        maxProgress: 5000,
      },
      {
        id: "builder",
        name: "Строитель",
        description: "Постройте 100 зданий",
        icon: "hammer",
        maxProgress: 100,
      },
      {
        id: "veteran",
        name: "Ветеран",
        description: "Пройдите все миссии",
        icon: "star",
        maxProgress: 3,
      },
      {
        id: "gold_rush",
        name: "Золотая лихорадка",
        description: "Получите золото во всех миссиях",
        icon: "crown",
        maxProgress: 3,
      },
    ];
  }

  load(): void {
    try {
      const raw = localStorage.getItem(MetagameState.STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SaveData;
        this.data = {
          ...this.getDefaultSave(),
          ...saved,
          missions: { ...this.getDefaultSave().missions, ...saved.missions },
          achievements: saved.achievements || [],
        };
      }
    } catch {
      this.data = this.getDefaultSave();
    }
  }

  save(): void {
    try {
      localStorage.setItem(
        MetagameState.STORAGE_KEY,
        JSON.stringify(this.data),
      );
    } catch {
      // localStorage недоступен
    }
  }

  completeMission(
    id: string,
    rating: MissionRating,
    stats: { time: number; damageTaken: number; enemiesDestroyed: number },
  ): void {
    const existing = this.data.missions[id];
    const ratingOrder: Record<MissionRating, number> = {
      none: 0,
      bronze: 1,
      silver: 2,
      gold: 3,
    };
    if (!existing || ratingOrder[rating] > ratingOrder[existing.rating]) {
      this.data.missions[id] = { completed: true, rating, stats };
    }
    this.data.lastPlayedMission = id;
    this.save();
  }

  getMissionProgress(id: string): MissionProgress {
    return (
      this.data.missions[id] || {
        completed: false,
        rating: "none",
        stats: { time: 0, damageTaken: 0, enemiesDestroyed: 0 },
      }
    );
  }

  getAchievementProgress(id: string): AchievementProgress {
    return (
      this.data.achievements.find((a) => a.id === id) || {
        id,
        current: 0,
        unlocked: false,
      }
    );
  }

  updateAchievement(id: string, increment: number): void {
    const def = this.achievementDefs.find((a) => a.id === id);
    if (!def) return;
    let prog = this.data.achievements.find((a) => a.id === id);
    if (!prog) {
      prog = { id, current: 0, unlocked: false };
      this.data.achievements.push(prog);
    }
    prog.current = Math.min(prog.current + increment, def.maxProgress);
    if (prog.current >= def.maxProgress && !prog.unlocked) {
      prog.unlocked = true;
    }
    this.save();
  }

  hasContinue(): boolean {
    return this.data.lastPlayedMission !== null;
  }

  setSoundVolume(v: number): void {
    this.data.settings.soundVolume = v;
    this.save();
  }

  setMusicVolume(v: number): void {
    this.data.settings.musicVolume = v;
    this.save();
  }
}

export const metagameState = new MetagameState();
