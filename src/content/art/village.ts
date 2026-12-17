import { PixBuf, rng } from '../../engine/gfx/pixbuf';
import { dunkler, heller, mix } from '../../engine/gfx/farbe';

const ink = '#192033';

export function trunk() {
  const b = new PixBuf(46, 54);
  for (let y = 23; y <= 51; y++) {
    const x = 18 + Math.round(2 * Math.sin((y - 30) / 6));
    const flare = Math.max(0, y - 46);
    b.hline(x - flare, y, 10 + 2 * flare, '#432b32');
    b.hline(x - flare, y, 6 + flare, y < 38 ? '#674036' : '#90573a');
    b.hline(x - flare + 1, y, 2, y < 38 ? '#744a34' : '#c4824e');
    if (y % 7 > 1) b.set(x + 4, y, '#5e3833');
    if (flare) b.hline(x + 5 + flare, y, 2, '#7b4538');
    if (y < 39) b.hline(22 + 39 - y, y, 5, '#503235').set(22 + 39 - y, y, '#936143');
  }
  return b.outline(ink);
}

// Blattgruppen in drei Höhenlagen mit gemeinsamem Licht von links oben.
export function foliage(seed: number, bush = false) {
  const b = bush ? new PixBuf(18, 16) : new PixBuf(46, 54);
  const r = rng(seed + 117);
  const palette = seed % 2
    ? ['#103337','#13493a','#1a6244','#23824c','#4f9e45','#88bf4d','#c9df65']
    : ['#102f39','#15453e','#1c654a','#27844c','#44aa54','#77ce59','#c1ed76'];
  const lean = seed%3 - 1;
  const clusters = bush ? [[9, 9, 6, 1], [5, 9, 4, 2], [12, 8, 4, 2], [8, 6, 5, 3]]
    : [[23, 24, 13, 0], [9, 29, 7, 1], [34, 27, 8, 0], [22, 32, 7, 1],
       [9, 20, 7, 2], [35, 18, 8, 1], [24, 22, 9, 2], [15, 15, 8, 3],
       [26+lean*3, 11, 9, 3], [18+lean*2, 8, 6, 4]];
  for (const [cx, cy, radius, tone] of clusters) {
    const ox = cx + Math.floor(r() * 3) - 1;
    const oy = cy + Math.floor(r() * (bush ? 3 : 5)) - (bush ? 1 : 2);
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
      const d = (x*x + y*y) / (radius*radius);
      if (d > 0.83 + 0.32 * r()) continue;
      const light = 1.1 - d - (x * 0.9 + y * 1.55) / radius + (r() - 0.5) * 1.3;
      const index = Math.min(6, Math.max(0, tone + Math.round(light)));
      b.set(ox + x, oy + y, palette[index]);
      if (r() < 0.2) b.hline(ox + x - 1, oy + y - 1, 2, palette[Math.min(6, index + 1)]);
    }
  }
  return b.outline('#102e35');
}

// Die Fassade liegt auf der Türzeile. Alle Höhen sind Weltpixel über dem Sockel.
export const HOUSE_HEIGHT = 80;
export const OVERHANG = 18;

const roofs = [
  ['#ac4236', '#ff9760', '#702e37'],
  ['#35516c', '#75a9b5', '#252e4a'],
  ['#98404a', '#f0825b', '#582944'],
  ['#30726e', '#79b59a', '#203f50'],
];

function windowBox(b: PixBuf, x: number, seed: number) {
  b.rect(x - 7, 54, 15, 17, '#855044').rect(x - 6, 54, 13, 16, '#ffe4aa');
  b.rect(x - 5, 55, 11, 14, '#332537').rect(x - 4, 56, 9, 12, '#24425a');
  for (const i of [-4, 1]) {
    b.rect(x+i, 58, 4, 4, '#466c80').rect(x+i, 63, 4, 4, '#6699a3');
    b.hline(x+i, 58, 3, '#a0d4c6').set(x+i, 59, '#dbf1cd').set(x+i+1, 63, '#bee8db');
  }
  b.vline(x, 56, 12, '#f4cc98').hline(x-4, 62, 9, '#eab685');
  b.rect(x-7, 69, 15, 4, '#5c3435').hline(x-6, 70, 13, '#c76b41');
  for (let i = -6; i <= 6; i++) {
    const y = 67 + (i + seed) % 2;
    b.vline(x+i, y, 70-y, i % 2 ? '#237041' : '#559339');
    if (i % 3 === 0) b.hline(x+i-1, y, 2, seed % 2 ? '#fc6880' : '#fff3bb').set(x+i, y-1, '#ffb850');
  }
}

function door(b: PixBuf, x: number, accent: string) {
  b.rect(x-9, 53, 19, 26, '#663638').rect(x-7, 53, 15, 26, ink);
  b.rect(x-5, 55, 11, 22, '#90482e').vline(x-5, 55, 22, '#de8b4e');
  b.rect(x-4, 56, 9, 8, '#312735').rect(x-3, 57, 7, 6, '#497380');
  b.vline(x, 57, 6, '#eeb675').hline(x-3, 60, 7, '#ecb370');
  for (const i of [-4, 1]) b.rect(x+i, 65, 4, 10, '#542d33').rect(x+i+1, 66, 3, 8, '#b36237');
  b.rect(x+3, 66, 2, 2, '#ffda73');
  b.rect(x-9, 77, 19, 3, '#584347').hline(x-9, 77, 19, '#edd3a2').hline(x-10, 79, 21, '#ae9380');
  // Auskragendes Vordach mit gewelltem Rand
  b.rect(x-10, 51, 21, 5, '#241a3099');
  for (let i = -10; i <= 10; i++) {
    const cloth = Math.floor((i+10)/3) % 2 ? '#ffebbd' : accent;
    b.vline(x+i, 48, 5, cloth).set(x+i, 48, heller(cloth, 0.3));
    b.vline(x+i, 53, (i+10)%3 === 1 ? 2 : 1, dunkler(cloth, 0.3));
  }
}

/** Schrägprojektion mit sichtbarem Giebel, Walmdach und Gaube. */
export function house(front: string[], variant: number, left: boolean) {
  const width = front.length * 16;
  const art = new PixBuf(width + 2 * OVERHANG, HOUSE_HEIGHT);
  const x = OVERHANG, end = x + width;
  const [tile, sun, dark] = roofs[variant % roofs.length];
  const r = rng(variant + width);
  const wall = ['#ffdfaa', '#eddcb9', '#efc391', '#ffe4b6'][variant % 4];
  // Seitenwand und vorspringender Steinsockel
  for (let d = 0; d < 14; d++) {
    const h = Math.round(d * 1.55);
    art.vline(end-2+d, 44-h, 35, d % 6 === 0 ? '#49313a' : '#98624d');
    art.vline(end-2+d, 72-h, 7, '#473845').vline(end-2+d, 73-h, 4, '#695058');
    if (d > 3 && d < 10) {
      const col = end-2+d;
      art.vline(col, 55-h, 14, ink).vline(col, 56-h, 11, '#304654').set(col, 61-h, '#a78c76');
      art.set(col, 57-h, '#629599').set(col, 68-h, '#bf8864');
      if (d === 7) art.vline(col, 56-h, 12, '#7f6960');
    }
  }
  art.rect(x+1, 43, width-2, 36, wall);
  for (let i = x+1; i < end-1; i++) {
    art.vline(i, 45, 10, mix(wall, '#53293b', 0.32));
    art.vline(i, 45, 6, '#68403d');
    art.vline(i, 73, 6, '#63454a');
    for (let j = 0; j < 2; j++) art.vline(i, 73+j*3, 2, (i+j*3)%6 ? '#b7987b' : '#795955');
  }
  for (let i = x+2; i < end-3; i += 16) {
    for (let j = 0; j < 6; j++) art.hline(i+Math.floor(r()*12), 55+Math.floor(r()*17), 2, dunkler(wall, 0.13));
  }
  for (const i of [x+1, end-5]) {
    art.rect(i, 47, 4, 31, '#4e3034').vline(i+1, 51, 22, '#ab6241');
    for (let j = 0; j < 13; j++) art.hline(i+1+(i===x+1 ? j : -j), 70-j, 2, '#965338');
  }
  art.hline(x+1, 72, width-2, '#653537').hline(x+1, 78, width-2, ink);
  // Drei Dachflächen. Der First ist nach hinten versetzt.
  for (let y = 9; y <= 43; y++) {
    const u = (y-9)/34;
    const l = x-4+Math.round(23*(1-u)), right = end+3-Math.round(8*(1-u));
    const edge = end+15-Math.round(y < 22 ? (22-y)*20/13 : (y-22)*12/21);
    art.hline(l, y, edge-l+1, dark);
    for (let i = l; i < right; i++) {
      const seam = (i + Math.floor(y/4)*2 + Math.floor(u*4)) % 5;
      const color = y%4 === 3 ? dark : seam === 0 ? dunkler(tile, 0.24)
        : y%4 === 0 ? mix(tile, sun, 0.65) : seam === 1 ? mix(tile, sun, 0.28) : tile;
      art.set(i, y, color);
    }
    for (let i = right+1; i < edge; i++) if ((i+y)%4 === 0) art.set(i, y, mix(tile,dark,0.6));
    art.hline(l, y, 2, sun).hline(right-1, y, 2, tile).set(right-1, y, sun).set(edge,y,ink);
  }
  for (let j = 0; j < 13; j++) art.vline(end+3+j, 43-Math.round(j*1.65), 5, '#392634');
  art.rect(x+17, 7, width-20, 4, dark).hline(x+17, 7, width-20, sun).hline(x+17, 8, width-20, tile);
  art.rect(x-4, 43, width+8, 5, '#3f2834').hline(x-4, 43, width+8, sun).hline(x-4, 45, width+8, '#97503d');
  for (let i=x; i<end; i+=6) art.rect(i, 47, 3, 3, '#623738').hline(i, 47, 2, '#c57c45');
  const chimney = end-21;
  for (let i=0; i<10; i++) art.hline(chimney+i, 13+i, 11, '#28163170');
  art.rect(chimney, 2, 10, 17, '#57333c').rect(chimney, 3, 7, 15, '#bd6b47');
  for (let i=4; i<18; i+=3) art.hline(chimney,i,7,'#efaa6e').vline(chimney+i%5,i,2,'#954936');
  art.rect(chimney-1,1,12,3,ink).hline(chimney-1,1,12,'#ffc386');
  // Gaube mit zurückgesetztem Fenster
  const dormers = Math.max(1, Math.floor(width / 52));
  for (let n = 0; n < dormers; n++) {
    const cx = x + Math.round((n+1)*width/(dormers+1));
    for (let d = 0; d < 9; d++) art.vline(cx+9+d, 23+d, 17-d, dunkler(tile, 0.5));
    art.rect(cx-9,24,20,16,'#412634').rect(cx-8,24,16,14,wall);
    art.rect(cx-5,26,10,11,ink).rect(cx-4,27,8,8,'#37556b').hline(cx-4,28,8,'#8dd0d3');
    art.hline(cx-9,38,19,'#cf8155').hline(cx-10,39,21,ink);
    art.vline(cx,27,8,'#f3d09f').hline(cx-4,31,8,'#f3d09f').hline(cx-6,36,13,'#754232');
    for (let d=-12; d<=12; d++) {
      const y = 14+Math.abs(d);
      art.vline(cx+d,y,5,ink).vline(cx+d,y,3,d<=0 ? sun : tile).set(cx+d,y+3,'#ffd283');
      if (Math.abs(d)<9) art.vline(cx+d,y+5,Math.max(0,26-y-5),wall);
    }
  }
  const b = left ? art.flipX() : art;
  front.forEach((id, i) => {
    const cx = x + i*16 + 8;
    if (id === 'fenster') windowBox(b,cx,i+variant);
    if (id === 'tuer') door(b,cx,variant%2 ? '#c54840' : '#23847d');
    if (id === 'wand_m') {
      b.rect(cx-1, 50, 3, 23, '#734039').vline(cx-1, 51, 21, '#b6794d');
      for (let k=0; k<7; k++) b.hline(cx-k-1, 61-k, 2, '#875038').hline(cx+k, 61-k, 2, '#875038');
    }
  });
  return b.outline(ink);
}

/** Paarige Leuchten aus dunklem Gusseisen. */
export function streetLamp() {
  const b = new PixBuf(24, 35);
  const metal = '#21434a', edge = '#588980', gold = '#daa663';
  b.rect(10, 4, 4, 29, metal).vline(10, 5, 25, edge).vline(13, 4, 29, '#122332');
  b.rect(9, 25, 6, 8, metal).vline(10, 25, 7, edge).hline(9, 25, 6, gold);
  b.rect(8, 31, 8, 3, '#192d3b').hline(8, 31, 8, edge);
  b.hline(5, 15, 14, metal).hline(6, 16, 12, edge).rect(10, 2, 4, 3, gold);
  for (const x of [5, 18]) {
    const sign = x < 10 ? 1 : -1;
    for (let d=0; d<5; d++) b.vline(x+sign*d, 15+d, 2, metal);
    b.rect(x-1, 3, 3, 12, metal).rect(x-3, 6, 7, 7, '#c67b3f');
    b.rect(x-2, 7, 5, 5, '#ffdc7f').rect(x-2, 7, 2, 4, '#fffada');
    b.hline(x-4, 6, 9, metal).hline(x-3, 5, 7, edge).hline(x-3, 13, 7, metal);
  }
  return b.outline('#101c2a');
}
