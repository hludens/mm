import * as PIXI from "pixi.js";
import { MetagameScreen, ScreenTransitionData } from "./MetagameScreen";
import { Button } from "./Button";
import { ScreenManager } from "./ScreenManager";
import { missionManager } from "../../core/MissionManager";

interface DialogueLine {
  speaker: string;
  text: string;
}

export class BriefingScreen extends MetagameScreen {
  private chatContainer!: PIXI.Container;
  private speakerImage!: PIXI.Graphics;
  private dialogueText!: PIXI.Text;
  private speakerNameText!: PIXI.Text;
  private startBtn!: Button;
  private closeBtn!: Button;

  private currentLines: DialogueLine[] = [];
  private currentLineIndex: number = 0;
  private typewriterCharIndex: number = 0;
  private typewriterTimer: number = 0;
  private typewriterSpeed: number = 2;
  private isTyping: boolean = false;
  private fullCurrentText: string = "";
  private missionId: string = "";

  get id(): string {
    return "briefing";
  }

  init(width: number, height: number): void {
    super.init(width, height);

    const overlay = new PIXI.Graphics();
    overlay.beginFill(0x000000, 0.6);
    overlay.drawRect(0, 0, width, height);
    overlay.endFill();
    this.addChild(overlay);

    const panel = new PIXI.Graphics();
    panel.beginFill(0x0a0a1a, 0.95);
    panel.drawRoundedRect(40, 40, width - 80, height - 80, 12);
    panel.endFill();
    panel.lineStyle(2, 0x0f3460);
    panel.drawRoundedRect(40, 40, width - 80, height - 80, 12);
    this.addChild(panel);

    const title = new PIXI.Text("БРИФИНГ", {
      fontSize: 24,
      fill: 0xffd700,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    title.x = 70;
    title.y = 60;
    this.addChild(title);

    this.speakerImage = new PIXI.Graphics();
    this.speakerImage.beginFill(0x16213e);
    this.speakerImage.drawRoundedRect(0, 0, 120, 160, 8);
    this.speakerImage.endFill();
    this.speakerImage.x = width - 200;
    this.speakerImage.y = 100;
    this.addChild(this.speakerImage);

    this.speakerNameText = new PIXI.Text("", {
      fontSize: 14,
      fill: 0x88aaff,
      fontWeight: "bold",
      fontFamily: "Arial",
    });
    this.speakerNameText.x = width - 200;
    this.speakerNameText.y = 270;
    this.addChild(this.speakerNameText);

    this.chatContainer = new PIXI.Container();
    this.chatContainer.x = 70;
    this.chatContainer.y = 100;
    this.addChild(this.chatContainer);

    this.dialogueText = new PIXI.Text("", {
      fontSize: 15,
      fill: 0xcccccc,
      fontFamily: "Arial",
      wordWrap: true,
      wordWrapWidth: width - 370,
      lineHeight: 22,
    });
    this.chatContainer.addChild(this.dialogueText);

    this.startBtn = new Button("НАЧАТЬ МИССИЮ", {
      width: 220,
      height: 48,
      bgColor: 0x1a4a1a,
      hoverColor: 0x2a6a2a,
      fontSize: 16,
    });
    this.startBtn.x = width / 2 - 110;
    this.startBtn.y = height - 110;
    this.startBtn.visible = false;
    this.startBtn.onClick = () => {
      const manager = this.parent as ScreenManager;
      manager.hideOverlay();
      if (manager.onStartMission) {
        manager.onStartMission(this.missionId);
      }
    };
    this.addChild(this.startBtn);

    this.closeBtn = new Button("✕", {
      width: 36,
      height: 36,
      bgColor: 0x442222,
      hoverColor: 0x663333,
      fontSize: 18,
    });
    this.closeBtn.x = width - 90;
    this.closeBtn.y = 50;
    this.closeBtn.onClick = () => {
      (this.parent as ScreenManager).hideOverlay();
    };
    this.addChild(this.closeBtn);

    this.interactive = true;
    this.on("pointerdown", () => this.advanceDialogue());
  }

  onShow(data?: ScreenTransitionData): void {
    this.missionId = (data?.missionId as string) || "";
    this.currentLines = this.getDialogueForMission(this.missionId);
    this.currentLineIndex = 0;
    this.startBtn.visible = false;
    this.showCurrentLine();
  }

  private getDialogueForMission(missionId: string): DialogueLine[] {
    const mission = missionManager.getMission(missionId);
    const missionName = mission?.name || "Миссия";
    const DL: DialogueLine[] = [];
    mission?.briefing.forEach((v) => {
      const d = { speaker: "", text: "" };
      const j = v.split("##");
      d.speaker = j[0];
      d.text = j[1];
      DL.push(d);
    });
    if (DL.length > 0) return DL;

    return [
      {
        speaker: "Командир",
        text: `Добро пожаловать, командир. Начинаем операцию "${missionName}".`,
      },
      {
        speaker: "Командир",
        text: mission?.description || "Выполните поставленную задачу.",
      },
      {
        speaker: "Советник",
        text: "У нас есть разведданные о позициях противника. Будьте осторожны.",
      },
      {
        speaker: "Командир",
        text: "Приготовьтесь к высадке. Удачи, командир.",
      },
    ];
  }

  private showCurrentLine(): void {
    if (this.currentLineIndex >= this.currentLines.length) {
      this.dialogueText.text =
        "Все указания получены. Нажмите кнопку для начала миссии.";
      this.startBtn.visible = true;
      this.isTyping = false;
      return;
    }

    const line = this.currentLines[this.currentLineIndex];
    this.fullCurrentText = line.text;
    this.typewriterCharIndex = 0;
    this.isTyping = true;
    this.dialogueText.text = "";

    this.speakerNameText.text = line.speaker;
    this.speakerImage.clear();
    const colors: Record<string, number> = {
      Командир: 0x4488ff,
      Советник: 0x88ff44,
    };
    this.speakerImage.beginFill(colors[line.speaker] || 0x666666);
    this.speakerImage.drawRoundedRect(0, 0, 120, 160, 8);
    this.speakerImage.endFill();

    const initial = new PIXI.Text(line.speaker === "Командир" ? "👤" : "💡", {
      fontSize: 48,
    });
    initial.anchor.set(0.5);
    initial.x = 60;
    initial.y = 80;
    this.speakerImage.addChild(initial);
  }

  private advanceDialogue(): void {
    if (this.isTyping) {
      this.dialogueText.text = this.fullCurrentText;
      this.isTyping = false;
      return;
    }
    this.currentLineIndex++;
    this.showCurrentLine();
  }

  update(delta: number): void {
    if (!this.isTyping) return;

    this.typewriterTimer += delta;
    if (this.typewriterTimer >= this.typewriterSpeed) {
      this.typewriterTimer = 0;
      this.typewriterCharIndex++;
      if (this.typewriterCharIndex <= this.fullCurrentText.length) {
        this.dialogueText.text = this.fullCurrentText.substring(
          0,
          this.typewriterCharIndex,
        );
      } else {
        this.isTyping = false;
      }
    }
  }
}
