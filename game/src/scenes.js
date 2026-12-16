// The five Twinlight scenes as plain data. Each scene lists every prop the
// painter draws (identical on both panels) and the differences: a difference
// names one prop and the `alt` overrides the twin panel paints instead — a
// new colour, a missing prop (hide), a moved prop (x/y), a resized prop (s),
// a changed count (n), a flipped prop, or a prop that only exists on the
// twin (onlyRight). Coordinates are panel pixels, 600 x 450.

const P = (id, kind, x, y, s, c, extra = {}) => ({ id, kind, x, y, s, c, ...extra });
// spot optionally moves the click target away from the prop centre, for
// differences that live on one part of a big prop (chimney smoke, coconuts).
const D = (id, prop, label, alt, r = 36, spot = {}) => ({ id, prop, label, alt, r, ...spot });

// Deterministic scatter so both panels (and every visit) agree: grass tufts,
// pebbles, stars, wavelets and flower dots that make the scenes worth
// studying and hide the real differences among honest detail.
function scatter(seed, kind, count, x0, x1, y0, y1, colors, s0 = 0.7, s1 = 1.2) {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(P(`${kind}${seed}-${i}`, kind,
      Math.round(x0 + rnd() * (x1 - x0)), Math.round(y0 + rnd() * (y1 - y0)),
      s0 + rnd() * (s1 - s0), colors[i % colors.length]));
  }
  return out;
}

const harbor = {
  id: 'harbor', name: 'Harbor Market', backdrop: 'harbor',
  sky: ['#8fd8ef', '#dff6fb'], ground: '#e8c98f',
  props: [
    P('sun', 'sun', 78, 66, 1.15, '#ffd23f'),
    P('cloudA', 'cloud', 210, 58, 1.1, '#ffffff'),
    P('cloudB', 'cloud', 468, 44, 0.9, '#ffffff'),
    P('birdA', 'bird', 320, 84, 1, '#33526e'),
    P('birdB', 'bird', 366, 62, 0.8, '#33526e'),
    P('birdC', 'bird', 150, 118, 0.75, '#33526e'),
    P('lighthouse', 'lighthouse', 538, 196, 1.25, '#e4572e'),
    P('boatA', 'boat', 128, 238, 1.15, '#177e89', { c2: '#fdf6e9' }),
    P('boatB', 'boat', 330, 252, 0.85, '#e4572e', { c2: '#ffe3a3' }),
    P('boatC', 'boat', 452, 226, 0.62, '#7c4dbd', { c2: '#ffffff' }),
    P('buoy', 'buoy', 248, 276, 1, '#e4572e'),
    ...scatter(11, 'wave', 26, 16, 584, 196, 292, ['#bfeef7', '#8fd8ef'], 0.7, 1.3),
    P('stallA', 'stall', 104, 356, 1.15, '#e4572e', { c2: '#fdf6e9' }),
    P('stallB', 'stall', 300, 366, 1.25, '#177e89', { c2: '#fdf6e9' }),
    P('stallC', 'stall', 492, 356, 1.1, '#f2b134', { c2: '#fdf6e9' }),
    P('sign', 'sign', 202, 280, 0.92, '#8a5a2b', { glyph: 'fish' }),
    P('crateA', 'crate', 196, 404, 1, '#c98d4b'),
    P('crateB', 'crate', 232, 412, 0.85, '#b57a38'),
    P('barrelA', 'barrel', 404, 408, 1, '#9c6642'),
    P('barrelB', 'barrel', 440, 414, 0.9, '#8a5a2b'),
    P('barrelC', 'barrel', 70, 416, 0.95, '#9c6642', { onlyRight: true }),
    P('cat', 'cat', 392, 330, 1, '#3b3b4f'),
    P('umbrella', 'umbrella', 548, 330, 1, '#7c4dbd'),
    P('cart', 'cart', 168, 330, 0.95, '#c98d4b'),
    P('lanternA', 'lantern', 58, 300, 0.9, '#ffd23f'),
    P('lanternB', 'lantern', 150, 296, 0.9, '#ff8fab'),
    P('lanternC', 'lantern', 398, 292, 0.9, '#ffd23f'),
    P('lanternD', 'lantern', 548, 296, 0.9, '#7fd8c9'),
    P('bunting', 'bunting', 300, 262, 2.0, '#e4572e'),
    ...scatter(12, 'pebble', 20, 14, 586, 392, 442, ['#d9b878', '#c9a45c'], 0.6, 1.1),
  ],
  differences: [
    D('h1', 'stallA', 'The left stall awning changed colour', { c: '#177e89' }, 46, { x: 104, y: 292 }),
    D('h2', 'cat', 'The harbour cat wandered off', { hide: true }),
    D('h3', 'boatB', 'The middle boat got a new sail', { c2: '#7fd8c9' }, 42, { x: 346, y: 226 }),
    D('h4', 'lanternB', 'One market lantern changed colour', { c: '#7fd8c9' }),
    D('h5', 'barrelC', 'An extra barrel appeared by the quay', {}),
    D('h6', 'sign', 'The market sign shows a different catch', { glyph: 'star' }),
    D('h7', 'cloudA', 'A cloud drifted across the harbour', { x: 262, y: 84 }, 44),
  ],
};

const cabin = {
  id: 'cabin', name: 'Mountain Cabin', backdrop: 'cabin',
  sky: ['#2e4370', '#7d9cc4'], ground: '#eef4fb',
  props: [
    P('moon', 'moon', 520, 64, 1.1, '#ffe9a8'),
    ...scatter(21, 'star', 34, 14, 586, 14, 150, ['#ffffff', '#ffe9a8'], 0.5, 1),
    P('mountA', 'mountain', 110, 238, 1.5, '#5b7fa6'),
    P('mountB', 'mountain', 330, 222, 1.85, '#4a6d94'),
    P('mountC', 'mountain', 520, 244, 1.3, '#6789ad'),
    P('cabinHouse', 'house', 300, 322, 1.5, '#8a5a2b', { c2: '#5d3a1a', lit: true, smoke: true }),
    P('pineA', 'pine', 74, 330, 1.35, '#1f6f4a'),
    P('pineB', 'pine', 140, 356, 1.05, '#2a8a5c'),
    P('pineC', 'pine', 468, 340, 1.3, '#1f6f4a'),
    P('pineD', 'pine', 536, 366, 1, '#2a8a5c'),
    P('pineE', 'pine', 196, 316, 0.8, '#2a8a5c'),
    P('sled', 'sled', 150, 424, 1, '#c0392b'),
    P('woodpile', 'woodpile', 404, 330, 1, '#9c6642', { n: 6 }),
    P('fenceA', 'fence', 96, 402, 1.2, '#a9713d'),
    P('fenceB', 'fence', 522, 418, 1.2, '#a9713d'),
    P('snowman', 'snowman', 436, 376, 1.0, '#ffffff', { c2: '#e4572e' }),
    P('lanternPost', 'lamp', 216, 372, 1.05, '#ffd23f'),
    P('owl', 'bird', 468, 292, 0.95, '#6b4a2f'),
    P('rockA', 'rock', 250, 424, 1, '#93a7bd'),
    P('rockB', 'rock', 560, 428, 0.8, '#7d93ad'),
    ...scatter(22, 'sparkle', 26, 14, 586, 330, 444, ['#ffffff', '#cfe4f7'], 0.5, 1),
  ],
  differences: [
    D('c1', 'cabinHouse', 'The chimney smoke vanished', { smoke: false }, 44, { x: 372, y: 168 }),
    D('c2', 'snowman', 'The snowman swapped its scarf', { c2: '#177e89' }),
    D('c3', 'pineB', 'A pine tree was felled', { hide: true }, 42),
    D('c4', 'sled', 'The sled slid downhill', { x: 196, y: 430 }),
    D('c5', 'woodpile', 'Someone took logs from the pile', { n: 3 }),
    D('c6', 'lanternPost', 'The path lamp went out', { c: '#5a6a86' }),
    D('c7', 'moon', 'The moon turned in the sky', { flip: true }, 42),
    D('c8', 'owl', 'The owl flew away', { hide: true }),
  ],
};

const garden = {
  id: 'garden', name: 'Garden Festival', backdrop: 'garden',
  sky: ['#a8e6cf', '#f4fff4'], ground: '#7ec850',
  props: [
    P('sun', 'sun', 540, 58, 1, '#ffd23f'),
    P('cloudA', 'cloud', 120, 52, 1, '#ffffff'),
    P('cloudB', 'cloud', 340, 40, 0.8, '#ffffff'),
    P('treeA', 'roundTree', 84, 236, 1.4, '#2a8a5c'),
    P('treeB', 'roundTree', 516, 226, 1.5, '#1f6f4a'),
    P('treeC', 'roundTree', 300, 196, 1.05, '#37a866'),
    P('buntingA', 'bunting', 192, 148, 1.75, '#e4572e'),
    P('buntingB', 'bunting', 408, 148, 1.75, '#177e89'),
    P('fountain', 'fountain', 300, 360, 1.25, '#b8d4e8'),
    P('stallA', 'stall', 110, 372, 1.05, '#ff8fab', { c2: '#ffffff' }),
    P('stallB', 'stall', 492, 372, 1.05, '#7c4dbd', { c2: '#ffffff' }),
    P('balloonA', 'balloon', 196, 238, 1, '#e4572e'),
    P('balloonB', 'balloon', 404, 228, 1, '#f2b134'),
    P('balloonC', 'balloon', 452, 268, 0.85, '#177e89'),
    P('kite', 'kite', 238, 108, 1, '#ff8fab'),
    P('bench', 'bench', 196, 416, 1.1, '#8a5a2b'),
    P('umbrella', 'umbrella', 404, 408, 1.05, '#e4572e'),
    P('cat', 'cat', 348, 424, 0.95, '#e8913a'),
    P('mushroomA', 'mushroom', 150, 330, 0.9, '#e4572e'),
    P('mushroomB', 'mushroom', 470, 322, 0.8, '#e4572e', { onlyRight: true }),
    P('lanternA', 'lantern', 262, 300, 0.9, '#ffd23f'),
    P('lanternB', 'lantern', 338, 300, 0.9, '#ff8fab'),
    ...scatter(31, 'flower', 40, 14, 586, 356, 444,
      ['#ff8fab', '#ffd23f', '#ffffff', '#c39bd3'], 0.6, 1.1),
    ...scatter(32, 'tuft', 26, 14, 586, 330, 444, ['#5db544', '#4da33a'], 0.7, 1.2),
  ],
  differences: [
    D('g1', 'balloonA', 'A festival balloon changed colour', { c: '#7c4dbd' }),
    D('g2', 'kite', 'The kite escaped', { hide: true }),
    D('g3', 'mushroomB', 'A new mushroom popped up', {}),
    D('g4', 'umbrella', 'The parasol grew', { s: 1.45 }, 44),
    D('g5', 'cat', 'The garden cat turned around', { flip: true }),
    D('g6', 'lanternB', 'A garden lantern changed colour', { c: '#7fd8c9' }),
    D('g7', 'buntingA', 'The bunting was re-strung in new colours', { c: '#f2b134' }, 48),
    D('g8', 'fountain', 'The fountain ran dry', { dry: true }, 46),
  ],
};

const bakery = {
  id: 'bakery', name: 'Bakery Street at Dusk', backdrop: 'bakery',
  sky: ['#3b2d5c', '#c96f4a'], ground: '#6b5570',
  props: [
    P('moon', 'moon', 86, 74, 0.95, '#ffe9a8'),
    ...scatter(41, 'star', 26, 120, 586, 12, 110, ['#ffffff', '#ffe9a8'], 0.5, 0.95),
    P('shopA', 'shop', 108, 300, 1.35, '#a85751', { c2: '#e4572e', lit: true }),
    P('bakeryShop', 'shop', 300, 292, 1.55, '#c98d4b', { c2: '#177e89', lit: true, cake: 3 }),
    P('shopC', 'shop', 492, 300, 1.35, '#5d6fa8', { c2: '#f2b134', lit: true }),
    P('sign', 'sign', 300, 192, 1.05, '#5d3a1a', { glyph: 'cake' }),
    P('lampA', 'lamp', 196, 352, 1.15, '#ffd23f'),
    P('lampB', 'lamp', 404, 352, 1.15, '#ffd23f'),
    P('bike', 'bike', 150, 412, 1.05, '#e4572e'),
    P('cart', 'cart', 452, 408, 1, '#9c6642'),
    P('crateA', 'crate', 250, 420, 0.95, '#c98d4b'),
    P('crateB', 'crate', 356, 424, 0.9, '#b57a38', { onlyRight: true }),
    P('barrelA', 'barrel', 60, 420, 0.95, '#9c6642'),
    P('cat', 'cat', 516, 424, 0.9, '#2e2e3e'),
    P('flagA', 'flag', 108, 168, 1, '#f2b134'),
    P('flagB', 'flag', 492, 168, 1, '#ff8fab'),
    P('bunting', 'bunting', 300, 116, 2.3, '#ffd23f'),
    P('planterA', 'planter', 216, 424, 1, '#e4572e'),
    P('planterB', 'planter', 388, 428, 0.9, '#177e89'),
    ...scatter(42, 'pebble', 22, 14, 586, 402, 444, ['#7d6a86', '#5d4c66'], 0.6, 1.1),
  ],
  differences: [
    D('b1', 'sign', 'The bakery sign lost its cake', { glyph: 'star' }),
    D('b2', 'lampB', 'A street lamp went out', { c: '#5a6a86' }),
    D('b3', 'bakeryShop', 'The window cake lost a tier', { cake: 2 }, 48, { x: 272, y: 340 }),
    D('b4', 'crateB', 'An extra crate was delivered', {}),
    D('b5', 'moon', 'The moon drifted over the rooftops', { x: 134, y: 92 }, 42),
    D('b6', 'bike', 'The bicycle was repainted', { c: '#177e89' }, 44),
    D('b7', 'flagB', 'A rooftop flag was taken down', { hide: true }),
    D('b8', 'shopA', 'A shop window went dark', { lit: false }, 48, { x: 108, y: 272 }),
    D('b9', 'planterA', 'The planter flowers changed colour', { c: '#7c4dbd' }),
  ],
};

const oasis = {
  id: 'oasis', name: 'Oasis Camp', backdrop: 'oasis',
  sky: ['#1d2a52', '#e8913a'], ground: '#eec27f',
  props: [
    P('moon', 'moon', 530, 56, 1, '#ffe9a8'),
    P('starA', 'star', 98, 66, 1.3, '#ffffff'),
    ...scatter(51, 'star', 32, 14, 586, 12, 130, ['#ffffff', '#ffe9a8'], 0.5, 1),
    P('palmA', 'palm', 92, 272, 1.45, '#2a8a5c', { n: 3 }),
    P('palmB', 'palm', 508, 262, 1.35, '#1f6f4a', { n: 3 }),
    P('palmC', 'palm', 300, 218, 0.95, '#37a866', { n: 2 }),
    P('pond', 'pond', 300, 392, 1.5, '#3aa6c9'),
    P('tentA', 'tent', 138, 366, 1.25, '#c96f4a'),
    P('tentB', 'tent', 466, 370, 1.15, '#177e89'),
    P('campfire', 'campfire', 300, 316, 1.1, '#e4572e', { flame: true }),
    P('camel', 'camel', 404, 318, 1.05, '#c98d4b', { c2: '#7c4dbd' }),
    P('well', 'well', 196, 318, 1, '#93a7bd', { bucket: 0 }),
    P('rug', 'rug', 300, 428, 1.2, '#a8324a', { pattern: 'diamond' }),
    P('jarA', 'jar', 76, 424, 1, '#b5651d'),
    P('jarB', 'jar', 116, 430, 0.85, '#9c6642'),
    P('jarC', 'jar', 528, 426, 0.95, '#b5651d', { onlyRight: true }),
    P('lanternA', 'lantern', 238, 356, 0.95, '#ffd23f'),
    P('lanternB', 'lantern', 362, 356, 0.95, '#ff8fab'),
    P('cactus', 'cactus', 556, 348, 1.1, '#2a8a5c', { flower: false }),
    P('rockA', 'rock', 44, 340, 0.9, '#c9a45c'),
    ...scatter(52, 'tuft', 24, 14, 586, 330, 444, ['#d9b878', '#c9a45c'], 0.7, 1.2),
    ...scatter(53, 'sparkle', 16, 190, 410, 368, 416, ['#bfeef7', '#ffffff'], 0.5, 0.9),
  ],
  differences: [
    D('o1', 'tentA', 'A tent was re-dyed', { c: '#7c4dbd' }, 46),
    D('o2', 'palmA', 'Coconuts fell from the palm', { n: 0 }, 48, { x: 98, y: 214 }),
    D('o3', 'campfire', 'The campfire burned out', { flame: false }),
    D('o4', 'jarC', 'An extra water jar appeared', {}),
    D('o5', 'rug', 'The rug pattern changed', { pattern: 'stripes' }, 46),
    D('o6', 'camel', 'The camel got a new saddle blanket', { c2: '#e4572e' }, 46),
    D('o7', 'lanternB', 'A camp lantern changed colour', { c: '#7fd8c9' }),
    D('o8', 'cactus', 'The cactus bloomed', { flower: true }),
    D('o9', 'starA', 'A bright star faded', { hide: true }),
    D('o10', 'well', 'The well bucket was raised', { bucket: -26 }),
  ],
};

export const SCENES = [harbor, cabin, garden, bakery, oasis];
