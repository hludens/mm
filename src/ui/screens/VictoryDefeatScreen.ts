import * as PIXI from "pixi.js";
import { MetagameScreen, ScreenTransitionData } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { metagameState, MissionRating } from "./MetagameState";

export interface GameResult {
  victory: boolean;
  missionId: string;
  time: number;
  damageTaken: number;
  enemiesDestroyed: number;
  [key: string]: unknown;
}

export class VictoryDefeatScreen extends MetagameScreen {
  private resultText!: PIXI.Text;
  private statsContainer!: PIXI.Container;
  private ratingText!: PIXI.Text;
  private continueBtn!: Button;
  private currentResult: GameResult | null = null;
  private particles: PIXI.Graphics[] = [];
  private particleTimer: number = 0;

  get id(): string {
    return "victory_defeat";
  }

  init(width: number, height: number): void {
    super.init(width, height);
    this.addChild(this.createBackground(0x0a0a1a));

    this.resultText = new PIXI.Text("", {
      fontSize: 52,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    this.resultText.anchor.set(0.5);
    this.resultText.x = width / 2;
    this.resultText.y = 100;
    this.addChild(this.resultText);

    this.ratingText = new PIXI.Text("", {
      fontSize: 28,
      fontFamily: "Arial",
    });
    this.ratingText.anchor.set(0.5);
    this.ratingText.x = width / 2;
    this.ratingText.y = 170;
    this.addChild(this.ratingText);

    this.statsContainer = new PIXI.Container();
    this.statsContainer.x = width / 2 - 120;
    this.statsContainer.y = 220;
    this.addChild(this.statsContainer);

    this.continueBtn = new Button("ПРОДОЛЖИТЬ", {
      width: 240,
      height: 54,
      bgColor: 0x1a4a1a,
      hoverColor: 0x2a6a2a,
      fontSize: 20,
    });
    this.continueBtn.x = (width - 240) / 2;
    this.continueBtn.y = height - 100;
    this.continueBtn.onClick = () => {
      (this.parent as ScreenManager).show(ScreenManager.SCREENS.MAIN);
    };
    this.addChild(this.continueBtn);
  }

  onShow(data?: ScreenTransitionData): void {
    this.currentResult = data as unknown as GameResult;
    if (!this.currentResult) return;

    const victory = this.currentResult.victory;
    this.resultText.text = victory ? "ПОБЕДА" : "ПОРАЖЕНИЕ";
    this.resultText.style.fill = victory ? 0x33ff33 : 0xff3333;

    let rating: MissionRating = "none";
    if (victory) {
      if (this.currentResult.damageTaken < 3 && this.currentResult.time < 300) rating = "gold";
      else if (this.currentResult.damageTaken < 8 && this.currentResult.time < 600) rating = "silver";
      else rating = "bronze";

      const ratingColors: Record<MissionRating, number> = { none: 0x666666, bronze: 0xcd7f32, silver: 0xc0c0c0, gold: 0xffd700 };
      const ratingLabels: Record<MissionRating, string> = { none: "", bronze: "Бронза", silver: "Серебро", gold: "Золото" };
      this.ratingText.text = `⭐ ${ratingLabels[rating]}`;
      this.ratingText.style.fill = ratingColors[rating];

      metagameState.completeMission(this.currentResult.missionId, rating, {
        time: this.currentResult.time,
        damageTaken: this.currentResult.damageTaken,
        enemiesDestroyed: this.currentResult.enemiesDestroyed,
      });
    } else {
      this.ratingText.text = "";
    }

    this.statsContainer.removeChildren();
    const stats = [
      `Время: ${Math.floor(this.currentResult.time / 60)}:${(this.currentResult.time % 60).toString().padStart(2, "0")}`,
      `Получено урона: ${this.currentResult.damageTaken}`,
      `Уничтожено врагов: ${this.currentResult.enemiesDestroyed}`,
    ];
    stats.forEach((s, i) => {
      const t = new PIXI.Text(s, {
        fontSize: 16,
        fill: 0xcccccc,
        fontFamily: "Arial",
      });
      t.y = i * 30;
      this.statsContainer.addChild(t);
    });

    if (victory) {
      const moneyEarned = 100 + Math.floor(Math.random() * 200);
      metagameState.data.money += moneyEarned;
      const moneyText = new PIXI.Text(`+${moneyEarned}💰`, {
        fontSize: 18, fill: 0xffd700, fontFamily: "Arial",
      });
      moneyText.y = stats.length * 30 + 10;
      this.statsContainer.addChild(moneyText);
      metagameState.save();
    }
  }

  update(delta: number): void {
    if (!this.currentResult?.victory) return;
    this.particleTimer += delta;
    if (this.particleTimer > 5) {
      this.particleTimer = 0;
      const p = new PIXI.Graphics();
      p.beginFill(0xffd700);
      p.drawCircle(0, 0, 3);
      p.endFill();
      p.x = Math.random() * this.screenWidth;
      p.y = -10;
      this.addChild(p);
      this.particles.push(p);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].y += delta * 0.5;
      if (this.particles[i].y > this.screenHeight + 10) {
        this.removeChild(this.particles[i]);
        this.particles.splice(i, 1);
      }
    }
  }
}
