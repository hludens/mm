import { Missile } from "../entities/Missile";
import { PROMissile } from "../entities/PROMissile";
import { Helicopter } from "../entities/Helicopter";
import { MapTile } from "../entities/MapTile";
import { BuildingType } from "../config/Constants";

export class ProjectileManager {
  public missiles: Missile[] = [];
  public proMissiles: PROMissile[] = [];
  public helicopters: Helicopter[] = [];

  update(delta: number): void {
    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const finished = this.missiles[i].update(delta);
      if (finished) {
        this.missiles.splice(i, 1);
      }
    }

    for (let i = this.proMissiles.length - 1; i >= 0; i--) {
      const finished = this.proMissiles[i].update(delta);
      if (finished) {
        this.proMissiles.splice(i, 1);
      }
    }

    for (let i = this.helicopters.length - 1; i >= 0; i--) {
      const finished = this.helicopters[i].update(delta);
      if (finished) {
        this.helicopters.splice(i, 1);
      }
    }
  }

  addMissile(missile: Missile): void {
    this.missiles.push(missile);
  }

  addPROMissile(missile: PROMissile): void {
    this.proMissiles.push(missile);
  }

  addHelicopter(helicopter: Helicopter): void {
    this.helicopters.push(helicopter);
  }

  getMissiles(): Missile[] {
    return this.missiles;
  }

  getPROMissiles(): PROMissile[] {
    return this.proMissiles;
  }

  getHelicopters(): Helicopter[] {
    return this.helicopters;
  }

  clear(): void {
    this.missiles.length = 0;
    this.proMissiles.length = 0;
    this.helicopters.length = 0;
  }
}
