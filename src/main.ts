import Phaser from 'phaser';
import { Input } from './engine/input/Input';
import { BootScene } from './engine/scenes/BootScene';
import { TitleScene } from './engine/scenes/TitleScene';
import { WorldScene } from './engine/scenes/WorldScene';
import { ContactSheetScene } from './engine/scenes/ContactSheetScene';
import { PrologScene } from './engine/scenes/PrologScene';
import { MinigameLabScene } from './engine/scenes/MinigameLabScene';
import { PAL } from './engine/gfx/palette';
import { audio } from './engine/audio/Audio';

const input = new Input();
// Ton startet erst nach der ersten Nutzeraktion (Vorgabe der Browser).
for (const ev of ['keydown', 'pointerdown', 'touchstart']) window.addEventListener(ev, () => audio.entsperren(), { capture: true });

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'spiel',
  width: 960,
  height: 540,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: PAL.nacht,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { keyboard: false },
  scene: [BootScene, TitleScene, PrologScene, WorldScene, ContactSheetScene, MinigameLabScene],
});

game.registry.set('input', input);
game.events.on(Phaser.Core.Events.PRE_STEP, () => input.update());
(window as unknown as { __game: Phaser.Game }).__game = game;
