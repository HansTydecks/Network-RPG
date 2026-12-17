import Phaser from 'phaser';
import { FONT_KEY } from '../gfx/textures';
import { wrapText } from '../gfx/fontGlyphs';
import { PAL, hexToInt } from '../gfx/palette';
import type { Input } from '../input/Input';

export const UI_DEPTH = 1000;
export const SCREEN_W = 320;
export const SCREEN_H = 180;

/** Fenster im Stil alter Konsolen-RPGs: dunkler Grund, heller Doppelrahmen. */
export function drawPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, fill: string = PAL.ink, alpha = 0.96) {
  g.fillStyle(0x040920, 0.48).fillRoundedRect(x, y + 1.5, w, h, 2);
  g.fillStyle(0x080f28).fillRoundedRect(x, y, w, h, 2);
  g.fillStyle(0x6094b9).fillRoundedRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, 1.6);
  g.fillStyle(fill === PAL.ink ? 0x101e3b : hexToInt(fill), alpha)
    .fillRoundedRect(x + 1.3, y + 1.3, w - 2.6, h - 2.6, 1);
  g.fillStyle(0xc3ebff, 0.12).fillRect(x + 2, y + 1.4, w - 4, 1);
  for (const dx of [x + 2, x + w - 6]) g.fillStyle(0xffda86).fillRect(dx, y + 0.6, 4, 0.8);
}

/** Text im UI. Mit `maxWidth` wird an Wortgrenzen umgebrochen, damit nichts über den Rand läuft. */
export function uiText(scene: Phaser.Scene, x: number, y: number, text: string, color: string = PAL.weiss, maxWidth?: number) {
  const t = maxWidth ? wrapText(text, maxWidth).join('\n') : text;
  return scene.add.bitmapText(x, y, FONT_KEY, t).setTint(hexToInt(color)).setScrollFactor(0);
}

/** Setzt Text neu und bricht ihn dabei um. */
export function setWrapped(t: Phaser.GameObjects.BitmapText, text: string, maxWidth: number) {
  return t.setText(wrapText(text, maxWidth).join('\n'));
}

/** Ein modales UI-Element bekommt Eingaben, solange es oben auf dem Stapel liegt. */
export interface Modal {
  update(input: Input, dt: number): void;
  destroy(): void;
  done: boolean;
}

export class UiStack {
  private stack: Modal[] = [];
  get active(): boolean {
    return this.stack.length > 0;
  }
  push<T extends Modal>(m: T): T {
    this.stack.push(m);
    return m;
  }
  update(input: Input, dt: number) {
    const top = this.stack[this.stack.length - 1];
    if (!top) return;
    top.update(input, dt);
    if (top.done) {
      top.destroy();
      this.stack.pop();
    }
  }
  clear() {
    for (const m of this.stack) m.destroy();
    this.stack = [];
  }
}

/** Container, der fest am Bildschirm klebt (nicht mit der Kamera scrollt). */
export function screenContainer(scene: Phaser.Scene, depth = UI_DEPTH) {
  return scene.add.container(0, 0).setScrollFactor(0).setDepth(depth);
}
