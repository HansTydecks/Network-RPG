import Phaser from 'phaser';
import { TILES } from '../../content/art/tiles';
import { CHARACTERS } from '../../content/art/characters';
import { PAL, hexToInt } from '../gfx/palette';
import { FONT_KEY, TILESET_KEY } from '../gfx/textures';

/** Kontaktbogen aller Grafiken (Aufruf mit ?kontaktbogen) – zum Prüfen und Dokumentieren. */
export class ContactSheetScene extends Phaser.Scene {
  constructor() {
    super('ContactSheet');
  }

  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(1);
    this.cameras.main.setBackgroundColor(PAL.grau1);
    this.add.bitmapText(4, 2, FONT_KEY, 'Kontaktbogen NETZBLICK').setTint(hexToInt(PAL.gelb));
    const tex = this.textures.get(TILESET_KEY);
    TILES.forEach((_t, i) => {
      tex.add(`t${i}`, 0, i * 16, 0, 16, 16);
      const x = 4 + (i % 48) * 19;
      const y = 14 + Math.floor(i / 48) * 19;
      this.add.image(x, y, TILESET_KEY, `t${i}`).setOrigin(0);
    });
    const baseY = 14 + Math.ceil(TILES.length / 48) * 19 + 4;
    CHARACTERS.forEach((c, row) => {
      for (let f = 0; f < 9; f++) this.add.image(4 + f * 25 + Math.floor(row / 13) * 232, baseY + (row % 13) * 31, `char_${c.id}`, f).setOrigin(0);
    });
    for (let f = 0; f < 4; f++) this.add.image(340 + f * 18, 0, 'ping', f).setOrigin(0);
    this.add.image(430, 0, 'paket_netz').setOrigin(0);
    this.add.image(450, 0, 'icon_netzblick_v1').setOrigin(0);
    this.add.bitmapText(490, 2, FONT_KEY, 'ÄÖÜ äöüß 0123456789').setTint(0xffffff);
  }
}
