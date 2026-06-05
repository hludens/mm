/**
 * Прогресс-бар для отображения строительства/перезарядки
 */
import * as PIXI from "pixi.js";

export class ProgressBar extends PIXI.Container {
  private background: PIXI.Graphics;
  private fill: PIXI.Graphics;
  private border: PIXI.Graphics;

  private _progress: number = 0;
  private m_width: number;
  private m_height: number;

  constructor(width: number = 50, height: number = 6) {
    super();

    this.m_width = width;
    this.m_height = height;

    // Фон
    this.background = new PIXI.Graphics();
    this.background.beginFill(0x333333, 0.8);
    this.background.drawRect(-width / 2, -height / 2, width, height);
    this.background.endFill();
    this.addChild(this.background);

    // Заполнение
    this.fill = new PIXI.Graphics();
    this.addChild(this.fill);

    // Рамка
    this.border = new PIXI.Graphics();
    this.border.lineStyle(1, 0x000000, 1);
    this.border.drawRect(-width / 2, -height / 2, width, height);
    this.addChild(this.border);
  }

  /**
   * Установить прогресс (0-100)
   */
  setProgress(value: number): void {
    this._progress = Math.max(0, Math.min(100, value));
    this.redraw();
  }

  /**
   * Получить текущий прогресс
   */
  getProgress(): number {
    return this._progress;
  }

  /**
   * Перерисовка заполнения
   */
  private redraw(): void {
    this.fill.clear();

    if (this._progress <= 0) return;

    const fillWidth = (this.m_width * this._progress) / 100;
    let color: number;

    // Цвет зависит от прогресса
    if (this._progress < 30) {
      color = 0xff3333; // Красный
    } else if (this._progress < 70) {
      color = 0xffff00; // Жёлтый
    } else {
      color = 0x33ff33; // Зелёный
    }

    this.fill.beginFill(color, 0.9);
    this.fill.drawRect(
      -this.m_width / 2 + 1,
      -this.m_height / 2 + 1,
      fillWidth - 2,
      this.m_height - 2,
    );
    this.fill.endFill();
  }
}
