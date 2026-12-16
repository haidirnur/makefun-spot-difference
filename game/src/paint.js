// Canvas painting for Twinlight Atelier. Every prop is drawn with plain
// vector shapes — no images, no fonts, no network. paintScene draws one
// panel; side 'right' applies each difference's alt overrides so the twin
// picture differs exactly where the data says, nowhere else.

import { PANEL_W, PANEL_H } from './logic.js';

const INK = 'rgba(34,48,74,0.55)';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function outline(ctx, draw) {
  draw(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

// ---- backdrops: sky, distant shapes, ground band, per scene theme ----
function paintBackdrop(ctx, scene) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  if (scene.backdrop === 'harbor') {
    ctx.fillStyle = '#3aa6c9'; ctx.fillRect(0, 186, PANEL_W, 112);
    ctx.fillStyle = '#2b8ab0'; ctx.fillRect(0, 186, PANEL_W, 8);
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 298, PANEL_W, PANEL_H - 298);
    ctx.fillStyle = '#d9b878'; ctx.fillRect(0, 298, PANEL_W, 10);
    for (let x = 8; x < PANEL_W; x += 46) line(ctx, x, 308, x, PANEL_H, 'rgba(138,90,43,.25)', 3);
  } else if (scene.backdrop === 'cabin') {
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 300, PANEL_W, PANEL_H - 300);
    ellipse(ctx, 120, 318, 190, 34, '#ffffff'); ellipse(ctx, 470, 326, 210, 38, '#f4f9ff');
  } else if (scene.backdrop === 'garden') {
    ellipse(ctx, 90, 300, 220, 60, '#95dc6e'); ellipse(ctx, 510, 306, 230, 64, '#8ad464');
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 316, PANEL_W, PANEL_H - 316);
    ellipse(ctx, 300, 452, 150, 42, '#e8d8a8'); // festival path
  } else if (scene.backdrop === 'bakery') {
    ctx.fillStyle = '#4a3a5e';
    ctx.fillRect(0, 150, 70, 240); ctx.fillRect(528, 138, 72, 252); ctx.fillRect(210, 118, 60, 120);
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 388, PANEL_W, PANEL_H - 388);
    for (let x = 0; x < PANEL_W; x += 60) line(ctx, x, 388, x - 22, PANEL_H, 'rgba(0,0,0,.22)', 3);
    line(ctx, 0, 404, PANEL_W, 404, 'rgba(255,233,168,.35)', 3);
  } else if (scene.backdrop === 'oasis') {
    ellipse(ctx, 80, 330, 260, 90, '#e0aa5e'); ellipse(ctx, 540, 322, 260, 96, '#e8b96e');
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 340, PANEL_W, PANEL_H - 340);
    ellipse(ctx, 300, 356, 330, 46, '#f2d194');
  }
}

// ---- individual prop painters, drawn around (0,0) at scale 1 ----
const painters = {
  sun(ctx, p) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(a) * 38, Math.sin(a) * 38, '#f2b134', 6);
    }
    outline(ctx, () => circle(ctx, 0, 0, 24, p.c));
    circle(ctx, -8, -3, 3, '#8a5a2b'); circle(ctx, 8, -3, 3, '#8a5a2b');
    ctx.beginPath(); ctx.arc(0, 4, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.stroke();
  },
  moon(ctx, p) {
    // Crescent: full disc, then a sky-coloured disc bites one side away.
    // The bite colour comes from the scene sky so no hole is punched
    // through the backdrop.
    circle(ctx, 0, 0, 24, p.c);
    circle(ctx, (p.flip ? -12 : 12), -7, 19, p.sky || '#2e4370');
    circle(ctx, (p.flip ? 10 : -10), 10, 4, 'rgba(180,140,60,.5)');
    circle(ctx, (p.flip ? 14 : -14), -4, 3, 'rgba(180,140,60,.4)');
  },
  cloud(ctx, p) {
    ellipse(ctx, 0, 4, 40, 17, p.c); ellipse(ctx, -22, 8, 26, 13, p.c);
    ellipse(ctx, 24, 8, 28, 14, p.c); ellipse(ctx, 2, -8, 26, 16, p.c);
  },
  bird(ctx, p) {
    ellipse(ctx, 0, 0, 13, 9, p.c); circle(ctx, 12, -7, 7, p.c);
    tri(ctx, 18, -8, 27, -5, 18, -2, '#f2b134');
    tri(ctx, -12, -2, -26, -10, -22, 4, p.c);
    circle(ctx, 14, -9, 2, '#fff');
    line(ctx, -2, 9, -2, 16, '#8a5a2b', 2.5); line(ctx, 5, 9, 5, 16, '#8a5a2b', 2.5);
  },
  star(ctx, p) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 5 : 12, a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fillStyle = p.c; ctx.fill();
  },
  sparkle(ctx, p) {
    line(ctx, -7, 0, 7, 0, p.c, 3); line(ctx, 0, -7, 0, 7, p.c, 3);
  },
  wave(ctx, p) {
    ctx.beginPath(); ctx.arc(-9, 0, 9, Math.PI, 0); ctx.arc(9, 0, 9, Math.PI, 0);
    ctx.strokeStyle = p.c; ctx.lineWidth = 3.5; ctx.stroke();
  },
  pebble(ctx, p) { ellipse(ctx, 0, 0, 9, 5, p.c); },
  tuft(ctx, p) {
    for (const dx of [-7, 0, 7]) line(ctx, dx, 6, dx * 1.5, -9, p.c, 3.5);
  },
  flower(ctx, p) {
    line(ctx, 0, 10, 0, -2, '#2a8a5c', 3);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 6, -8 + Math.sin(a) * 6, 5, p.c);
    }
    circle(ctx, 0, -8, 4, '#ffd23f');
  },
  mountain(ctx, p) {
    tri(ctx, -95, 62, 0, -78, 95, 62, p.c);
    tri(ctx, -30, -34, 0, -78, 30, -34, '#ffffff');
    tri(ctx, -14, -52, 0, -78, 16, -50, '#eef4fb');
  },
  pine(ctx, p) {
    rrect(ctx, -5, 26, 10, 24, 3, '#6b4a2f');
    tri(ctx, -34, 34, 0, -14, 34, 34, p.c);
    tri(ctx, -27, 4, 0, -42, 27, 4, p.c);
    tri(ctx, -19, -24, 0, -64, 19, -24, p.c);
    circle(ctx, 0, -64, 5, '#ffffff');
  },
  roundTree(ctx, p) {
    rrect(ctx, -7, 18, 14, 52, 5, '#6b4a2f');
    circle(ctx, 0, -28, 44, p.c); circle(ctx, -36, -2, 30, p.c);
    circle(ctx, 36, -2, 30, p.c); circle(ctx, 0, 2, 34, p.c);
    for (const [x, y] of [[-22, -38], [16, -52], [28, -14], [-34, -8], [2, -20]]) {
      circle(ctx, x, y, 6, '#e4572e');
    }
  },
  palm(ctx, p) {
    ctx.beginPath(); ctx.moveTo(0, 66); ctx.quadraticCurveTo(10, 0, 4, -52);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 13; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(4, -52);
      ctx.quadraticCurveTo(4 + Math.cos(a) * 52, -52 - Math.sin(a) * 40 - 12,
        4 + Math.cos(a) * 78, -52 - Math.sin(a) * 26 + 18);
      ctx.strokeStyle = p.c; ctx.lineWidth = 9; ctx.stroke();
    }
    for (let i = 0; i < (p.n ?? 3); i++) circle(ctx, -6 + i * 12, -40, 8, '#6b4a2f');
  },
  cactus(ctx, p) {
    rrect(ctx, -11, -48, 22, 96, 11, p.c);
    rrect(ctx, -32, -26, 14, 40, 7, p.c); rrect(ctx, -32, -2, 24, 13, 6, p.c);
    rrect(ctx, 18, -38, 14, 44, 7, p.c); rrect(ctx, 8, -8, 24, 13, 6, p.c);
    if (p.flower) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 8, -56 + Math.sin(a) * 8, 7, '#ff8fab');
      }
      circle(ctx, 0, -56, 5, '#ffd23f');
    }
  },
  lighthouse(ctx, p) {
    tri(ctx, -24, 66, -15, -52, 15, -52, '#ffffff');
    tri(ctx, 24, 66, 15, -52, -15, -52, '#ffffff');
    ctx.save(); ctx.beginPath();
    ctx.moveTo(-24, 66); ctx.lineTo(-15, -52); ctx.lineTo(15, -52); ctx.lineTo(24, 66);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = p.c;
    ctx.fillRect(-26, -34, 52, 26); ctx.fillRect(-26, 8, 52, 26); ctx.fillRect(-26, 48, 52, 20);
    ctx.restore();
    rrect(ctx, -14, -76, 28, 26, 4, '#22304a');
    circle(ctx, 0, -63, 9, '#ffd23f');
    tri(ctx, -18, -76, 0, -94, 18, -76, p.c);
    rrect(ctx, -8, 34, 16, 32, 7, '#22304a');
  },
  boat(ctx, p) {
    line(ctx, 0, 6, 0, -58, '#6b4a2f', 5);
    tri(ctx, 4, -56, 4, 2, 44, 2, p.c2 || '#ffffff');
    tri(ctx, -4, -48, -4, 2, -34, 2, '#ffffff');
    tri(ctx, 0, -58, 22, -52, 0, -44, '#e4572e');
    ctx.beginPath(); ctx.moveTo(-52, 8); ctx.lineTo(52, 8); ctx.lineTo(36, 34);
    ctx.lineTo(-36, 34); ctx.closePath(); ctx.fillStyle = p.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, -20, 20, 6, '#ffd23f'); circle(ctx, 0, 22, 6, '#ffd23f'); circle(ctx, 20, 20, 6, '#ffd23f');
  },
  buoy(ctx, p) {
    tri(ctx, -16, 18, 0, -26, 16, 18, p.c);
    rrect(ctx, -12, -4, 24, 10, 3, '#ffffff');
    circle(ctx, 0, -32, 7, '#ffd23f');
    ellipse(ctx, 0, 22, 24, 6, 'rgba(255,255,255,.55)');
  },
  stall(ctx, p) {
    rrect(ctx, -52, 6, 104, 52, 6, '#a9713d');
    rrect(ctx, -52, 6, 104, 14, 6, '#8a5a2b');
    for (const dx of [-44, 44]) rrect(ctx, dx - 4, -44, 8, 56, 3, '#6b4a2f');
    for (let i = 0; i < 6; i++) {
      const x = -60 + i * 20;
      ctx.beginPath(); ctx.moveTo(x, -44); ctx.lineTo(x + 20, -44);
      ctx.lineTo(x + 14, -70); ctx.lineTo(x + 6, -70); ctx.closePath();
      ctx.fillStyle = i % 2 ? (p.c2 || '#ffffff') : p.c; ctx.fill();
    }
    const goods = ['#e4572e', '#ffd23f', '#7ec850', '#ff8fab', '#f2b134', '#e4572e'];
    goods.forEach((g, i) => circle(ctx, -38 + i * 15, -2, 8, g));
    rrect(ctx, -58, 52, 116, 8, 4, 'rgba(0,0,0,.18)');
  },
  sign(ctx, p) {
    rrect(ctx, -5, -6, 10, 58, 4, '#6b4a2f');
    outline(ctx, () => rrect(ctx, -42, -46, 84, 44, 9, p.c));
    ctx.fillStyle = '#fdf6e9';
    if (p.glyph === 'fish') {
      ellipse(ctx, -4, -24, 22, 12, '#fdf6e9');
      tri(ctx, 14, -24, 30, -36, 30, -12, '#fdf6e9');
      circle(ctx, -16, -27, 3.5, p.c);
    } else if (p.glyph === 'cake') {
      rrect(ctx, -22, -18, 44, 13, 4, '#ff8fab');
      rrect(ctx, -15, -31, 30, 13, 4, '#fdf6e9');
      circle(ctx, 0, -38, 6, '#e4572e');
    } else {
      ctx.save(); ctx.translate(0, -24); ctx.scale(1.5, 1.5);
      painters.star(ctx, { c: '#ffd23f' }); ctx.restore();
    }
  },
  crate(ctx, p) {
    outline(ctx, () => rrect(ctx, -26, -22, 52, 44, 4, p.c));
    line(ctx, -26, -22, 26, 22, 'rgba(90,58,26,.6)', 4);
    line(ctx, 26, -22, -26, 22, 'rgba(90,58,26,.6)', 4);
    rrect(ctx, -26, -22, 52, 9, 4, 'rgba(255,255,255,.25)');
  },
  barrel(ctx, p) {
    outline(ctx, () => rrect(ctx, -20, -28, 40, 56, 12, p.c));
    line(ctx, -20, -12, 20, -12, '#5d3a1a', 5);
    line(ctx, -20, 12, 20, 12, '#5d3a1a', 5);
    ellipse(ctx, 0, -28, 20, 7, '#c98d4b');
  },
  cat(ctx, p) {
    const f = p.flip ? -1 : 1;
    ellipse(ctx, 0, 6, 24, 15, p.c);
    circle(ctx, 20 * f, -8, 14, p.c);
    tri(ctx, 10 * f, -18, 13 * f, -32, 20 * f, -20, p.c);
    tri(ctx, 22 * f, -20, 29 * f, -32, 31 * f, -16, p.c);
    ctx.beginPath(); ctx.moveTo(-22 * f, 2);
    ctx.quadraticCurveTo(-42 * f, -6, -38 * f, -28);
    ctx.strokeStyle = p.c; ctx.lineWidth = 8; ctx.stroke();
    circle(ctx, 25 * f, -10, 3, '#ffd23f');
    for (const dx of [-14, 12]) rrect(ctx, dx - 4, 14, 8, 14, 4, p.c);
  },
  umbrella(ctx, p) {
    line(ctx, 0, -6, 0, 44, '#6b4a2f', 5);
    ctx.beginPath(); ctx.arc(0, -4, 46, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const dx of [-30, 0, 30]) line(ctx, 0, -48, dx, -6, 'rgba(255,255,255,.65)', 4);
    circle(ctx, 0, -52, 5, '#ffd23f');
  },
  cart(ctx, p) {
    rrect(ctx, -44, -16, 88, 34, 6, p.c);
    rrect(ctx, -44, -16, 88, 10, 5, '#8a5a2b');
    for (let i = 0; i < 5; i++) circle(ctx, -30 + i * 15, -22, 9, ['#e4572e', '#ffd23f', '#7ec850'][i % 3]);
    circle(ctx, -28, 26, 13, '#5d3a1a'); circle(ctx, 28, 26, 13, '#5d3a1a');
    circle(ctx, -28, 26, 5, '#c98d4b'); circle(ctx, 28, 26, 5, '#c98d4b');
    line(ctx, 44, 0, 66, -14, '#6b4a2f', 5);
  },
  lantern(ctx, p) {
    line(ctx, 0, -34, 0, -20, '#22304a', 3);
    ellipse(ctx, 0, 0, 17, 21, p.c);
    ctx.strokeStyle = 'rgba(34,48,74,.4)'; ctx.lineWidth = 2;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, 0, 8, 20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rrect(ctx, -9, -25, 18, 7, 3, '#22304a');
    rrect(ctx, -9, 18, 18, 7, 3, '#22304a');
    circle(ctx, 0, 0, 6, 'rgba(255,255,255,.75)');
  },
  bunting(ctx, p) {
    const cols = [p.c, '#ffd23f', '#ff8fab', '#7fd8c9', '#f2b134'];
    ctx.beginPath(); ctx.moveTo(-82, -10);
    ctx.quadraticCurveTo(0, 16, 82, -10);
    ctx.strokeStyle = '#22304a'; ctx.lineWidth = 2.2; ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = -82 + 164 * t;
      const y = -10 + 26 * 2 * t * (1 - t) - 1;
      tri(ctx, x - 7.5, y, x + 7.5, y, x, y + 17, cols[i % cols.length]);
    }
  },
  flag(ctx, p) {
    line(ctx, 0, 34, 0, -40, '#6b4a2f', 5);
    ctx.beginPath(); ctx.moveTo(0, -40);
    ctx.quadraticCurveTo(24, -34, 42, -40); ctx.quadraticCurveTo(24, -24, 0, -20);
    ctx.closePath(); ctx.fillStyle = p.c; ctx.fill();
    circle(ctx, 0, -44, 5, '#ffd23f');
  },
  house(ctx, p) {
    if (p.smoke) {
      circle(ctx, 34, -96, 11, 'rgba(255,255,255,.9)');
      circle(ctx, 48, -114, 14, 'rgba(255,255,255,.75)');
      circle(ctx, 66, -134, 17, 'rgba(255,255,255,.55)');
    }
    rrect(ctx, 24, -88, 18, 34, 3, '#7d7d8c');
    outline(ctx, () => rrect(ctx, -58, -34, 116, 82, 6, p.c));
    tri(ctx, -70, -30, 0, -88, 70, -30, p.c2 || '#5d3a1a');
    tri(ctx, -70, -30, 0, -88, 70, -30, 'rgba(255,255,255,.35)');
    rrect(ctx, -14, 2, 28, 46, 12, '#4a2c14');
    circle(ctx, 8, 26, 3.5, '#ffd23f');
    for (const dx of [-40, 40]) {
      rrect(ctx, dx - 13, -16, 26, 26, 4, p.lit ? '#ffd23f' : '#33526e');
      line(ctx, dx, -16, dx, 10, '#6b4a2f', 3); line(ctx, dx - 13, -3, dx + 13, -3, '#6b4a2f', 3);
    }
    for (let x = -52; x <= 52; x += 17) line(ctx, x, -30, x, 48, 'rgba(0,0,0,.14)', 4);
  },
  shop(ctx, p) {
    outline(ctx, () => rrect(ctx, -62, -96, 124, 188, 6, p.c));
    rrect(ctx, -62, -96, 124, 18, 6, 'rgba(0,0,0,.25)');
    for (const dx of [-34, 0, 34]) {
      rrect(ctx, dx - 12, -70, 24, 30, 4, p.lit ? '#ffd23f' : '#33526e');
      line(ctx, dx, -70, dx, -40, 'rgba(90,58,26,.7)', 3);
    }
    for (let i = 0; i < 6; i++) {
      const x = -66 + i * 22;
      ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x + 22, -6);
      ctx.lineTo(x + 17, -30); ctx.lineTo(x + 5, -30); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#fdf6e9' : p.c2; ctx.fill();
    }
    rrect(ctx, -52, 2, 68, 62, 5, p.lit ? '#ffe9a8' : '#33526e');
    if (p.cake) {
      const tiers = p.cake;
      for (let i = 0; i < tiers; i++) {
        rrect(ctx, -36 - (tiers - i) * 2, 48 - i * 17, 36 + (tiers - i) * 4, 15, 4,
          ['#ff8fab', '#fdf6e9', '#c98d4b'][i % 3]);
      }
      circle(ctx, -18, 48 - tiers * 17 - 4, 6, '#e4572e');
    } else {
      for (let i = 0; i < 4; i++) circle(ctx, -36 + i * 20, 44, 9, ['#e4572e', '#ffd23f', '#7ec850', '#ff8fab'][i]);
      for (let i = 0; i < 3; i++) circle(ctx, -26 + i * 20, 22, 8, ['#f2b134', '#7fd8c9', '#e4572e'][i]);
    }
    rrect(ctx, 28, 14, 26, 78, 10, '#4a2c14');
    circle(ctx, 34, 54, 3.5, '#ffd23f');
  },
  snowman(ctx, p) {
    circle(ctx, 0, 30, 30, p.c); circle(ctx, 0, -12, 22, p.c); circle(ctx, 0, -44, 16, p.c);
    ctx.strokeStyle = 'rgba(120,150,190,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 30, 30, 0, Math.PI * 2); ctx.stroke();
    rrect(ctx, -17, -34, 34, 11, 5, p.c2);
    rrect(ctx, 8, -26, 11, 26, 5, p.c2);
    circle(ctx, -6, -48, 2.6, '#22304a'); circle(ctx, 6, -48, 2.6, '#22304a');
    tri(ctx, 0, -44, 20, -40, 0, -38, '#e8913a');
    circle(ctx, 0, -12, 3.5, '#22304a'); circle(ctx, 0, 2, 3.5, '#22304a');
    line(ctx, -20, -16, -44, -34, '#6b4a2f', 5); line(ctx, 20, -16, 42, -6, '#6b4a2f', 5);
    rrect(ctx, -15, -72, 30, 9, 4, '#22304a'); rrect(ctx, -10, -92, 20, 22, 4, '#22304a');
  },
  sled(ctx, p) {
    rrect(ctx, -40, -8, 80, 12, 6, p.c);
    for (let i = 0; i < 4; i++) rrect(ctx, -36 + i * 20, -20, 12, 14, 3, '#c98d4b');
    ctx.beginPath(); ctx.moveTo(-46, 14); ctx.lineTo(38, 14);
    ctx.quadraticCurveTo(54, 14, 52, -2);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6; ctx.stroke();
    line(ctx, -30, 4, -30, 14, '#8a5a2b', 5); line(ctx, 26, 4, 26, 14, '#8a5a2b', 5);
  },
  woodpile(ctx, p) {
    const n = p.n ?? 6;
    const spots = [[-30, 16], [0, 16], [30, 16], [-15, -8], [15, -8], [0, -30]];
    spots.slice(0, n).forEach(([x, y]) => {
      circle(ctx, x, y, 15, p.c); circle(ctx, x, y, 10, '#e8c98f'); circle(ctx, x, y, 4, '#c98d4b');
    });
  },
  fence(ctx, p) {
    for (let i = 0; i < 5; i++) {
      const x = -44 + i * 22;
      rrect(ctx, x - 6, -30, 12, 58, 4, p.c);
      tri(ctx, x - 6, -30, x, -42, x + 6, -30, p.c);
    }
    rrect(ctx, -52, -18, 104, 9, 4, '#8a5a2b');
    rrect(ctx, -52, 8, 104, 9, 4, '#8a5a2b');
  },
  lamp(ctx, p) {
    line(ctx, 0, 52, 0, -30, '#22304a', 7);
    rrect(ctx, -14, 48, 28, 9, 4, '#22304a');
    if (p.c === '#ffd23f') circle(ctx, 0, -44, 26, 'rgba(255,210,63,.35)');
    outline(ctx, () => rrect(ctx, -13, -62, 26, 34, 8, p.c));
    tri(ctx, -18, -62, 0, -80, 18, -62, '#22304a');
  },
  rock(ctx, p) {
    ctx.beginPath(); ctx.moveTo(-30, 16); ctx.lineTo(-18, -14); ctx.lineTo(6, -22);
    ctx.lineTo(30, -4); ctx.lineTo(32, 16); ctx.closePath();
    ctx.fillStyle = p.c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, -18, -14, 4, 14, 'rgba(0,0,0,.18)', 4);
  },
  fountain(ctx, p) {
    if (!p.dry) {
      ctx.strokeStyle = '#7fd8ef'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const dx of [-30, -14, 0, 14, 30]) {
        ctx.beginPath(); ctx.moveTo(0, -58);
        ctx.quadraticCurveTo(dx * 1.4, -86, dx * 1.9, -34); ctx.stroke();
      }
    }
    rrect(ctx, -7, -58, 14, 44, 5, '#93a7bd');
    ellipse(ctx, 0, -58, 26, 9, '#b8d4e8');
    circle(ctx, 0, -70, 9, '#93a7bd');
    ctx.beginPath(); ctx.moveTo(-66, -16); ctx.lineTo(66, -16); ctx.lineTo(52, 26);
    ctx.lineTo(-52, 26); ctx.closePath(); ctx.fillStyle = p.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, 0, -16, 66, 13, p.dry ? '#8a7a5c' : '#7fd8ef');
    rrect(ctx, -40, 26, 80, 12, 5, '#93a7bd');
  },
  balloon(ctx, p) {
    ellipse(ctx, 0, -24, 24, 30, p.c);
    ellipse(ctx, -8, -36, 8, 13, 'rgba(255,255,255,.55)');
    tri(ctx, -6, 4, 6, 4, 0, 14, p.c);
    ctx.beginPath(); ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(10, 30, 0, 48);
    ctx.strokeStyle = '#22304a'; ctx.lineWidth = 2.5; ctx.stroke();
  },
  kite(ctx, p) {
    tri(ctx, 0, -36, 26, 0, 0, 40, p.c);
    tri(ctx, 0, -36, -26, 0, 0, 40, '#ffd23f');
    line(ctx, -26, 0, 26, 0, 'rgba(34,48,74,.5)', 2.5);
    ctx.beginPath(); ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(-16, 62, 4, 84);
    ctx.strokeStyle = '#22304a'; ctx.lineWidth = 2.5; ctx.stroke();
    for (const [x, y] of [[-6, 56], [2, 72]]) tri(ctx, x - 8, y, x + 8, y, x, y + 10, '#177e89');
  },
  bench(ctx, p) {
    rrect(ctx, -48, -26, 96, 11, 5, p.c);
    rrect(ctx, -48, -6, 96, 11, 5, p.c);
    rrect(ctx, -52, 12, 104, 12, 5, '#a9713d');
    for (const dx of [-40, 40]) rrect(ctx, dx - 5, 22, 10, 26, 4, '#5d3a1a');
  },
  mushroom(ctx, p) {
    rrect(ctx, -9, -4, 18, 30, 8, '#fdf6e9');
    ctx.beginPath(); ctx.arc(0, -2, 30, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const [x, y, r] of [[-16, -16, 6], [4, -24, 7], [18, -10, 5]]) circle(ctx, x, y, r, '#ffffff');
  },
  bike(ctx, p) {
    for (const dx of [-34, 34]) {
      ctx.beginPath(); ctx.arc(dx, 22, 20, 0, Math.PI * 2);
      ctx.strokeStyle = '#22304a'; ctx.lineWidth = 5; ctx.stroke();
      circle(ctx, dx, 22, 4, '#22304a');
    }
    line(ctx, -34, 22, -6, -12, p.c, 6); line(ctx, -6, -12, 26, -10, p.c, 6);
    line(ctx, 26, -10, 34, 22, p.c, 6); line(ctx, -6, -12, 6, 22, p.c, 6);
    line(ctx, 6, 22, 34, 22, p.c, 5); line(ctx, -34, 22, 6, 22, p.c, 4);
    rrect(ctx, -18, -22, 24, 8, 4, '#5d3a1a');
    line(ctx, 26, -10, 34, -24, '#22304a', 5); line(ctx, 24, -24, 44, -24, '#22304a', 5);
    rrect(ctx, 30, -14, 26, 18, 4, '#c98d4b');
  },
  planter(ctx, p) {
    tri(ctx, -24, -6, 24, -6, 16, 30, p.c); tri(ctx, -24, -6, -16, 30, 16, 30, p.c);
    rrect(ctx, -27, -14, 54, 11, 5, 'rgba(0,0,0,.22)');
    for (const [x, y] of [[-16, -26], [0, -34], [16, -26], [-8, -18], [9, -18]]) {
      circle(ctx, x, y, 8, '#ff8fab'); circle(ctx, x, y, 3.5, '#ffd23f');
    }
    ellipse(ctx, 0, -14, 24, 9, '#2a8a5c');
  },
  pond(ctx, p) {
    ellipse(ctx, 0, 0, 86, 30, p.c);
    ellipse(ctx, 0, -4, 70, 22, '#5cc4e6');
    for (const [x, y] of [[-40, 2], [6, -8], [44, 4]]) {
      ctx.beginPath(); ctx.arc(x - 8, y, 8, Math.PI, 0); ctx.arc(x + 8, y, 8, Math.PI, 0);
      ctx.strokeStyle = '#dff6fb'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ellipse(ctx, -58, -12, 16, 7, '#2a8a5c'); circle(ctx, -58, -18, 7, '#ff8fab');
    ellipse(ctx, 62, 10, 14, 6, '#2a8a5c');
  },
  tent(ctx, p) {
    tri(ctx, -58, 44, 0, -52, 58, 44, p.c);
    tri(ctx, -58, 44, 0, -52, 0, 44, 'rgba(255,255,255,.22)');
    tri(ctx, -19, 44, 0, -16, 19, 44, '#3a2a1e');
    line(ctx, 0, -52, 0, -72, '#6b4a2f', 4);
    tri(ctx, 0, -72, 26, -65, 0, -57, '#ffd23f');
    line(ctx, -58, 44, -76, 58, 'rgba(90,58,26,.7)', 3);
    line(ctx, 58, 44, 76, 58, 'rgba(90,58,26,.7)', 3);
  },
  campfire(ctx, p) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI;
      circle(ctx, Math.cos(a) * 34, 24 - Math.sin(a) * 8, 9, '#93a7bd');
    }
    line(ctx, -26, 22, 24, 6, '#6b4a2f', 9);
    line(ctx, 26, 22, -24, 6, '#8a5a2b', 9);
    if (p.flame) {
      tri(ctx, -18, 14, 0, -44, 18, 14, '#e4572e');
      tri(ctx, -11, 14, 0, -26, 11, 14, '#f2b134');
      tri(ctx, -5, 14, 0, -12, 5, 14, '#ffe9a8');
      circle(ctx, -14, -34, 3.5, '#ffd23f'); circle(ctx, 12, -48, 3, '#ffd23f');
    } else {
      ellipse(ctx, 0, 8, 20, 9, '#5d5d6e');
      circle(ctx, -6, -8, 8, 'rgba(200,200,215,.8)');
      circle(ctx, 6, -24, 11, 'rgba(200,200,215,.55)');
    }
  },
  camel(ctx, p) {
    ellipse(ctx, 0, 0, 46, 24, p.c);
    ellipse(ctx, -14, -24, 17, 15, p.c); ellipse(ctx, 16, -24, 17, 15, p.c);
    rrect(ctx, -26, -34, 52, 20, 8, p.c2);
    for (let i = 0; i < 4; i++) circle(ctx, -18 + i * 12, -24, 4, '#ffd23f');
    ctx.beginPath(); ctx.moveTo(40, -12);
    ctx.quadraticCurveTo(58, -34, 56, -56);
    ctx.strokeStyle = p.c; ctx.lineWidth = 15; ctx.stroke();
    ellipse(ctx, 62, -58, 15, 10, p.c);
    circle(ctx, 66, -62, 3, '#22304a');
    tri(ctx, 50, -66, 54, -78, 58, -66, p.c);
    for (const dx of [-32, -16, 22, 38]) {
      line(ctx, dx, 16, dx, 52, p.c, 10);
      line(ctx, dx, 52, dx + 9, 52, '#8a5a2b', 6);
    }
    ctx.beginPath(); ctx.moveTo(-46, -8);
    ctx.quadraticCurveTo(-58, 14, -52, 34);
    ctx.strokeStyle = p.c; ctx.lineWidth = 7; ctx.stroke();
  },
  well(ctx, p) {
    rrect(ctx, -34, 6, 68, 40, 8, p.c);
    ellipse(ctx, 0, 6, 34, 11, '#5d7d94');
    ellipse(ctx, 0, 6, 26, 8, '#22304a');
    for (const dx of [-30, 30]) rrect(ctx, dx - 5, -52, 10, 62, 4, '#6b4a2f');
    tri(ctx, -44, -48, 0, -78, 44, -48, '#a85751');
    line(ctx, -30, -40, 30, -40, '#8a5a2b', 6);
    const by = -18 + (p.bucket || 0);
    line(ctx, 0, -40, 0, by, '#22304a', 3);
    tri(ctx, -11, by, 11, by, 8, by + 20, '#9c6642');
    tri(ctx, -11, by, -8, by + 20, 8, by + 20, '#9c6642');
  },
  rug(ctx, p) {
    ctx.save(); ctx.transform(1, 0, -0.18, 0.42, 0, 0);
    outline(ctx, () => rrect(ctx, -62, -44, 124, 88, 8, p.c));
    if (p.pattern === 'stripes') {
      for (let i = 0; i < 5; i++) rrect(ctx, -62, -44 + i * 18, 124, 9, 2, i % 2 ? '#ffd23f' : '#177e89');
    } else {
      for (const dx of [-38, 0, 38]) {
        ctx.save(); ctx.translate(dx, 0); ctx.rotate(Math.PI / 4);
        rrect(ctx, -15, -15, 30, 30, 4, '#ffd23f'); ctx.restore();
      }
    }
    ctx.restore();
  },
  jar(ctx, p) {
    ellipse(ctx, 0, 8, 20, 24, p.c);
    rrect(ctx, -10, -26, 20, 14, 5, p.c);
    ellipse(ctx, 0, -26, 11, 5, '#5d3a1a');
    ctx.beginPath(); ctx.arc(-20, -4, 10, Math.PI * 0.4, Math.PI * 1.5);
    ctx.strokeStyle = p.c; ctx.lineWidth = 6; ctx.stroke();
    line(ctx, -17, 2, 17, 2, '#ffd23f', 5);
    line(ctx, -19, 14, 19, 14, 'rgba(255,255,255,.5)', 4);
  },
};

// The prop as one panel sees it: original, or twin with alt overrides.
export function propForSide(scene, prop, side) {
  if (side === 'left') return prop.onlyRight ? null : prop;
  const diff = scene.differences.find((d) => d.prop === prop.id);
  if (!diff) return prop;
  const merged = { ...prop, ...diff.alt };
  return merged.hide ? null : merged;
}

export function paintScene(ctx, scene, side) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  paintBackdrop(ctx, scene);
  for (const prop of scene.props) {
    const shown = propForSide(scene, prop, side);
    if (!shown || !painters[shown.kind]) continue;
    ctx.save();
    ctx.translate(shown.x, shown.y);
    ctx.scale(shown.s, shown.s);
    painters[shown.kind](ctx, { ...shown, sky: scene.sky[0] });
    ctx.restore();
  }
}

// Bright ring + tick on a found difference; drawn on both panels.
export function paintFoundMarker(ctx, x, y, r, pop = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#1faa59'; ctx.lineWidth = 5.5; ctx.stroke();
  circle(ctx, r * 0.72, -r * 0.72, 13, '#1faa59');
  ctx.beginPath(); ctx.moveTo(r * 0.72 - 6, -r * 0.72);
  ctx.lineTo(r * 0.72 - 1.5, -r * 0.72 + 5); ctx.lineTo(r * 0.72 + 7, -r * 0.72 - 6);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// Pulsing amber ring for the hint and the keyboard cursor.
export function paintHintRing(ctx, x, y, r, pulse) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(pulse * 6) * 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(pulse * 6) * 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 6; ctx.setLineDash([14, 9]); ctx.stroke();
  ctx.restore();
}

export function paintCursor(ctx, x, y) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#22304a'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.stroke();
  line(ctx, x - 34, y, x - 14, y, '#22304a', 4);
  line(ctx, x + 14, y, x + 34, y, '#22304a', 4);
  line(ctx, x, y - 34, x, y - 14, '#22304a', 4);
  line(ctx, x, y + 14, x, y + 34, '#22304a', 4);
  ctx.restore();
}

// Red X flash where a wrong click landed.
export function paintWrongMark(ctx, x, y, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  line(ctx, x - 16, y - 16, x + 16, y + 16, '#e4572e', 8);
  line(ctx, x + 16, y - 16, x - 16, y + 16, '#e4572e', 8);
  ctx.restore();
}
