import Phaser from 'phaser';
import { buildAllTextures, buildAnimations } from '../gfx/textures';

/** Lädt das Titelbild und erzeugt die Spielgrafiken. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.image('panorama', 'kabelitz.png');
  }

  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(3);
    buildAllTextures(this);
    buildAnimations(this);
    const params = new URLSearchParams(location.search);
    if (params.has('kontaktbogen')) this.scene.start('ContactSheet');
    else if (params.has('minispiel')) this.scene.start('MinigameLab');
    else this.scene.start('Title');
  }
}
