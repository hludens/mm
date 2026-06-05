import * as PIXI from "pixi.js";
import { MetagameScreen } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { metagameState } from "./MetagameState";

export class StartScreen extends MetagameScreen {
  private newGameBtn!: Button;
  private continueBtn!: Button;
  private settingsBtn!: Button;
  private titleText!: PIXI.Text;
  private animationContainer!: PIXI.Container;
  private animTime: number = 0;

  get id(): string {
    return "start";
  }

  init(width: number, height: number): void {
    super.init(width, height);
    this.addChild(this.createBackground(0x0a0a1a));

    this.animationContainer = new PIXI.Container();
    this.addChild(this.animationContainer);

    this.titleText = new PIXI.Text("ВОЙНА ОСТРОВОВ", {
      fontSize: 48,
      fill: 0xffd700,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    this.titleText.anchor.set(0.5);
    this.titleText.x = width / 2;
    this.titleText.y = height / 2 - 140;
    this.addChild(this.titleText);

    const subtitle = new PIXI.Text("Island War", {
      fontSize: 18,
      fill: 0x888888,
      fontFamily: "Arial",
      fontStyle: "italic",
    });
    subtitle.anchor.set(0.5);
    subtitle.x = width / 2;
    subtitle.y = height / 2 - 100;
    this.addChild(subtitle);

    this.newGameBtn = new Button("НОВАЯ ИГРА", {
      width: 260,
      height: 54,
      bgColor: 0x1a4a1a,
      hoverColor: 0x2a6a2a,
      fontSize: 22,
    });
    this.newGameBtn.x = (width - 260) / 2;
    this.newGameBtn.y = height / 2 + 40;
    this.newGameBtn.onClick = () => {
      const manager = this.parent as ScreenManager;
      manager.show(ScreenManager.SCREENS.MAIN);
    };
    this.addChild(this.newGameBtn);

    this.continueBtn = new Button("ПРОДОЛЖИТЬ", {
      width: 260,
      height: 54,
      fontSize: 22,
    });
    this.continueBtn.x = (width - 260) / 2;
    this.continueBtn.y = height / 2 + 105;
    this.continueBtn.onClick = () => {
      const manager = this.parent as ScreenManager;
      manager.show(ScreenManager.SCREENS.MAIN);
    };
    this.addChild(this.continueBtn);

    this.settingsBtn = new Button("НАСТРОЙКИ", {
      width: 180,
      height: 40,
      bgColor: 0x333344,
      hoverColor: 0x444466,
      fontSize: 16,
    });
    this.settingsBtn.x = (width - 180) / 2;
    this.settingsBtn.y = height / 2 + 175;
    this.settingsBtn.onClick = () => {
      const manager = this.parent as ScreenManager;
      manager.showOverlay(ScreenManager.SCREENS.SETTINGS);
    };
    this.addChild(this.settingsBtn);
  }

  onShow(): void {
    this.continueBtn.enabled = metagameState.hasContinue();
  }

  update(delta: number): void {
    this.animTime += delta * 0.02;
    this.animationContainer.rotation = Math.sin(this.animTime) * 0.05;
  }
}
