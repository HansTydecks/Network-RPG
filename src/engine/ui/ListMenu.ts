import Phaser from 'phaser';
import { audio } from '../audio/Audio';
import { measureText } from '../gfx/fontGlyphs';
import { PAL } from '../gfx/palette';
import type { Input } from '../input/Input';
import { drawPanel, screenContainer, uiText, type Modal } from './widgets';

export interface ListMenuOptions {
  opening?: boolean;
  x?: number;
  y?: number;
  /** 'right-bottom' legt das Menü rechts über das Dialogfenster. */
  anchor?: 'right-bottom' | 'center' | 'right-top' | 'free';
  cancellable?: boolean;
  title?: string;
}

/** Auswahlliste mit Cursor. Liefert den Index oder -1 (abgebrochen). */
export class ListMenu implements Modal {
  done = false;
  private root: Phaser.GameObjects.Container;
  private cursor: Phaser.GameObjects.BitmapText;
  private index = 0;
  private itemsY: number[] = [];
  private highlight: Phaser.GameObjects.Graphics;
  private texts: Phaser.GameObjects.BitmapText[] = [];

  constructor(scene: Phaser.Scene, private labels: string[], private resolve: (i: number) => void, private opts: ListMenuOptions = {}) {
    this.root = screenContainer(scene, 1200);
    const titleW = opts.title ? measureText(opts.title) : 0;
    const step = opts.opening ? 21 : 12;
    const w = Math.max(titleW, ...labels.map((l) => measureText(l))) + 28;
    const h = labels.length * 12 + 14 + (opts.title ? 12 : 0);
    let x = opts.x ?? 0;
    let y = opts.y ?? 0;
    if (opts.anchor === 'right-bottom' || !opts.anchor) {
      x = 320 - w - 4;
      y = 124 - h;
    } else if (opts.anchor === 'center') {
      x = Math.floor((320 - w) / 2);
      y = Math.floor((180 - h) / 2);
    } else if (opts.anchor === 'right-top') {
      x = 320 - w - 4;
      y = 4;
    }
    const g = scene.add.graphics();
    if (opts.opening) {
      labels.forEach((_, i) => drawPanel(g, x, y + i * step, w, 18, '#0f1c39', 0.9));
    } else drawPanel(g, x, y, w, h);
    this.root.add(g);
    this.highlight = scene.add.graphics();
    this.root.add(this.highlight);
    if (opts.opening) {
      this.highlight.fillStyle(0xd08141).fillRoundedRect(x, -4, w, 19, 2);
      this.highlight.fillStyle(0xffda86).fillRoundedRect(x, -4, w, 17, 2);
      this.highlight.fillStyle(0xfff3c9).fillRect(x + 2, -4, w - 4, 1);
    } else {
      this.highlight.fillStyle(0x28517a).fillRect(x + 4, -1, w - 8, 11);
      this.highlight.fillStyle(0x60edff).fillRect(x + 4, -1, 1, 11);
    }
    let ty = y + (opts.opening ? 4 : 8);
    if (opts.title) {
      this.root.add(uiText(scene, x + 10, ty, opts.title, PAL.gelb));
      ty += 12;
    }
    labels.forEach((l, i) => {
      this.itemsY.push(ty + i * step);
      const t = uiText(scene, x + 16, ty + i * step, l);
      this.texts.push(t);
      t.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-16, opts.opening ? -4 : -2, w, opts.opening ? 18 : 12),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
      t.on('pointerover', (pointer: Phaser.Input.Pointer) => {
        if (pointer.isDown || this.index === i) return;
        this.index = i;
        this.paint();
      });
      t.on('pointerdown', () => {
        this.index = i;
        this.move(0);
        this.finish(i);
      });
      this.root.add(t);
    });
    this.cursor = uiText(scene, x + 8, this.itemsY[0], '▸', PAL.gelb);
    this.root.add(this.cursor);
    this.paint();
  }

  private paint() {
    this.highlight.setY(this.itemsY[this.index]);
    this.cursor.setY(this.itemsY[this.index]);
    if (this.opts.opening) {
      this.cursor.setTint(0x17203e);
      this.texts.forEach((t, i) => t.setTint(i === this.index ? 0x17203e : 0xe9f7ff));
    }
  }

  private move(d: number) {
    this.index = (this.index + d + this.labels.length) % this.labels.length;
    audio.sfx('cursor');
    this.paint();
  }

  private finish(i: number) {
    if (this.done) return;
    this.done = true;
    audio.sfx(i < 0 ? 'zurueck' : 'ok');
    this.resolve(i);
  }

  update(input: Input) {
    if (input.consume('up')) this.move(-1);
    if (input.consume('down')) this.move(1);
    if (input.consume('a')) this.finish(this.index);
    else if (this.opts.cancellable && (input.consume('b') || input.consume('menu'))) this.finish(-1);
  }

  destroy() {
    this.root.destroy(true);
  }
}
