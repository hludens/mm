import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";

export class ShopScreen extends MetagameScreen {
  get id(): string {
    return "shop";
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
    panel.drawRoundedRect(width / 2 - 250, height / 2 - 180, 500, 360, 12);
    panel.endFill();
    panel.lineStyle(2, 0x0f3460);
    panel.drawRoundedRect(width / 2 - 250, height / 2 - 180, 500, 360, 12);
    this.addChild(panel);

    this.addChild(this.createTitle("МАГАЗИН", height / 2 - 150, 26));

    const placeholder = new PIXI.Text("🛒 Раздел в разработке", {
      fontSize: 20,
      fill: 0x888888,
      fontFamily: "Arial",
      fontStyle: "italic",
    });
    placeholder.anchor.set(0.5);
    placeholder.x = width / 2;
    placeholder.y = height / 2;
    this.addChild(placeholder);

    const desc = new PIXI.Text("Здесь можно будет покупать улучшения\nи бонусы за внутриигровую валюту.", {
      fontSize: 14,
      fill: 0x666666,
      fontFamily: "Arial",
      align: "center",
    });
    desc.anchor.set(0.5);
    desc.x = width / 2;
    desc.y = height / 2 + 40;
    this.addChild(desc);

    const moneyText = new PIXI.Text(`💰 ${metagameState.data.money}`, {
      fontSize: 18,
      fill: 0xffd700,
      fontFamily: "Arial",
    });
    moneyText.anchor.set(0.5);
    moneyText.x = width / 2;
    moneyText.y = height / 2 - 100;
    this.addChild(moneyText);

    const closeBtn = new Button("ЗАКРЫТЬ", {
      width: 160,
      height: 44,
      fontSize: 16,
    });
    closeBtn.x = width / 2 - 80;
    closeBtn.y = height / 2 + 120;
    closeBtn.onClick = () => {
      (this.parent as ScreenManager).hideOverlay();
    };
    this.addChild(closeBtn);
  }
}
