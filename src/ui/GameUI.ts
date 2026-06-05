import * as PIXI from "pixi.js";
import { IconButton } from "./IconButton";
import { BuildingType, BUILDING_CONFIGS } from "../config/Constants";
import { HELICOPTER_STATS, ADVISOR_CONFIG, AdvisorType } from "../config/GameBalance";
import { GameMap } from "../entities/GameMap";
import { metagameState } from "./screens/MetagameState";

const TOP_BAR_H = 40;
const BOTTOM_BAR_H = 50;
const LEFT_PANEL_W = 80;
const MONITOR_H = 90;

export class GameUI extends PIXI.Container {
  private playerMap: GameMap;
  private enemyMap: GameMap;

  private screenWidth: number = 1280;
  private screenHeight: number = 720;

  // Контейнеры
  private topBar: PIXI.Container;
  private bottomBar: PIXI.Container;
  private leftPanel: PIXI.Container;
  private monitorPanel: PIXI.Container;

  // Элементы интерфейса
  private moneyText!: PIXI.Text;
  private buildButtons: IconButton[] = [];

  // Текст информации
  private titleText!: PIXI.Text;
  private descriptionText!: PIXI.Text;
  private upgradeBtn!: PIXI.Text;
  private buildHeliBtn!: PIXI.Text;
  private relocateBtn!: PIXI.Text;

  // Фоны (для перерисовки при resize)
  private topBarBg!: PIXI.Graphics;
  private bottomBarBg!: PIXI.Graphics;
  private leftPanelBg!: PIXI.Graphics;
  private monitorPanelBg!: PIXI.Graphics;

  // Советники
  private advisorButtons: PIXI.Container[] = [];
  private advisorCooldowns: Map<number, number> = new Map();
  private advisorMaxCooldowns: Map<number, number> = new Map();

  private currentMode: "build" | "destroy" = "build";
  private selectedBuildingType: number = -1;

  private lockedBuildings: Set<number> = new Set();

  private textures: Record<string, PIXI.Texture>;

  private currentTile: any = null;

  public onSelectAllMissiles: (() => void) | null = null;
  public onSelectAllVPP: (() => void) | null = null;
  public onSelectAll: (() => void) | null = null;

  public onUpgradeBuilding: ((tile: any) => void) | null = null;
  public onBuildHelicopter: ((tile: any) => void) | null = null;
  public onRelocateBuilding: ((tile: any) => void) | null = null;

  public onAdvisorUse: Map<number, () => void> = new Map();
  private advisorCdTexts: Map<number, PIXI.Text> = new Map();

  constructor(
    playerMap: GameMap,
    enemyMap: GameMap,
    textures: Record<string, PIXI.Texture> = {},
  ) {
    super();

    this.playerMap = playerMap;
    this.enemyMap = enemyMap;
    this.textures = textures;
    this.topBar = new PIXI.Container();
    this.bottomBar = new PIXI.Container();
    this.leftPanel = new PIXI.Container();
    this.monitorPanel = new PIXI.Container();

    this.createTopBar();
    this.createBottomBar();
    this.createLeftPanel();
    this.createMonitorPanel();

    this.initBuildButtons();

    this.resize(this.screenWidth, this.screenHeight);
  }

  resize(width: number, height: number): void {
    this.screenWidth = width;
    this.screenHeight = height;

    this.redrawTopBar();
    this.redrawLeftPanel();
    this.redrawMonitorPanel();
    this.redrawBottomBar();
    this.repositionButtons();
    this.repositionMonitorContent();
  }

  // ─────────────────────────────────────────────────
  // TOP BAR
  // ─────────────────────────────────────────────────

  private createTopBar(): void {
    this.topBarBg = new PIXI.Graphics();
    this.topBar.addChild(this.topBarBg);

    this.moneyText = new PIXI.Text("Деньги: 0$", {
      fontSize: 18,
      fill: 0xffd700,
      fontWeight: "bold",
    });
    this.moneyText.y = 10;
    this.topBar.addChild(this.moneyText);

    this.addChild(this.topBar);
  }

  private redrawTopBar(): void {
    this.topBar.y = 0;
    this.topBarBg.clear();
    this.topBarBg.beginFill(0x1a1a2e, 0.9);
    this.topBarBg.drawRect(0, 0, this.screenWidth, TOP_BAR_H);
    this.topBarBg.endFill();

    this.moneyText.x = LEFT_PANEL_W + 15;
  }

  // ─────────────────────────────────────────────────
  // LEFT PANEL
  // ─────────────────────────────────────────────────

  private createLeftPanel(): void {
    this.leftPanelBg = new PIXI.Graphics();
    this.leftPanel.addChild(this.leftPanelBg);

    this.addChild(this.leftPanel);
  }

  private redrawLeftPanel(): void {
    this.leftPanel.x = 0;
    this.leftPanel.y = TOP_BAR_H;

    const h = this.screenHeight - TOP_BAR_H - MONITOR_H - BOTTOM_BAR_H;
    this.leftPanelBg.clear();
    this.leftPanelBg.beginFill(0x16213e, 0.8);
    this.leftPanelBg.drawRect(0, 0, LEFT_PANEL_W, Math.max(100, h));
    this.leftPanelBg.endFill();
  }

  private repositionButtons(): void {
    this.buildButtons.forEach((btn, index) => {
      btn.x = 10;
      btn.y = 8 + index * 50;
    });
  }

  // ─────────────────────────────────────────────────
  // BOTTOM BAR
  // ─────────────────────────────────────────────────

  private createBottomBar(): void {
    this.bottomBarBg = new PIXI.Graphics();
    this.bottomBar.addChild(this.bottomBarBg);

    this.addChild(this.bottomBar);
  }

  private redrawBottomBar(): void {
    this.bottomBar.y = this.screenHeight - BOTTOM_BAR_H;

    this.bottomBarBg.clear();
    this.bottomBarBg.beginFill(0x1a1a2e, 0.9);
    this.bottomBarBg.drawRect(0, 0, this.screenWidth, BOTTOM_BAR_H);
    this.bottomBarBg.endFill();

    // Перестраиваем кнопки массового выделения и советников
    this.rebuildBottomBarContent();
  }

  private rebuildBottomBarContent(): void {
    // Удаляем старые кнопки (кроме фона)
    const toRemove: PIXI.DisplayObject[] = [];
    for (let i = this.bottomBar.children.length - 1; i >= 0; i--) {
      const child = this.bottomBar.children[i];
      if (child !== this.bottomBarBg) {
        toRemove.push(child);
      }
    }
    for (const child of toRemove) {
      this.bottomBar.removeChild(child);
    }

    const btnStyle = { fontSize: 13, fill: 0xcccccc, fontWeight: "bold" } as PIXI.TextStyle;
    const btns = [
      { label: "[All missiles]", cb: () => this.onSelectAllMissiles?.() },
      { label: "[All VPP]", cb: () => this.onSelectAllVPP?.() },
      { label: "[All]", cb: () => this.onSelectAll?.() },
    ];
    let bx = LEFT_PANEL_W + 10;
    for (const b of btns) {
      const t = new PIXI.Text(b.label, btnStyle);
      t.x = bx;
      t.y = 15;
      t.interactive = true;
      t.buttonMode = true;
      t.on("pointerdown", b.cb);
      this.bottomBar.addChild(t);
      bx += t.width + 20;
    }

    // Кнопки советников
    this.advisorButtons = [];
    this.advisorCdTexts.clear();
    const advisorTypes = [
      AdvisorType.RAZVEDKA,
      AdvisorType.UDAR,
      AdvisorType.ANTIRADAR,
      AdvisorType.REMONT,
      AdvisorType.SPONSOR,
      AdvisorType.KAMUFLAZH_SOV,
    ];
    const advisorStyle = { fontSize: 10, fill: 0x88ff88, fontFamily: "monospace" } as PIXI.TextStyle;
    let ax = this.screenWidth - 10;

    // Строим справа налево, чтобы поместиться
    const tempContainers: { at: number; container: PIXI.Container }[] = [];
    for (const at of advisorTypes) {
      if (!metagameState.data.unlockedAdvisors.includes(at)) continue;
      const config = ADVISOR_CONFIG[at];
      const level = metagameState.data.advisorLevels[at] || 0;
      const cooldownTicks = Math.floor(config.cooldown * Math.pow(0.9, level));
      this.advisorMaxCooldowns.set(at, cooldownTicks);
      this.advisorCooldowns.set(at, 0);

      const container = new PIXI.Container();

      const bg = new PIXI.Graphics();
      bg.beginFill(0x1a3a1a, 0.8);
      bg.drawRoundedRect(0, 0, 85, 40, 4);
      bg.endFill();
      container.addChild(bg);

      const label = new PIXI.Text(config.name.substring(0, 8), advisorStyle);
      label.x = 4;
      label.y = 3;
      container.addChild(label);

      const cdText = new PIXI.Text("", {
        fontSize: 9,
        fill: 0xaaaaaa,
        fontFamily: "monospace",
      });
      cdText.x = 4;
      cdText.y = 22;
      container.addChild(cdText);
      this.advisorCdTexts.set(at, cdText);

      container.interactive = true;
      container.buttonMode = true;
      container.on("pointerdown", () => {
        if ((this.advisorCooldowns.get(at) || 0) > 0) return;
        const cb = this.onAdvisorUse.get(at);
        if (cb) cb();
        this.advisorCooldowns.set(at, cooldownTicks);
      });

      tempContainers.push({ at, container });
      this.advisorButtons.push(container);
    }

    // Размещаем справа налево
    for (let i = tempContainers.length - 1; i >= 0; i--) {
      ax -= 90;
      tempContainers[i].container.x = ax;
      tempContainers[i].container.y = 5;
      this.bottomBar.addChild(tempContainers[i].container);
    }
  }

  // ─────────────────────────────────────────────────
  // MONITOR PANEL
  // ─────────────────────────────────────────────────

  private createMonitorPanel(): void {
    this.monitorPanelBg = new PIXI.Graphics();
    this.monitorPanel.addChild(this.monitorPanelBg);

    this.titleText = new PIXI.Text("", {
      fontSize: 16,
      fill: 0xffffff,
      fontWeight: "bold",
    });
    this.titleText.y = 10;
    this.monitorPanel.addChild(this.titleText);

    this.descriptionText = new PIXI.Text("", {
      fontSize: 12,
      fill: 0xcccccc,
    });
    this.descriptionText.y = 35;
    this.monitorPanel.addChild(this.descriptionText);

    this.upgradeBtn = new PIXI.Text("", {
      fontSize: 12,
      fill: 0x00ff00,
      fontFamily: "monospace",
    });
    this.upgradeBtn.y = 60;
    this.upgradeBtn.interactive = true;
    this.upgradeBtn.buttonMode = true;
    this.upgradeBtn.on("pointerdown", () => {
      if (this.onUpgradeBuilding && this.currentTile) {
        this.onUpgradeBuilding(this.currentTile);
      }
    });
    this.monitorPanel.addChild(this.upgradeBtn);

    this.buildHeliBtn = new PIXI.Text("", {
      fontSize: 12,
      fill: 0x44aaff,
      fontFamily: "monospace",
    });
    this.buildHeliBtn.y = 60;
    this.buildHeliBtn.interactive = true;
    this.buildHeliBtn.buttonMode = true;
    this.buildHeliBtn.on("pointerdown", () => {
      if (this.onBuildHelicopter && this.currentTile) {
        this.onBuildHelicopter(this.currentTile);
      }
    });
    this.monitorPanel.addChild(this.buildHeliBtn);

    this.relocateBtn = new PIXI.Text("", {
      fontSize: 12,
      fill: 0xff8800,
      fontFamily: "monospace",
    });
    this.relocateBtn.y = 60;
    this.relocateBtn.interactive = true;
    this.relocateBtn.buttonMode = true;
    this.relocateBtn.on("pointerdown", () => {
      if (this.onRelocateBuilding && this.currentTile) {
        this.onRelocateBuilding(this.currentTile);
      }
    });
    this.monitorPanel.addChild(this.relocateBtn);

    this.addChild(this.monitorPanel);
  }

  private redrawMonitorPanel(): void {
    this.monitorPanel.x = LEFT_PANEL_W;
    this.monitorPanel.y = this.screenHeight - BOTTOM_BAR_H - MONITOR_H;

    const w = this.screenWidth - LEFT_PANEL_W;
    this.monitorPanelBg.clear();
    this.monitorPanelBg.beginFill(0x0f3460, 0.9);
    this.monitorPanelBg.drawRect(0, 0, Math.max(200, w), MONITOR_H);
    this.monitorPanelBg.endFill();
  }

  private repositionMonitorContent(): void {
    this.titleText.x = 10;
    this.descriptionText.x = 10;
    this.upgradeBtn.x = 10;
    this.buildHeliBtn.x = 200;
    this.relocateBtn.x = 400;
  }

  // ─────────────────────────────────────────────────
  // BUILD BUTTONS
  // ─────────────────────────────────────────────────

  private initBuildButtons(): void {
    const buildTypes = [
      BuildingType.DESTROY,
      BuildingType.LANCHER,
      BuildingType.PRO,
      BuildingType.ZENIT,
      BuildingType.VPP,
      BuildingType.RADAR,
      BuildingType.BUILD,
      BuildingType.MONEY,
      BuildingType.KAMUFLAZH,
    ];

    buildTypes.forEach((type) => {
      const button = new IconButton(type, this.textures);
      if (this.lockedBuildings.has(type)) {
        button.locked = true;
      }
      button.onClick = () => this.onBuildButtonClick(type);
      this.buildButtons.push(button);
      this.leftPanel.addChild(button);
    });

    this.repositionButtons();
  }

  setLockedBuildings(buildings: number[]): void {
    this.lockedBuildings = new Set(buildings);
    for (const btn of this.buildButtons) {
      btn.locked = this.lockedBuildings.has(btn.buttonType);
    }
  }

  private onBuildButtonClick(buildingType: BuildingType): void {
    this.buildButtons.forEach((btn) => (btn.selected = false));
    const button = this.buildButtons.find((b) => b.buttonType === buildingType);
    if (button) button.selected = true;
    this.selectedBuildingType = buildingType;
    this.currentMode = "build";
    this.updateMonitor(buildingType);
  }

  updateMonitor(type: number, tile?: any): void {
    this.currentTile = tile ?? null;
    const config = BUILDING_CONFIGS[type];
    if (!config) return;
    this.titleText.text = config.name || "Неизвестно";
    this.descriptionText.text = config.description || "";
    this.upgradeBtn.text = "";
    this.buildHeliBtn.text = "";
    this.relocateBtn.text = "";

    if (tile && tile.building) {
      const building = tile.building;
      this.descriptionText.text += `\nЗдоровье: ${Math.floor(building.live)}/${building.maxLive}`;
      if (building.isAdvanced) {
        this.descriptionText.text += " [Улучшено]";
      }
      if (building.canUpgrade()) {
        this.upgradeBtn.text = `[Улучшить ${building.getUpgradeCost()}$]`;
      }
      if (building.canBuildHelicopter()) {
        this.buildHeliBtn.text = `[Построить вертолёт ${HELICOPTER_STATS.COST}$]`;
      }
      if (building.canRelocate()) {
        this.relocateBtn.text = "[Сменить локацию]";
      }
    } else {
      this.descriptionText.text += `\nСтоимость: ${config.cost}$`;
    }
  }

  update(delta: number = 1): void {
    this.moneyText.text = `Деньги: ${Math.floor(this.playerMap.money)}$`;

    this.buildButtons.forEach((button) => {
      const canAfford = this.playerMap.canAfford(button.buttonType as BuildingType);
      button.updateState(canAfford);
    });

    this.updateAdvisorCooldowns(delta);
  }

  getSelectedBuildType(): number {
    return this.selectedBuildingType;
  }

  clearMonitor(): void {
    this.currentTile = null;
    this.titleText.text = "";
    this.descriptionText.text = "";
    this.upgradeBtn.text = "";
    this.buildHeliBtn.text = "";
  }

  getCurrentTile(): any {
    return this.currentTile;
  }

  clearSelection(): void {
    this.buildButtons.forEach((btn) => (btn.selected = false));
    this.selectedBuildingType = -1;
  }

  resetBuildMode(): void {
    this.clearSelection();
  }

  private updateAdvisorCooldowns(delta: number): void {
    for (const [at, remaining] of this.advisorCooldowns) {
      if (remaining <= 0) continue;
      const newVal = Math.max(0, remaining - delta);
      this.advisorCooldowns.set(at, newVal);
      const cdText = this.advisorCdTexts.get(at);
      if (cdText) {
        if (newVal > 0) {
          const secs = Math.ceil(newVal / 60);
          cdText.text = `КД:${secs}s`;
          cdText.parent.alpha = 0.5;
        } else {
          cdText.text = "✓ ГОТОВО";
          cdText.parent.alpha = 1;
        }
      }
    }
  }
}
