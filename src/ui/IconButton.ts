/**
 * Кнопка иконки для интерфейса (строительство, советники)
 */
import * as PIXI from "pixi.js";
import { BUILDING_CONFIGS } from "../config/Constants";

export class IconButton extends PIXI.Container {
  // Тип кнопки
  public buttonType: number;

  // Состояние
  private _enabled: boolean = true;
  private _selected: boolean = false;
  private _locked: boolean = false;

  // Спрайты
  private iconSprite!: PIXI.Sprite;
  private selectionSprite!: PIXI.Sprite;
  private overlaySprite!: PIXI.Sprite;
  private lockOverlay!: PIXI.Graphics;
  private costText!: PIXI.Text;

  // Текстуры
  private textures: Record<string, PIXI.Texture>;

  // Обработчики
  public onClick: (() => void) | null = null;

  constructor(buttonType: number, textures: Record<string, PIXI.Texture>) {
    super();

    this.buttonType = buttonType;
    this.textures = textures;

    // Создаём элементы
    this.createIcon();
    this.createSelection();
    this.createOverlay();
    this.createLockOverlay();
    this.createCostText();

    // Настройка интерактивности
    this.interactive = true;
    this.buttonMode = true;

    // Обработчики событий
    this.on("pointerdown", this.onPointerDown.bind(this));
    this.on("pointerover", this.onPointerOver.bind(this));
    this.on("pointerout", this.onPointerOut.bind(this));
  }

  /**
   * Создание иконки
   */
  private createIcon(): void {
    const texture = this.textures[`icon_${this.buttonType}`];
    if (texture) {
      this.iconSprite = new PIXI.Sprite(texture);
      this.iconSprite.anchor.set(0.5);
      this.addChild(this.iconSprite);
    }
  }

  /**
   * Создание спрайта выделения
   */
  private createSelection(): void {
    const texture = this.textures["icon_selection"];
    if (texture) {
      this.selectionSprite = new PIXI.Sprite(texture);
      this.selectionSprite.anchor.set(0.5);
      this.selectionSprite.visible = false;
      this.addChild(this.selectionSprite);
    }
  }

  /**
   * Создание оверлея (затемнение когда недоступно)
   */
  private createOverlay(): void {
    const texture = this.textures["icon_disabled"];
    if (texture) {
      this.overlaySprite = new PIXI.Sprite(texture);
      this.overlaySprite.anchor.set(0.5);
      this.overlaySprite.visible = false;
      this.addChild(this.overlaySprite);
    }
  }

  /**
   * Создание оверлея блокировки (замок)
   */
  private createLockOverlay(): void {
    const g = new PIXI.Graphics();
    g.beginFill(0x000000, 0.5);
    g.drawRoundedRect(-16, -16, 32, 32, 4);
    g.endFill();

    // Рисуем иконку замка (упрощённо)
    g.lineStyle(2, 0xffcc00);
    g.drawRect(-5, -5, 10, 8);
    g.moveTo(-5, -5);
    g.lineTo(-5, -8);
    g.arc(0, -8, 5, Math.PI, 0, false);
    g.lineTo(5, -5);
    g.lineStyle(2, 0xffcc00);
    g.drawRect(-4, -1, 8, 6);

    g.visible = false;
    this.lockOverlay = g;
    this.addChild(g);
  }

  /**
   * Создание текста стоимости
   */
  private createCostText(): void {
    const config = BUILDING_CONFIGS[this.buttonType];
    if (config) {
      this.costText = new PIXI.Text(`${config.cost}$`, {
        fontSize: 12,
        fill: 0xffffff,
        fontWeight: "bold",
      });
      this.costText.anchor.set(0.5);
      this.costText.y = 20;
      this.addChild(this.costText);
    }
  }

  /**
   * Обработка нажатия
   */
  private onPointerDown(): void {
    if (!this._locked && this._enabled && this.onClick) {
      this.onClick();
    }
  }

  /**
   * Обработка наведения
   */
  private onPointerOver(): void {
    if (!this._locked && this._enabled) {
      this.scale.set(1.1);
    }
  }

  /**
   * Обработка ухода курсора
   */
  private onPointerOut(): void {
    this.scale.set(1);
  }

  /**
   * Установить доступность кнопки
   */
  set enabled(value: boolean) {
    this._enabled = value;

    if (this.overlaySprite) {
      this.overlaySprite.visible = !value;
    }

    this.alpha = value ? 1 : 0.5;
  }

  /**
   * Получить доступность
   */
  get enabled(): boolean {
    return this._enabled;
  }

  /**
   * Установить выделение
   */
  set selected(value: boolean) {
    this._selected = value;

    if (this.selectionSprite) {
      this.selectionSprite.visible = value;
    }
  }

  /**
   * Получить выделение
   */
  get selected(): boolean {
    return this._selected;
  }

  /**
   * Установить блокировку здания (запрещено миссией)
   */
  set locked(value: boolean) {
    this._locked = value;
    this.lockOverlay.visible = value;
    this.interactive = !value;
    this.buttonMode = !value;
  }

  get locked(): boolean {
    return this._locked;
  }

  /**
   * Обновление состояния (например, при изменении денег)
   */
  updateState(canAfford: boolean): void {
    if (this._locked) return;
    this.enabled = canAfford;
  }
}
