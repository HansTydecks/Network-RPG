import { foliage, house, streetLamp, trunk } from '../../content/art/village';
import { bufToCanvas } from './textures';
import Phaser from 'phaser';
import { TILES } from '../../content/art/tiles';
import type { ParsedMap } from '../world/mapUtil';
import { rng, type PixBuf } from './pixbuf';

type Context = CanvasRenderingContext2D;

function halo(c: Context, x: number, y: number, r: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = gradient;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Statische Lichtkarten werden beim Kartenwechsel berechnet und danach nur noch gemischt. */
function layer(scene: Phaser.Scene, key: string, w: number, h: number, depth: number, paint: (c: Context) => void) {
  const texture = scene.textures.createCanvas(key, w, h)!;
  const c = texture.context;
  paint(c);
  texture.refresh();
  const image = scene.add.image(0, 0, key).setOrigin(0).setDepth(depth);
  image.once('destroy', () => scene.textures.remove(key));
  return image;
}

export function lens(scene: Phaser.Scene, prologue = false) {
  return layer(scene, 'lens', 320, 180, prologue ? 1 : 155, c => {
    c.translate(160, 90);
    c.scale(1.65, 1);
    const v = c.createRadialGradient(0, 0, 25, 0, 0, 138);
    v.addColorStop(0, '#060a2300');
    v.addColorStop(0.65, prologue ? '#040621a0' : '#0a0c3219');
    v.addColorStop(1, prologue ? '#02041afa' : '#04082566');
    c.fillStyle = v;
    c.fillRect(-100, -90, 200, 180);
    if (prologue) {
      halo(c, 0, -8, 58, '#2fffa32c');
      c.fillStyle = '#06132344';
      for (let y = -38; y < 16; y += 2) c.fillRect(-25, y, 53, 0.5);
    }
  }).setScrollFactor(0);
}

function facade(map: ParsedMap, i: number, j: number) {
  const tiles: string[] = [];
  while (TILES[map.deco[j][i]]?.id.startsWith('traufe_')) {
    tiles.push(TILES[map.deco[j + 1][i]]?.id ?? '');
    i++;
  }
  return tiles;
}

export interface Foreground {
  obj: Phaser.GameObjects.Image;
  pixels: PixBuf;
}

export function scenery(scene: Phaser.Scene, map: ParsedMap, outdoor: boolean) {
  const w = map.width * 16, h = map.height * 16;
  const random = rng(w + h);
  const items: Phaser.GameObjects.GameObject[] = [];
  const foreground: Foreground[] = [];
  const art = new Map<string, PixBuf>();
  function sprite(key: string, draw: () => PixBuf, x: number, y: number, depth: number) {
    let pixels = art.get(key);
    if (!pixels) {
      pixels = draw();
      art.set(key, pixels);
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, bufToCanvas(pixels));
    }
    const obj = scene.add.image(x, y, key).setOrigin(0.5, 1).setDepth(depth);
    items.push(obj);
    foreground.push({ obj, pixels });
    return obj;
  }
  function each(draw: (x: number, y: number, id: string, floor: string) => void) {
    map.ground.forEach((row, j) => row.forEach((tile, i) => {
      const floor = TILES[tile]?.id ?? '';
      draw(i * 16, j * 16, TILES[map.deco[j][i]]?.id ?? floor, floor);
    }));
  }
  if (!outdoor && w < 320) {
    const frame = scene.add.graphics().setDepth(-1);
    frame.fillStyle(0x0b1027).fillRect(-9, -9, w + 18, h + 24);
    frame.fillStyle(0x3e2940).fillRect(-6, -6, w + 12, h + 18);
    frame.fillStyle(0x875450).fillRect(-5, -5, w + 10, h + 10);
    frame.fillStyle(0xf1ad70).fillRect(-5, -5, w + 10, 1);
    frame.fillStyle(0x241d37).fillRect(-6, h + 6, w + 12, 2);
    for (let x = 0; x < w; x += 16) frame.fillStyle(0x603647).fillRect(x, h, 1, 5);
    items.push(frame);
  }
  items.push(layer(scene, 'shade', w, h, 4, c => {
    if (outdoor) {
      for (let i = 0; i < w * h / 1800; i++) {
        halo(c, random() * w, random() * h, 24 + random() * 48, i % 2 ? '#043e6320' : '#ffed8022');
      }
    } else {
      c.fillStyle = '#331d572a';
      c.fillRect(0, 0, w, h);
      halo(c, w * 0.48, h * 0.55, w * 0.44, '#ffb35226');
    }
    each((x, y, id, floor) => {
      if (floor === 'teppich') {
        c.save();
        c.translate(x + 8, y + 8);
        for (const [i, j] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          if (TILES[map.ground[y / 16 + j]?.[x / 16 + i]]?.id !== floor) {
            c.fillStyle = '#242250';
            c.fillRect(-8, -8, 16, 3);
            c.fillStyle = '#ffcb79';
            c.fillRect(-8, -7, 16, 0.5);
            for (let k = -7; k < 8; k += 3) c.fillRect(k, -6, 1, 0.5);
          }
          c.rotate(Math.PI / 2);
        }
        c.restore();
      }
      if (floor.startsWith('gras')) {
        for (let i = 0; i < 13; i++) {
          const u = x + Math.floor(random() * 16), v = y + Math.floor(random() * 16);
          c.fillStyle = random() > 0.5 ? '#e2ff837b' : '#18685162';
          c.fillRect(u, v, 2, 1);
          c.fillRect(u + 1, v - 1, 1, 1);
        }
      }
      if (id === 'traufe_l') {
        const len = facade(map, x / 16, y / 16).length * 16;
        c.fillStyle = '#21183549';
        c.beginPath();
        c.moveTo(x, y+28);
        c.lineTo(x+len, y-18);
        c.lineTo(x+len+16, y-9);
        c.lineTo(x+len+10, y+38);
        c.lineTo(x+10, y+38);
        c.fill();
      }
      if (id === 'baum_ol') {
        halo(c, x + 24, y + 32, 23, '#0f183fa8');
        c.fillStyle = '#14244066';
        c.beginPath();
        c.ellipse(x + 25, y + 33, 19, 9, 0.28, 0, Math.PI * 2);
        c.fill();
      } else if (/^(wand_|fenster|tuer|innenwand|innenfenster|hallenwand|museumswand)/.test(id)) {
        const shade = c.createLinearGradient(0, y + 16, 0, y + 29);
        shade.addColorStop(0, '#21153599');
        shade.addColorStop(1, '#21153500');
        c.fillStyle = shade;
        c.fillRect(x, y + 16, 16, 13);
      } else if (id !== floor && !/^(dach|traufe|baum|bett_o)/.test(id)) {
        halo(c, x + 11, y + 15, 11, '#140d34b0');
        c.fillStyle = '#21142d47';
        c.beginPath();
        c.ellipse(x + 11, y + 15, 8, 3, 0.1, 0, 2 * Math.PI);
        c.fill();
      }
    });
  }));
  each((x, y, id) => {
    const i = x / 16, j = y / 16;
    if (id === 'baum_ol' || id === 'busch') {
      const bush = id === 'busch';
      const seed = (i * 13 + j * 7 + Math.floor(j / 2)) % 5;
      const key = (bush ? 'busch-' : 'laub-') + seed;
      const tree = sprite(key, () => foliage(seed, bush), x + (bush ? 8 : 16), y + (bush ? 16 : 32),
        20 + (j + (bush ? 0 : 1)) / 2);
      if (!bush) {
        if (!scene.textures.exists('stamm')) scene.textures.addCanvas('stamm', bufToCanvas(trunk()));
        items.push(scene.add.image(x + 16, y + 32, 'stamm').setOrigin(0.5, 1).setDepth(tree.depth - 0.01));
        // Der Stamm bleibt verankert, die Krone verschiebt sich mit Blickwinkel und Wind.
        const sway = (time: number) => {
          const offset = (scene.cameras.main.scrollX + 160 - (x + 16)) / 160;
          tree.x = x + 16 + Math.round(-Phaser.Math.Clamp(offset, -1, 1) * 3 + Math.sin(time / 970 + i + j) * 0.7);
        };
        scene.events.on('update', sway);
        tree.once('destroy', () => scene.events.off('update', sway));
      }
    } else if (id === 'laterne') {
      sprite('doppellaterne', streetLamp, x+8, y+16, 20 + j/2);
    } else if (id === 'traufe_l') {
      const front = facade(map, i, j);
      const left = i + front.length / 2 > map.width / 2;
      const variant = (i + Math.floor(i / 3) + j) % 4;
      const key = 'haus-' + variant + '-' + left + '-' + front.join('.');
      sprite(key, () => house(front, variant, left), x + front.length * 8, y+32, 20 + (j+0.5)/2);
    }
  });
  const glow = layer(scene, 'glow', w, h, 57, c => {
    each((x, y, id) => {
      if (id === 'innenfenster') {
        halo(c, x + 8, y + 8, 27, '#fff6aeae');
        c.save();
        c.translate(x + 2, y + 7);
        c.transform(1, 0, 0.38, 1, 0, 0);
        const beam = c.createLinearGradient(0, 0, 0, 76);
        beam.addColorStop(0, '#ffed995c');
        beam.addColorStop(1, '#ffe69700');
        c.fillStyle = beam;
        for (const dx of [0, 7]) c.fillRect(dx, 0, 5, 76);
        for (const dx of [0, 7]) for (const dy of [29, 37]) {
          c.fillStyle = '#fff6ae57';
          c.fillRect(dx, dy, 5, 7);
        }
        c.restore();
      } else if (/^(computer|server|monitor|relais|router|terminal)/.test(id)) {
        halo(c, x + 8, y + 6, 19, '#36deff87');
      } else if (id === 'laterne') {
        for (const dx of [1, 14]) halo(c, x+dx, y-10, 15, '#ffc35d9a');
      } else if (/^(lampe|fackel|fenster)/.test(id)) {
        halo(c, x + 8, y + 5, 24, '#ffb83d80');
        halo(c, x + 8, y + 5, 8, '#ffe583a0');
      }
    });
  }).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
  scene.tweens.add({ targets: glow, alpha: 0.42, duration: 3600, yoyo: true, repeat: -1 });
  glow.once('destroy', () => scene.tweens.killTweensOf(glow));
  items.push(glow, lens(scene));
  return { items, foreground };
}

/** Wandernde Wolkenschatten und Sonnenstrahlen, unterhalb der Netzblick-Ebene. */
export function sunlight(scene: Phaser.Scene) {
  return scene.add.shader({
    name: 'Sonnenlicht',
    fragmentSource: `
      precision mediump float;
      varying vec2 outTexCoord;
      uniform float uTime;
      uniform vec2 uScroll;

      void main() {
        vec2 p = (outTexCoord - 0.5) * vec2(1.78, 1.0) + uScroll;
        float x = p.x + 0.47 * p.y;
        float waves = sin(x * 12.0 + uTime) + 0.45 * sin(x * 28.0 - uTime * 0.6);
        float cloud = smoothstep(0.1, 1.55, waves + 0.42 * sin(p.y * 7.0 + uTime));
        float rays = pow(max(0.0, 0.65 - waves * 0.24), 4.0) * outTexCoord.y;
        vec4 shade = vec4(0.04, 0.08, 0.28, 1.0) * cloud * 0.09;
        vec4 gold = vec4(1.0, 0.84, 0.45, 1.0) * rays * 0.08;
        gl_FragColor = shade + gold;
      }`,
    setupUniforms: (set: (key: string, value: number | number[]) => void) => {
      const cam = scene.cameras.main;
      set('uTime', scene.time.now * 0.00032);
      set('uScroll', [cam.scrollX / 180, -cam.scrollY / 180]);
    },
  }, 160, 90, 320, 180).setScrollFactor(0).setDepth(52);
}
