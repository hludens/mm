import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";
import { ADVISOR_CONFIG, AdvisorType, ADVISOR_UPGRADE_COST, ADVISOR_COOLDOWN_REDUCTION_PER_LEVEL } from "../../config/GameBalance";

export class UpgradesScreen extends MetagameScreen {
  private itemsContainer!: PIXI.Container;
  private moneyText!: PIXI.Text;

  get id(): string {
    return "upgrades";
  }

  init(width: number, height: number): void {
    super.init(width, height);

    const overlay = new PIXI.Graphics();
    overlay.beginFill(0x000000, 0.7);
    overlay.drawRect(0, 0, width, height);
    overlay.endFill();
    this.addChild(overlay);

    const panel = new PIXI.Graphics();
    panel.beginFill(0x0a0a1a, 0.95);
    panel.drawRoundedRect(width / 2 - 300, height / 2 - 240, 600, 480, 12);
    panel.endFill();
    panel.lineStyle(2, 0x0f3460);
    panel.drawRoundedRect(width / 2 - 300, height / 2 - 240, 600, 480, 12);
    this.addChild(panel);

    this.addChild(this.createTitle("СОВЕТНИКИ", height / 2 - 210, 26));

    this.moneyText = new PIXI.Text("", {
      fontSize: 16,
      fill: 0xffd700,
      fontFamily: "Arial",
      fontWeight: "bold",
    });
    this.moneyText.x = width / 2 + 160;
    this.moneyText.y = height / 2 - 210;
    this.addChild(this.moneyText);

    this.itemsContainer = new PIXI.Container();
    this.itemsContainer.x = width / 2 - 260;
    this.itemsContainer.y = height / 2 - 170;
    this.addChild(this.itemsContainer);

    this.buildAdvisorList();

    const closeBtn = new Button("ЗАКРЫТЬ", {
      width: 160,
      height: 44,
      fontSize: 16,
    });
    closeBtn.x = width / 2 - 80;
    closeBtn.y = height / 2 + 210;
    closeBtn.onClick = () => {
      (this.parent as ScreenManager).hideOverlay();
    };
    this.addChild(closeBtn);
  }

  private buildAdvisorList(): void {
    this.itemsContainer.removeChildren();
    this.moneyText.text = `💰 ${metagameState.data.money}`;

    const advisorTypes = [
      AdvisorType.RAZVEDKA,
      AdvisorType.UDAR,
      AdvisorType.ANTIRADAR,
      AdvisorType.REMONT,
      AdvisorType.SPONSOR,
      AdvisorType.KAMUFLAZH_SOV,
    ];

    let yOffset = 0;
    for (const at of advisorTypes) {
      const config = ADVISOR_CONFIG[at];
      if (!config) continue;

      const unlocked = metagameState.data.unlockedAdvisors.includes(at);
      const level = metagameState.data.advisorLevels[at] || 0;
      const cooldownTicks = Math.floor(config.cooldown * Math.pow(ADVISOR_COOLDOWN_REDUCTION_PER_LEVEL, level));
      const cooldownSec = Math.floor(cooldownTicks / 60);

      const item = this.createAdvisorItem(config.name, config.description, unlocked, level, cooldownSec, at);
      item.y = yOffset;
      this.itemsContainer.addChild(item);
      yOffset += 62;
    }
  }

  private createAdvisorItem(
    name: string,
    desc: string,
    unlocked: boolean,
    level: number,
    cooldownSec: number,
    advisorType: number,
  ): PIXI.Container {
    const container = new PIXI.Container();

    const bg = new PIXI.Graphics();
    bg.beginFill(unlocked ? 0x1a2e1a : 0x141428);
    bg.drawRoundedRect(0, 0, 520, 56, 6);
    bg.endFill();
    bg.lineStyle(1, unlocked ? 0x33aa33 : 0x333344);
    bg.drawRoundedRect(0, 0, 520, 56, 6);
    container.addChild(bg);

    const nameT = new PIXI.Text(name, {
      fontSize: 14,
      fill: unlocked ? 0xffffff : 0x666666,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    nameT.x = 12;
    nameT.y = 5;
    container.addChild(nameT);

    const descT = new PIXI.Text(desc, {
      fontSize: 11,
      fill: 0x888888,
      fontFamily: "Arial",
    });
    descT.x = 12;
    descT.y = 26;
    container.addChild(descT);

    if (unlocked) {
      const lvlText = new PIXI.Text(`ур.${level} | КД:${cooldownSec}s`, {
        fontSize: 11,
        fill: 0x88aa88,
        fontFamily: "Arial",
      });
      lvlText.x = 12;
      lvlText.y = 40;
      container.addChild(lvlText);

      // Кнопка улучшения
      const cost = ADVISOR_UPGRADE_COST * (level + 1);
      const upgradeBtn = new PIXI.Text(`[Улучшить ${cost}$]`, {
        fontSize: 12,
        fill: metagameState.data.money >= cost ? 0x44ff44 : 0x666666,
        fontFamily: "monospace",
      });
      upgradeBtn.x = 390;
      upgradeBtn.y = 18;
      upgradeBtn.interactive = true;
      upgradeBtn.buttonMode = true;
      upgradeBtn.on("pointerdown", () => {
        if (metagameState.data.money >= cost) {
          metagameState.data.money -= cost;
          metagameState.data.advisorLevels[advisorType] = (level || 0) + 1;
          metagameState.save();
          this.buildAdvisorList();
        }
      });
      container.addChild(upgradeBtn);
    } else {
      // Кнопка покупки
      const buyCost = ADVISOR_UPGRADE_COST;
      const buyBtn = new PIXI.Text(`[Купить ${buyCost}$]`, {
        fontSize: 12,
        fill: metagameState.data.money >= buyCost ? 0x44aaff : 0x666666,
        fontFamily: "monospace",
      });
      buyBtn.x = 390;
      buyBtn.y = 18;
      buyBtn.interactive = true;
      buyBtn.buttonMode = true;
      buyBtn.on("pointerdown", () => {
        if (metagameState.data.money >= buyCost) {
          metagameState.data.money -= buyCost;
          metagameState.data.unlockedAdvisors.push(advisorType);
          metagameState.data.advisorLevels[advisorType] = 1;
          metagameState.save();
          this.buildAdvisorList();
        }
      });
      container.addChild(buyBtn);

      const lockedIcon = new PIXI.Text("🔒", {
        fontSize: 18,
        fill: 0x555555,
        fontFamily: "Arial",
      });
      lockedIcon.x = 490;
      lockedIcon.y = 16;
      container.addChild(lockedIcon);
    }

    return container;
  }
}
