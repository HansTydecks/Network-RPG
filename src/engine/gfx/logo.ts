import type Phaser from 'phaser';
import { glyphBitmap } from './fontGlyphs';

/** Reliefschrift mit einer Funkantenne über dem I. */
export function addLogo(scene: Phaser.Scene) {
  const g = scene.add.graphics();
  let x = 22;
  for (const letter of 'NETZBLICK') {
    const { buf, width } = glyphBitmap(letter);
    const cyan = x >= 90;
    for (const [dy, color] of [[3, 0x070b25], [2, 0x183665], [1, cyan ? 0x168dac : 0xb28462], [0, cyan ? 0x55edff : 0xfff3cf]]) {
      for (let i = 0; i < width; i++) {
        for (let j = 1; j <= 7; j++) {
          if (!buf.get(i, j)) continue;
          const y = 33 + j * 3 + dy;
          g.fillStyle(color).fillRect(x + i * 3, y, 3.7, 3);
          if (!dy && !buf.get(i, j - 1)) g.fillStyle(0xffffff, 0.72).fillRect(x + i * 3, y, 3.7, 0.65);
        }
      }
    }
    if (letter === 'I') {
      const cx = x + width * 1.5;
      g.fillStyle(0xffcd75).fillCircle(cx, 31, 1.5);
      for (const r of [6, 11]) g.lineStyle(2, 0xffcd75).beginPath().arc(cx, 31, r, -2.35, -0.79).strokePath();
    }
    x += width * 3 + 3;
  }
}
