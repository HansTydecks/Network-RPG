import { foliage, house, trunk, OVERHANG, HOUSE_HEIGHT } from '../../src/content/art/village';
import { describe, expect, it } from 'vitest';
import { TILES } from '../../src/content/art/tiles';
import { CHARACTERS, characterFrames, pingFrames, blinkFrame, idleFrame } from '../../src/content/art/characters';
import { PixBuf } from '../../src/engine/gfx/pixbuf';

describe('Grafiken', () => {
  it('alle Kacheln zeichnen ohne Fehler, Boden-Kacheln sind deckend', () => {
    const ids = new Set<string>();
    for (const t of TILES) {
      expect(ids.has(t.id), `doppelte Kachel ${t.id}`).toBe(false);
      ids.add(t.id);
      const b = new PixBuf(16, 16);
      t.draw(b);
      const filled = b.data.filter(Boolean).length;
      expect(filled, t.id).toBeGreaterThan(0);
      if (t.layer === 'ground') expect(filled, `${t.id} muss deckend sein`).toBe(256);
    }
  });

  it('Figuren haben 9 Frames mit sichtbaren Pixeln', () => {
    for (const c of CHARACTERS) {
      const frames = characterFrames(c);
      expect(frames).toHaveLength(9);
      for (const f of frames) expect(f.data.filter(Boolean).length).toBeGreaterThan(40);
    }
    expect(pingFrames()).toHaveLength(4);
  });
});


it('Blinzeln behält die Größe und den Fußpunkt der Laufbilder bei', () => {
  for (const art of CHARACTERS) {
    const [still] = characterFrames(art);
    const blink = blinkFrame(art);
    expect([blink.w, blink.h]).toEqual([18, 23]);
    expect(blink.data.slice(17 * still.w)).toEqual(still.data.slice(17 * still.w));
    expect(idleFrame(still).data.slice(17 * still.w)).toEqual(still.data.slice(17 * still.w));
    expect(blink.data, art.id).not.toEqual(still.data);
  }
});

it('Baumkrone, Stamm und Dächer behalten ihre Anker über Kartenwechsel hinweg', () => {
  const crown = foliage(3);
  const base = trunk();
  expect([base.w, base.h]).toEqual([crown.w, crown.h]);
  expect(crown.data).toEqual(foliage(3).data);
  expect(base.get(23, 50)).toBeTruthy();
  expect(crown.get(23, 50)).toBeNull();
  const front = ['wand_l', 'fenster', 'tuer', 'fenster', 'wand_r'];
  for (const left of [false, true]) {
    const building = house(front, 1, left);
    expect([building.w, building.h]).toEqual([front.length * 16 + 2 * OVERHANG, HOUSE_HEIGHT]);
    expect(building.get(OVERHANG + 2 * 16 + 8, HOUSE_HEIGHT - 3)).toBe('#edd3a2');
  }
});
