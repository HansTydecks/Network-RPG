import Phaser from 'phaser';
import { audio } from '../audio/Audio';
import { addLogo } from '../gfx/logo';
import { PAL, hexToInt } from '../gfx/palette';
import { FONT_KEY } from '../gfx/textures';
import { measureText } from '../gfx/fontGlyphs';
import type { Input } from '../input/Input';
import { newGameState, type GameState } from '../state/GameState';
import { decodeSaveCode } from '../state/SaveCode';
import { loadAutosave } from '../state/storage';
import { CodeInput } from '../ui/CodeInput';
import { DialogBox } from '../ui/DialogBox';
import { ListMenu } from '../ui/ListMenu';
import { UiStack, type Modal } from '../ui/widgets';
import { addTouchControls, isTouchDevice } from '../ui/TouchControls';
import { konamiErkannt, pingMitSonnenbrille, setzePingSonnenbrille } from '../state/geheimnisse';

/** Titelbild: nächtlicher Himmel, leuchtende Kabel, Ping fliegt vorbei. */
export class TitleScene extends Phaser.Scene {
  private inp!: Input;
  private ui = new UiStack();
  private gfx!: Phaser.GameObjects.Graphics;
  private t = 0;
  private stars: { x: number; y: number; p: number }[] = [];
  private ping!: Phaser.GameObjects.Sprite;

  constructor() {
    super('Title');
  }

  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(3);
    audio.musik('titel');
    this.inp = this.registry.get('input');
    this.ui = new UiStack();
    this.cameras.main.setBackgroundColor(PAL.nacht);
    this.add.image(0, 0, 'panorama').setOrigin(0).setDisplaySize(320, 180);
    this.stars = Array.from({ length: 60 }, () => ({
      x: Math.random() * 320, y: Math.random() * 180, p: Math.random() * 6,
    }));
    this.gfx = this.add.graphics();
    addLogo(this);
    this.add.bitmapText(34, 65, FONT_KEY, 'Alex und die Funkstille').setTint(0xffda92);
    this.add.rectangle(20, 159, 138, 11, 0x080f28, 0.8).setOrigin(0);
    this.add.bitmapText(22, 161, FONT_KEY, 'Ein Informatik-Abenteuer · Kapitel 1 bis 5')
      .setScale(2 / 3).setTint(0xc3d4ea);
    this.ping = this.add.sprite(-20, 90, pingMitSonnenbrille() ? 'ping_cool' : 'ping', 2).play(pingMitSonnenbrille() ? 'ping_cool_flap' : 'ping_flap');
    if (isTouchDevice()) addTouchControls(this, this.inp).setDpadVisible(false);
    this.konamiLauschen();
    this.cameras.main.fadeIn(400);
    this.showMenu();
  }

  /** Geheimnis: ↑↑↓↓←→←→ B A setzt Ping eine Sonnenbrille auf (oder ab). */
  private konamiLauschen() {
    const verlauf: string[] = [];
    const taste = (e: KeyboardEvent) => {
      verlauf.push(e.code);
      if (verlauf.length > 20) verlauf.shift();
      if (!konamiErkannt(verlauf)) return;
      verlauf.length = 0;
      const cool = !pingMitSonnenbrille();
      setzePingSonnenbrille(cool);
      this.ping.play(cool ? 'ping_cool_flap' : 'ping_flap');
      audio.sfx('geschafft');
      const text = cool ? 'Ping trägt jetzt eine Sonnenbrille. Sehr cool.' : 'Ping hat die Sonnenbrille wieder abgesetzt.';
      const hinweis = this.add.bitmapText(Math.round(160 - measureText(text) / 2), 150, FONT_KEY, text).setTint(hexToInt(PAL.gelb));
      this.time.delayedCall(3000, () => hinweis.destroy());
    };
    window.addEventListener('keydown', taste);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', taste));
  }

  private modal<T>(make: (r: (v: T) => void) => Modal): Promise<T> {
    return new Promise((resolve) => this.ui.push(make(resolve)));
  }

  private async showMenu() {
    const saved = loadAutosave();
    const options: [string, () => Promise<void> | void][] = [];
    if (saved) options.push(['Weiterspielen', () => this.start(saved)]);
    options.push(['Neues Spiel', () => this.start(newGameState())]);
    options.push(['Speichercode eingeben', () => this.enterCode()]);
    const i = await this.modal<number>((r) => new ListMenu(this, options.map((o) => o[0]), r, { anchor: 'free', x: 22, y: 88, opening: true }));
    await options[i][1]();
  }

  private async enterCode() {
    const code = await this.modal<string | null>((r) => new CodeInput(this, 'Dein Speichercode:', 64, r, this.inp));
    if (code) {
      const state = decodeSaveCode(code);
      if (state) return this.start(state);
      await this.modal<void>((r) => new DialogBox(this, 'Ping', 'Gurr? Dieser Code funktioniert nicht. Prüf noch einmal jeden Buchstaben!', r));
    }
    this.showMenu();
  }

  private start(state: GameState) {
    this.registry.set('state', state);
    const next = state.flags.has('prolog_gesehen') ? 'World' : 'Prolog';
    if (next === 'Prolog') state.flags.add('prolog_gesehen');
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(next));
  }

  update(_time: number, dt: number) {
    this.t += dt;
    this.ui.update(this.inp, dt);
    const g = this.gfx.clear();
    for (const s of this.stars) {
      const a = Math.max(0, Math.sin(this.t / 850 + s.p));
      const y = s.y > 95 ? s.y + Math.sin(this.t / 1700 + s.x) * 4 : s.y;
      const size = s.y > 95 ? 0.85 : 0.45;
      g.fillStyle(s.y > 95 ? 0xffd484 : 0xffffff, a).fillRect(s.x, y, size, size);
    }
    const pulse = 0.5 + 0.5 * Math.sin(this.t / 300);
    g.fillStyle(0xff415d, pulse * 0.28).fillCircle(221, 48, 3);
    g.fillStyle(0xffffce, pulse).fillCircle(221, 48, 0.9);
    this.ping.setPosition(340 - (this.t / 35) % 700, 24 + Math.sin(this.t / 400) * 3);
  }
}
