'use strict';

const INK = '#192536';
const LW = 2.2;

function clampByte(n) { return Math.max(0, Math.min(255, Math.round(n))); }
function tintHex(hex, delta) {
  if (!hex || hex[0] !== '#' || hex.length < 7) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const r = clampByte(((n >> 16) & 255) + delta);
  const g = clampByte(((n >> 8) & 255) + delta);
  const b = clampByte((n & 255) + delta);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function celGrad(c, x1, y1, x2, y2, hex, topBoost = 32, botDrop = -34) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, tintHex(hex, topBoost));
  g.addColorStop(0.55, hex);
  g.addColorStop(1, tintHex(hex, botDrop));
  return g;
}

function poly(c, pts, fill, edge, lw = LW) {
  c.beginPath();
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); }
}

function oval(c, x, y, rx, ry, fill, edge, lw = LW) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 2 * Math.PI);
  c.fillStyle = fill;
  c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); }
}

function celOval(c, x, y, rx, ry, hex, edge = INK, gloss = true, lw = LW) {
  const fill = hex[0] === '#' && hex.length === 7 ? celGrad(c, x, y - ry, x, y + ry, hex) : hex;
  oval(c, x, y, rx, ry, fill, edge, lw);
  if (gloss && rx > 4 && ry > 4) {
    c.save();
    c.beginPath();
    c.ellipse(x - rx * 0.16, y - ry * 0.42, rx * 0.48, ry * 0.22, -0.15, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.fill();
    c.restore();
  }
}

function box(c, x, y, w, h, r, col, edge, lw = LW) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); }
}

function celBox(c, x, y, w, h, r, hex, edge = INK, gloss = true, lw = LW) {
  const fill = hex[0] === '#' && hex.length === 7 ? celGrad(c, x, y, x, y + h, hex) : hex;
  box(c, x, y, w, h, r, fill, edge, lw);
  if (gloss && w > 8 && h > 8) {
    box(c, x + 2.5, y + 2, Math.max(2, w - 5), Math.min(4, h * 0.26), Math.max(1, r - 2), 'rgba(255,255,255,0.26)');
  }
}

function star(c, x, y, r, col, edge) {
  poly(c, Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? r * .44 : r;
    return [x + l * Math.cos(a), y + l * Math.sin(a)];
  }), col, edge, 1.4);
}

// 2.5D ПОДІУМ ДЛЯ АКТИВНОГО ГЕРОЯ В ЛОБІ
function drawPodium(c, x, y, rx, ry, heroColor, clock = 0) {
  c.save();
  const pulse = 0.5 + 0.5 * Math.sin(clock * 2.8);
  // Промінь прожектора позаду героя
  const beam = c.createRadialGradient(x, y - 55, 8, x, y - 40, rx * 1.45);
  beam.addColorStop(0, heroColor + '55');
  beam.addColorStop(0.55, '#68b5ff22');
  beam.addColorStop(1, 'transparent');
  c.fillStyle = beam;
  c.beginPath();
  c.ellipse(x, y - 42, rx * 1.35, rx * 1.5, 0, 0, Math.PI * 2);
  c.fill();

  // Зовнішня тінь подіуму
  oval(c, x, y + 18, rx * 1.12, ry * 1.15, '#09142899');
  // Нижня об'ємна грань подіуму
  const baseGrad = c.createLinearGradient(x - rx, y, x + rx, y + 18);
  baseGrad.addColorStop(0, '#1d3766');
  baseGrad.addColorStop(0.5, '#345c9e');
  baseGrad.addColorStop(1, '#16284d');
  c.beginPath();
  c.ellipse(x, y + 11, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = baseGrad;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#0d182f';
  c.stroke();

  // Бічна смуга між верхньою і нижньою площинами
  c.fillStyle = '#25457d';
  c.fillRect(x - rx, y, rx * 2, 11);
  c.beginPath();
  c.moveTo(x - rx, y); c.lineTo(x - rx, y + 11);
  c.moveTo(x + rx, y); c.lineTo(x + rx, y + 11);
  c.strokeStyle = '#0d182f';
  c.lineWidth = 3;
  c.stroke();

  // Верхня платформа з підсвіткою
  const topGrad = c.createRadialGradient(x, y - 4, 6, x, y, rx);
  topGrad.addColorStop(0, tintHex(heroColor, 40));
  topGrad.addColorStop(0.45, '#4674b8');
  topGrad.addColorStop(1, '#26447a');
  oval(c, x, y, rx, ry, topGrad, '#98d2ff', 2.6);

  // Внутрішнє неонове кільце
  c.beginPath();
  c.ellipse(x, y, rx * 0.78, ry * 0.76, 0, 0, Math.PI * 2);
  c.strokeStyle = `rgba(255, 240, 150, ${0.42 + pulse * 0.32})`;
  c.lineWidth = 2.4;
  c.stroke();

  // Світловий блік спереду
  c.beginPath();
  c.ellipse(x, y - ry * 0.45, rx * 0.56, ry * 0.22, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fill();
  c.restore();
}

const HERO_ANCHORS = [
  { hatY: -22, hatW: 11, suitY: 0, suitW: 15, footX: 8, footY: 16.5 },
  { hatY: -22, hatW: 13, suitY: -1, suitW: 17, footX: 8.5, footY: 16.5 },
  { hatY: -28, hatW: 9, suitY: -1, suitW: 13, footX: 7.5, footY: 16.5 },
  { hatY: -23, hatW: 11, suitY: -1, suitW: 14, footX: 7.5, footY: 16.5 },
  { hatY: -23, hatW: 13, suitY: -1, suitW: 16, footX: 8.5, footY: 16.5 },
  { hatY: -22, hatW: 11, suitY: -1, suitW: 13, footX: 7.5, footY: 16.5 },
  { hatY: -23, hatW: 13, suitY: -1, suitW: 16, footX: 8.8, footY: 16.5 },
  { hatY: -25, hatW: 12, suitY: 0, suitW: 15, footX: 10, footY: 16 },
  { hatY: -22, hatW: 11, suitY: -1, suitW: 15, footX: 8.5, footY: 15 },
  { hatY: -23, hatW: 11, suitY: -2, suitW: 15, footX: 7.5, footY: 15.5 },
  { hatY: -22, hatW: 10, suitY: -2, suitW: 13, footX: 6.8, footY: 16.5 }
];

function drawWearableSuitBack(c, k, suit, stride, now) {
  if (!suit) return;
  const a = HERO_ANCHORS[k] || HERO_ANCHORS[0];
  const wave = Math.sin(now * 6 + stride * 2) * 2.2;
  if (suit === 4) {
    // Зоряний плащ позаду плечей
    poly(c, [[-a.suitW + 2, a.suitY], [a.suitW - 2, a.suitY], [a.suitW + 6, 15 + wave * 0.4], [0, 17], [-a.suitW - 7, 15 - wave * 0.4]], celGrad(c, 0, a.suitY, 0, 17, '#5a38b8'), INK, 1.8);
    star(c, -a.suitW, 9, 2.8, '#ffe985');
    star(c, a.suitW, 10, 2.5, '#8ef7ff');
  } else if (suit === 1 || suit === 3) {
    // Хвостик шарфа позаду
    const col = suit === 3 ? '#e63946' : '#ff6b4a';
    poly(c, [[-a.suitW + 3, a.suitY + 1], [-a.suitW - 11, a.suitY + 3 + wave], [-a.suitW - 9, a.suitY + 9 + wave], [-a.suitW + 2, a.suitY + 6]], col, INK, 1.6);
  }
}

function drawWearableGearFront(c, k, gear, footL, footR, stride, now) {
  if (!gear) return;
  const a = HERO_ANCHORS[k] || HERO_ANCHORS[0];
  const wave = Math.sin(now * 6 + stride * 2) * 1.5;

  // 1. ВЗУТТЯ (boots)
  if (gear.boots) {
    for (const [sx, fy] of [[-a.footX, a.footY + footL], [a.footX, a.footY + footR]]) {
      if (gear.boots === 1) {
        celOval(c, sx, fy, 5.2, 3.2, '#35c4ff', INK, false, 1.6);
        oval(c, sx + (sx < 0 ? -1.5 : 1.5), fy + 0.5, 2.2, 1.6, '#ffffff');
        const wingDir = sx < 0 ? -1 : 1;
        poly(c, [[sx + wingDir * 3, fy - 1], [sx + wingDir * 9, fy - 5 - wave * 0.5], [sx + wingDir * 6, fy + 1]], '#e8ffff', INK, 1.2);
      } else if (gear.boots === 2) {
        celBox(c, sx - 5, fy - 4, 10, 7, 3, '#c9384a', INK, false, 1.6);
        box(c, sx - 5.5, fy - 5.5, 11, 3.2, 1.5, '#f6fbff', INK, 1.3);
      } else if (gear.boots === 3) {
        celBox(c, sx - 5, fy - 4, 10, 6.8, 3, '#f2b738', INK, false, 1.6);
        poly(c, [[sx - 3, fy + 2.5], [sx, fy + 7.5 + Math.abs(wave)], [sx + 3, fy + 2.5]], '#ff7338');
      }
    }
  }

  // 2. НАКИДКА / БРОНЯ (suit)
  if (gear.suit === 1) {
    celBox(c, -a.suitW + 2, a.suitY - 1, (a.suitW - 2) * 2, 5.5, 2.5, '#ff6b4a', INK, false, 1.6);
    star(c, 0, a.suitY + 1.8, 2.8, '#ffe985');
  } else if (gear.suit === 2) {
    celOval(c, -a.suitW + 1, a.suitY + 1, 5.8, 4.4, '#6aa9d6', INK, true, 1.6);
    celOval(c, a.suitW - 1, a.suitY + 1, 5.8, 4.4, '#6aa9d6', INK, true, 1.6);
    poly(c, [[-5, a.suitY + 1], [5, a.suitY + 1], [4, a.suitY + 8], [0, a.suitY + 10], [-4, a.suitY + 8]], '#7cf7ff', INK, 1.5);
  } else if (gear.suit === 3) {
    celBox(c, -a.suitW + 2, a.suitY - 1, (a.suitW - 2) * 2, 5.8, 2.5, '#e63946', INK, false, 1.6);
    for (let sx = -a.suitW + 6; sx < a.suitW - 5; sx += 7) box(c, sx, a.suitY - 0.5, 2.8, 4.8, 1, '#fff8f0');
    oval(c, 0, a.suitY + 2, 2.6, 2.6, '#52d67a', INK, 1.2);
  } else if (gear.suit === 4) {
    celBox(c, -a.suitW + 4, a.suitY - 1, (a.suitW - 4) * 2, 3.6, 1.8, '#8359eb', INK, false, 1.4);
    star(c, 0, a.suitY + 1, 3.6, '#ffe56b', INK);
  }

  // 3. ГОЛОВНИЙ УБІР (hat)
  if (gear.hat === 1) {
    poly(c, [[-a.hatW - 1, a.hatY + 4], [-a.hatW + 2, a.hatY - 6], [a.hatW - 2, a.hatY - 6], [a.hatW + 1, a.hatY + 4]], celGrad(c, 0, a.hatY - 6, 0, a.hatY + 4, '#3fa88c'), INK, 1.8);
    celBox(c, -8, a.hatY - 2, 6.5, 4.5, 2, '#ffe078', INK, false, 1.4);
    celBox(c, 1.5, a.hatY - 2, 6.5, 4.5, 2, '#ffe078', INK, false, 1.4);
  } else if (gear.hat === 2) {
    poly(c, [[-a.hatW + 1, a.hatY + 3], [-a.hatW + 2, a.hatY - 7], [-3, a.hatY - 2], [0, a.hatY - 10], [3, a.hatY - 2], [a.hatW - 2, a.hatY - 7], [a.hatW - 1, a.hatY + 3]], celGrad(c, 0, a.hatY - 10, 0, a.hatY + 3, '#ffe259'), INK, 1.8);
    oval(c, 0, a.hatY - 1, 2.5, 2.5, '#5cf7e8', INK, 1.2);
  } else if (gear.hat === 3) {
    poly(c, [[-a.hatW, a.hatY + 3], [-a.hatW + 3, a.hatY - 8], [a.hatW - 3, a.hatY - 8], [a.hatW, a.hatY + 3]], celGrad(c, 0, a.hatY - 8, 0, a.hatY + 3, '#e63946'), INK, 1.8);
    box(c, -a.hatW + 4, a.hatY - 5, (a.hatW - 4) * 2, 3, 1.5, '#46c978');
    celBox(c, -a.hatW - 1, a.hatY, (a.hatW + 1) * 2, 4.5, 2.2, '#f8fbff', INK, false, 1.5);
    celOval(c, 0, a.hatY - 10, 4.4, 4.4, '#ffffff', INK, true, 1.6);
  } else if (gear.hat === 4) {
    const hover = Math.sin(now * 4) * 1.4;
    c.save();
    c.strokeStyle = '#ffe96b';
    c.lineWidth = 3.2;
    c.beginPath();
    c.ellipse(0, a.hatY - 9 + hover, a.hatW, 3.8, 0, 0, Math.PI * 2);
    c.stroke();
    star(c, -a.hatW - 2, a.hatY - 9 + hover, 3, '#fffbe0');
    star(c, a.hatW + 2, a.hatY - 9 + hover, 3, '#9efffa');
    c.restore();
  }
}

// СПРАЙТИ УСІХ 11 ГЕРОЇВ У ЄДИНОМУ 2.5D CEL-SHADED СТИЛІ BRAWL STARS
function sprite(c, k, x, y, scale = 1, outfit = 0, flip = false, anim = null) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.translate(x, y);
  const now = performance.now() * 0.001;
  const moving = anim ? anim.moving : false;
  const phase = anim && anim.phase !== undefined ? anim.phase : now * 3.2;
  const recoil = anim ? (anim.recoil || 0) : 0;
  const hurt = anim ? (anim.hurt || 0) : 0;
  const jumpY = anim ? (anim.jumpY || 0) : 0;
  const squashX = anim && anim.squashX ? anim.squashX : 1;
  const squashY = anim && anim.squashY ? anim.squashY : 1;
  const gear = anim && anim.gear ? anim.gear : null;

  // Плавне дихання на подіумі / живий біг
  const breathe = Math.sin(now * 3.4 + k);
  const stride = moving ? Math.sin(phase) : 0;
  const bob = (moving ? -Math.abs(Math.sin(phase)) * 2.8 : breathe * 1.15) - jumpY;
  const tilt = moving ? stride * 0.085 : Math.sin(now * 2.1 + k) * 0.025;
  const footL = moving ? stride * 3.8 : 0;
  const footR = moving ? -stride * 3.8 : 0;
  const kick = recoil > 0 ? Math.min(1, recoil * 7) : 0;
  const gold = outfit === 1;
  const cosmic = outfit === 2;
  const elite = outfit === 3;

  c.scale(flip ? -scale : scale, scale);
  const ink = INK;
  const color = heroes[k].color;

  // Контактна тінь на землі (зменшується під час стрибка)
  const shadowShrink = Math.max(0.55, 1 - jumpY * 0.015);
  oval(c, 0, 17.8, (19.5 - Math.abs(bob) * 0.35) * shadowShrink, 5.2 * shadowShrink, '#0e192c5c');

  c.translate(-kick * 2.2, bob);
  c.scale(squashX, squashY);
  c.rotate(tilt);

  // Ореол для скінів
  if (elite) {
    oval(c, 0, -10, 24, 22, 'rgba(110, 245, 255, 0.22)');
    star(c, -22, -23, 4.2, '#ffe985');
    star(c, 22, -23, 4.2, '#7efce8');
  } else if (cosmic) {
    oval(c, 0, -11, 23, 21, 'rgba(182, 134, 255, 0.22)');
    star(c, -21, -24, 3.8, '#ffe985');
    star(c, 22, -21, 3.2, '#8ef7ff');
  } else if (gold) {
    oval(c, 0, -10, 21.5, 19.5, 'rgba(255, 218, 92, 0.16)');
  }

  // Задній шар накидки/шарфа з гардеробу
  if (gear && gear.suit) drawWearableSuitBack(c, k, gear.suit, stride, now);

  if (k === 0) {
    // РИСЬ: бірюзова кібер-рись (Elite: Кібер-Ніндзя Рись)
    const fur = elite ? '#323f5c' : gold ? '#f6c953' : cosmic ? '#8e7dff' : color;
    const vest = elite ? '#1b2236' : gold ? '#8c4420' : cosmic ? '#3a256e' : '#1e4666';
    const scarf = elite ? '#45f7e8' : gold ? '#ff6448' : cosmic ? '#5bf2ff' : '#ff6c52';
    celBox(c, -12, 9 + footL, 8.2, 10, 4, '#24344d', ink, false);
    celBox(c, 3.8, 9 + footR, 8.2, 10, 4, '#24344d', ink, false);
    oval(c, -8, 17 + footL, 4.2, 2.1, '#c7fff6'); oval(c, 8, 17 + footR, 4.2, 2.1, '#c7fff6');
    const scarfWave = Math.sin(now * 9 + phase) * 2.4;
    poly(c, [[-8, 1], [-30, 3 + scarfWave], [-23, 9 + scarfWave * 0.7], [-32, 14 + scarfWave], [-7, 10]], celGrad(c, -30, 1, -7, 14, scarf), ink);
    celOval(c, 0, 6, 15, 12.2, vest, ink);
    oval(c, 0, 6.5, 9, 7.6, elite ? '#72f7ea' : '#d8fff7');
    poly(c, [[-19, -4], [-23, -8], [-17, -11], [17, -11], [23, -8], [19, -4], [14, 2], [-14, 2]], celGrad(c, 0, -11, 0, 2, fur), ink);
    poly(c, [[-16, -12], [-21, -30], [-6, -18]], celGrad(c, -21, -30, -6, -12, fur), ink);
    poly(c, [[16, -12], [21, -30], [6, -18]], celGrad(c, 21, -30, 6, -12, fur), ink);
    poly(c, [[-21, -30], [-23, -35], [-17, -32]], ink);
    poly(c, [[21, -30], [23, -35], [17, -32]], ink);
    poly(c, [[-14, -15], [-16, -24], [-8, -17]], elite ? '#45f7e8' : '#ffb4c4');
    poly(c, [[14, -15], [16, -24], [8, -17]], elite ? '#45f7e8' : '#ffb4c4');
    celOval(c, 0, -10.5, 18.2, 15.2, fur, ink);
    oval(c, 0, -5, 12, 7.5, '#f8fbf0');
    if (elite) {
      celBox(c, -13, -15, 26, 7.5, 3.5, '#192536', '#45f7e8', false, 1.8);
      box(c, -9, -12.5, 18, 2.6, 1.2, '#62fff5');
    } else {
      celOval(c, -7, -11, 4, 4.4, cosmic ? '#7cf7ff' : '#ffcf4b', ink, false, 1.8);
      celOval(c, 7, -11, 4, 4.4, cosmic ? '#7cf7ff' : '#ffcf4b', ink, false, 1.8);
      oval(c, -6.5, -11, 1.9, 3.1, ink);
      oval(c, 7.5, -11, 1.9, 3.1, ink);
      oval(c, -7.8, -12.6, 1.2, 1.2, '#fff'); oval(c, 6.2, -12.6, 1.2, 1.2, '#fff');
    }
    poly(c, [[-2.8, -6.5], [2.8, -6.5], [0, -3.5]], '#294257');
    box(c, -1.6, -21.5, 3.2, 5.2, 1.5, '#1e6e75');
    if (kick > 0.1) star(c, 19, 2, 6, '#7afff0');
  } else if (k === 1) {
    // БАСТІОН (Elite: Мега-Мех Бастіон)
    const armor = elite ? '#e64d45' : gold ? '#ffe066' : cosmic ? '#7d6cff' : color;
    const pauldron = elite ? '#ffd04f' : gold ? '#ff9f38' : cosmic ? '#4d3ca6' : '#d67e2c';
    const visorGlow = elite ? '#7dfcff' : gold ? '#fff699' : cosmic ? '#ff8ef5' : '#68fff2';
    celBox(c, -13, 9 + footL, 9, 10, 4, '#2b3b52', ink, false);
    celBox(c, 4, 9 + footR, 9, 10, 4, '#2b3b52', ink, false);
    celBox(c, -25, -6 - stride * 1.2, 12, 18, 5, pauldron, ink);
    celBox(c, 13, -6 + stride * 1.2, 12, 18, 5, pauldron, ink);
    box(c, -23, -4 - stride * 1.2, 8, 7, 3, '#ffe79e');
    celBox(c, -16, -16, 32, 30, 8, armor, ink);
    celBox(c, -11, 1, 22, 10, 4, '#8c4b2b', ink, false);
    oval(c, 0, 6, 4.8, 4.8, visorGlow, ink, 1.8);
    celBox(c, -14, -22, 28, 19, 7, tintHex(armor, 18), ink);
    box(c, -11, -16, 22, 9, 4, ink);
    box(c, -8, -14, 6.8, 4.2, 1.5, visorGlow);
    box(c, 1.2, -14, 6.8, 4.2, 1.5, visorGlow);
    poly(c, [[-5, -22], [0, -30], [5, -22]], elite ? '#7dfcff' : gold ? '#fff080' : cosmic ? '#82f5ff' : '#ff6f47', ink);
    if (elite) { box(c, -1.5, -35, 3, 6, 1, '#ffe46b'); oval(c, 0, -36, 3, 3, '#7dfcff', ink, 1.4); }
    celBox(c, 15 - kick * 4, 0, 14, 8, 3, '#3b4e68', ink);
  } else if (k === 2) {
    // КОМЕТА (Elite: Аркана-Королева)
    const robe = elite ? '#2653b8' : gold ? '#d98c2b' : cosmic ? '#3a227a' : '#5e389c';
    const hatCol = elite ? '#ffcf5c' : gold ? '#ffd15c' : cosmic ? '#7b5cff' : color;
    celBox(c, -11, 9 + footL, 7, 10, 3.5, '#2b2447', ink, false);
    celBox(c, 4, 9 + footR, 7, 10, 3.5, '#2b2447', ink, false);
    poly(c, [[-17, 14], [-12, -3], [12, -3], [17, 14], [7, 12], [0, 15], [-7, 12]], celGrad(c, 0, -3, 0, 15, robe), ink);
    poly(c, [[-6, -1], [0, 13], [6, -1]], (gold || elite) ? '#ffe98a' : '#a575f5');
    celOval(c, 0, -8, 13.2, 11.8, '#ffe0c2', ink);
    poly(c, [[-13, -10], [-16, 2], [-10, 0]], '#e2b5ff', ink);
    poly(c, [[13, -10], [16, 2], [10, 0]], '#e2b5ff', ink);
    oval(c, -5, -8, 3.1, 3.6, '#4b2382'); oval(c, 5, -8, 3.1, 3.6, '#4b2382');
    oval(c, -5.8, -9.3, 1.2, 1.2, '#fff'); oval(c, 4.2, -9.3, 1.2, 1.2, '#fff');
    oval(c, -8, -4.5, 2.3, 1.3, '#ffa3c2'); oval(c, 8, -4.5, 2.3, 1.3, '#ffa3c2');
    poly(c, [[-22, -13], [0, -18], [22, -13], [12, -10], [-12, -10]], tintHex(robe, -15), ink);
    poly(c, [[-13, -14], [-2, -33], [14, -30], [7, -21], [12, -14]], celGrad(c, -13, -33, 12, -14, hatCol), ink);
    star(c, 14, -30, 5.5, '#ffe680');
    celBox(c, 16 + kick * 2, -12 - kick * 3, 3.8, 25, 1.5, '#8c5638', ink, false);
    star(c, 17.8 + kick * 2, -14 - kick * 3, 8 + kick * 2, (cosmic || elite) ? '#8af7ff' : '#ffdf6b', ink);
  } else if (k === 3) {
    // ВІХОЛА (Elite: Снігова Королева)
    const cloak = elite ? '#4e9be6' : gold ? '#d98a3b' : cosmic ? '#4d389e' : '#26689e';
    const hood = elite ? '#a6f4ff' : gold ? '#ffd36e' : cosmic ? '#739bff' : '#4ebaf0';
    if (elite) {
      poly(c, [[-12, -4], [-28, -16], [-24, 4]], '#cbfaff', ink, 1.6);
      poly(c, [[12, -4], [28, -16], [24, 4]], '#cbfaff', ink, 1.6);
    }
    celBox(c, -11, 9 + footL, 7, 10, 3.5, '#1d3b5c', ink, false);
    celBox(c, 4, 9 + footR, 7, 10, 3.5, '#1d3b5c', ink, false);
    poly(c, [[-17, 13], [-13, -4], [13, -4], [17, 13]], celGrad(c, 0, -4, 0, 13, cloak), ink);
    celOval(c, 0, 0, 12, 4.5, '#f2fbff', ink, false);
    celOval(c, 0, -10, 17.2, 15.2, hood, ink);
    oval(c, 0, -9, 13, 11.5, '#eefaff', ink, 1.6);
    poly(c, [[-14, -17], [-18, -30], [-6, -21]], tintHex(hood, 35), ink);
    poly(c, [[14, -17], [18, -30], [6, -21]], tintHex(hood, 35), ink);
    poly(c, [[-5, -20], [0, -32], [5, -20]], '#ccf6ff', ink);
    oval(c, -5.5, -9, 3.1, 3.5, '#16456b'); oval(c, 5.5, -9, 3.1, 3.5, '#16456b');
    oval(c, -6.2, -10.3, 1.2, 1.2, '#fff'); oval(c, 4.8, -10.3, 1.2, 1.2, '#fff');
    poly(c, [[-2, -5.5], [2, -5.5], [0, -3.5]], '#29587d');
    star(c, 19 + kick * 3, 1, 7.8 + kick * 2, '#bef4ff', '#1b4f78');
  } else if (k === 4) {
    // ГРІМ (Elite: Тор-Берсерк)
    const cape = elite ? '#d63345' : gold ? '#d98f2b' : cosmic ? '#4d2b7a' : '#8a2f3d';
    const helm = elite ? '#f5d25b' : gold ? '#f5c242' : cosmic ? '#6d62b8' : '#586f8c';
    celBox(c, -13, 9 + footL, 9, 10, 4, '#243045', ink, false);
    celBox(c, 4, 9 + footR, 9, 10, 4, '#243045', ink, false);
    poly(c, [[-19, 13], [-15, -5], [15, -5], [19, 13]], celGrad(c, 0, -5, 0, 13, cape), ink);
    celBox(c, -14, -3, 28, 16, 6, elite ? '#2a3c63' : '#3b4f6b', ink);
    celBox(c, -14, 6, 28, 4.5, 2, '#ffd059', ink, false);
    celOval(c, 0, -9, 14.2, 11.2, '#ffd4ad', ink);
    poly(c, [[-13, -6], [-15, 4], [-6, 9], [0, 6], [6, 9], [15, 4], [13, -6], [6, -3], [-6, -3]], celGrad(c, 0, -6, 0, 9, '#d95b38'), ink);
    box(c, -8, -11, 5.5, 3.5, 1.2, ink); box(c, 2.5, -11, 5.5, 3.5, 1.2, ink);
    poly(c, [[-10, -13], [-2, -11], [-2, -13]], '#8c311c');
    poly(c, [[10, -13], [2, -11], [2, -13]], '#8c311c');
    poly(c, [[-15, -12], [-12, -23], [0, -25], [12, -23], [15, -12]], celGrad(c, 0, -25, 0, -12, helm), ink);
    poly(c, [[-13, -17], [-24, -27], [-17, -12]], elite ? '#7efce8' : '#ffe074', ink);
    poly(c, [[13, -17], [24, -27], [17, -12]], elite ? '#7efce8' : '#ffe074', ink);
    c.save();
    c.translate(18, 2);
    c.rotate(kick * 0.45 - stride * 0.15);
    box(c, -2, -7, 4, 18, 1.5, '#7a492e', ink);
    celBox(c, -8, -16, 16, 10, 3, elite ? '#70efff' : gold ? '#ffd452' : '#8fb2d4', ink);
    star(c, 0, -11, 4.8, '#ffef8a');
    c.restore();
  } else if (k === 5) {
    // ВЕРБА (Elite: Лісова Богиня)
    const dress = elite ? '#2e9e6f' : gold ? '#bfa238' : cosmic ? '#4b3f94' : '#2d7a5e';
    const crown = elite ? '#ffe66d' : gold ? '#ffe066' : cosmic ? '#9c8fff' : color;
    if (elite) {
      oval(c, -19, -4, 6, 8, '#a8ffcf', ink, 1.5);
      oval(c, 19, -4, 6, 8, '#a8ffcf', ink, 1.5);
    }
    celBox(c, -11, 9 + footL, 7, 10, 3.5, '#1e3c30', ink, false);
    celBox(c, 4, 9 + footR, 7, 10, 3.5, '#1e3c30', ink, false);
    poly(c, [[-17, 14], [-12, -3], [12, -3], [17, 14]], celGrad(c, 0, -3, 0, 14, dress), ink);
    poly(c, [[-8, -1], [0, 13], [8, -1]], '#b6f299');
    celOval(c, 0, -9, 14.2, 12.2, '#ffe4c4', ink);
    poly(c, [[-15, -10], [-18, 5], [-11, 2]], '#59b872', ink);
    poly(c, [[15, -10], [18, 5], [11, 2]], '#59b872', ink);
    oval(c, -5.5, -9, 3.1, 3.5, '#1d5940'); oval(c, 5.5, -9, 3.1, 3.5, '#1d5940');
    oval(c, -6.2, -10.3, 1.2, 1.2, '#fff'); oval(c, 4.8, -10.3, 1.2, 1.2, '#fff');
    oval(c, -8.5, -5.5, 2.2, 1.2, '#ff9ebb'); oval(c, 8.5, -5.5, 2.2, 1.2, '#ff9ebb');
    poly(c, [[-16, -13], [-10, -24], [0, -19], [10, -24], [16, -13], [8, -14], [0, -17], [-8, -14]], celGrad(c, 0, -24, 0, -13, crown), ink);
    celOval(c, 0, -22, 5.8, 5.8, '#ff8eb5', ink);
    oval(c, 0, -22, 2.5, 2.5, '#fff18f');
    box(c, 16, -9 - kick * 2, 3.6, 22, 1.5, '#6e4c36', ink);
    celOval(c, 17.8, -12 - kick * 2, 6.2, 6.2, '#ff9ec4', ink);
    oval(c, 17.8, -12 - kick * 2, 2.8, 2.8, '#fff18f');
  } else if (k === 6) {
    // ПАНДІ (Elite: Дракон-Майстер Панді)
    const dark = '#1d2b36', cream = '#fcf9ed';
    const jade = elite ? '#d63638' : gold ? '#d49a2a' : cosmic ? '#4d3a8f' : '#2b8a64';
    const trim = (elite || gold) ? '#ffe985' : cosmic ? '#9f8cff' : '#68d89b';
    const band = elite ? '#e63946' : gold ? '#ffae3d' : cosmic ? '#73f2ff' : '#35a674';
    celBox(c, -13, 8 + footL, 8.5, 11, 4, dark, ink, false);
    celBox(c, 4.5, 8 + footR, 8.5, 11, 4, dark, ink, false);
    oval(c, -8.8, 16.5 + footL, 3.2, 2, '#5a6e7d');
    oval(c, 8.8, 16.5 + footR, 3.2, 2, '#5a6e7d');
    celOval(c, 0, 6, 17.5, 13.5, jade, ink);
    oval(c, 0, 5.5, 11, 10.5, cream);
    poly(c, [[-8, -2], [0, 8], [-4, 12], [-13, 2]], trim);
    poly(c, [[8, -2], [0, 8], [4, 12], [13, 2]], trim);
    celBox(c, -16, 7, 32, 4.8, 2, '#f7c14d', ink, false);
    oval(c, 0, 9.4, 4.2, 3.4, elite ? '#ff6961' : cosmic ? '#7df7ff' : '#47f0a6', ink, 1.8);
    celOval(c, -16, 2 - stride * 1.5, 5.6, 6.6, dark, ink, false);
    celOval(c, 16, 2 + stride * 1.5, 5.6, 6.6, dark, ink, false);
    celOval(c, -15, -21, 7, 7, dark, ink, false);
    celOval(c, 15, -21, 7, 7, dark, ink, false);
    oval(c, -15, -21, 3.4, 3.4, '#415566');
    oval(c, 15, -21, 3.4, 3.4, '#415566');
    celOval(c, 0, -10, 19.8, 16.2, cream, ink);
    poly(c, [[-17, -18], [-27, -15 + stride * 1.5], [-24, -10 + stride * 1.5], [-16, -14]], band, ink);
    poly(c, [[-18, -17], [0, -21], [18, -17], [16, -13], [0, -16], [-16, -13]], celGrad(c, 0, -21, 0, -13, band), ink);
    oval(c, 0, -17, 4.2, 2.9, '#ffe375', ink, 1.7);
    c.save(); c.translate(-7.2, -10); c.rotate(-0.22); oval(c, 0, 0, 5.4, 6.4, dark); c.restore();
    c.save(); c.translate(7.2, -10); c.rotate(0.22); oval(c, 0, 0, 5.4, 6.4, dark); c.restore();
    oval(c, -6.8, -10.2, 3.2, 3.5, '#3b2416'); oval(c, 6.8, -10.2, 3.2, 3.5, '#3b2416');
    oval(c, -6.8, -10.2, 2.1, 2.4, '#111822'); oval(c, 6.8, -10.2, 2.1, 2.4, '#111822');
    oval(c, -7.8, -11.5, 1.3, 1.3, '#ffffff'); oval(c, 5.8, -11.5, 1.3, 1.3, '#ffffff');
    oval(c, -11.5, -5.2, 2.6, 1.4, '#ffa3b5'); oval(c, 11.5, -5.2, 2.6, 1.4, '#ffa3b5');
    poly(c, [[-3.2, -6.2], [3.2, -6.2], [0, -3.2]], dark);
    c.strokeStyle = dark; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, -3.2); c.lineTo(-2.8, -1.2); c.moveTo(0, -3.2); c.lineTo(2.8, -1.2); c.stroke();
    c.save();
    c.translate(18 + kick * 2.5, 0);
    c.rotate(kick * 0.35 - stride * 0.12);
    celBox(c, -2.5, -20, 5, 34, 2.2, (gold || elite) ? '#f0ba42' : '#4ba865', ink, false);
    box(c, -3, -11, 6, 2.5, 1, elite ? '#ff7d6b' : '#a8f29b');
    box(c, -3, 0, 6, 2.5, 1, elite ? '#ff7d6b' : '#a8f29b');
    poly(c, [[2, -18], [10, -23], [6, -15]], elite ? '#ffe169' : '#78e887', ink);
    poly(c, [[-2, -20], [-9, -25], [-5, -17]], elite ? '#ff9982' : '#a8f29b', ink);
    c.restore();
  } else if (k === 7) {
    // КОТИК: чорно-білий котик із білою маскою та зеленими очима (Elite: Кібер-Котик)
    const fur = '#1e2532', white = '#faf7f0', nose = '#f598aa';
    const collarCol = elite ? '#4ff7ff' : gold ? '#ffd35e' : cosmic ? '#9f7aff' : '#ff72a6';
    const tailWag = Math.sin(now * 7 + phase) * 2.5;
    poly(c, [[-12, 10], [-26, 6 + tailWag], [-30, -4 + tailWag], [-24, -7 + tailWag], [-20, 3 + tailWag * 0.5], [-10, 6]], fur, ink);
    oval(c, -26, -5 + tailWag, 3.6, 3.6, elite ? '#6efffa' : white);
    celOval(c, 0, 7, 16, 13, fur, ink);
    oval(c, 1, 8, 10, 9, white);
    celBox(c, -13, 8 + footL, 7, 10, 3.5, fur, ink, false);
    celBox(c, 7, 8 + footR, 7, 10, 3.5, fur, ink, false);
    oval(c, -9.5, 16 + footL, 3.1, 2.1, white); oval(c, 10.5, 16 + footR, 3.1, 2.1, white);
    if (outfit) {
      celBox(c, -12, 0.5, 24, 4.5, 2.2, collarCol, ink, false);
      oval(c, 0, 5.5, 3.5, 3.5, elite ? '#ff72c6' : '#ffe775', ink, 1.6);
    }
    poly(c, [[-17, -14], [-19, -32], [-5, -22]], fur, ink);
    poly(c, [[17, -14], [19, -32], [5, -22]], fur, ink);
    poly(c, [[-15, -16], [-16, -27], [-7, -20]], elite ? '#72f7ff' : white);
    poly(c, [[15, -16], [16, -27], [7, -20]], elite ? '#72f7ff' : white);
    celOval(c, 0, -11, 20.2, 17.2, fur, ink);
    poly(c, [[0, -18], [-12, -3], [12, -3]], white);
    oval(c, 0, -5, 12, 8.5, white);
    oval(c, -8, -12, 4, 4.2, '#499e6d', ink, 1.5); oval(c, 8, -12, 4, 4.2, '#499e6d', ink, 1.5);
    oval(c, -8, -12, 2.3, 2.7, '#111722'); oval(c, 8, -12, 2.3, 2.7, '#111722');
    oval(c, -9.2, -13.2, 1.2, 1.2, '#ffffff'); oval(c, 6.8, -13.2, 1.2, 1.2, '#ffffff');
    if (elite) {
      box(c, -14, -15.5, 12, 7, 2.5, 'rgba(92, 247, 255, 0.42)', '#4ff7ff', 1.6);
      box(c, 2, -15.5, 12, 7, 2.5, 'rgba(92, 247, 255, 0.42)', '#4ff7ff', 1.6);
      box(c, -2, -13, 4, 2, 1, '#4ff7ff');
    }
    poly(c, [[-3.2, -7], [3.2, -7], [0, -3.5]], nose);
    c.strokeStyle = '#d6778a'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, -3.5); c.lineTo(-2.5, -1.5); c.moveTo(0, -3.5); c.lineTo(2.5, -1.5); c.stroke();
  } else if (k === 8) {
    // КОАЛА (Elite: Самурай-Коала)
    const grey = '#9aa0a6', lightGrey = '#c2c8ce', dark = '#1b2026';
    const tailSway = Math.sin(now * 5 + phase) * 2.5;
    poly(c, [[-6, 11], [-18, 16 + tailSway], [-25, 19 + tailSway], [-23, 22 + tailSway], [-14, 18 + tailSway], [-4, 13]], dark, ink);
    celOval(c, -8.5, 14.5 + footL, 6.2, 4.6, dark, ink, false);
    celOval(c, 8.5, 14.5 + footR, 6.2, 4.6, dark, ink, false);
    celOval(c, 0, 5, 16.5, 13.5, grey, ink);
    oval(c, 0, 6, 11.5, 9.5, lightGrey);
    if (outfit) {
      poly(c, [[-12, -1], [12, -1], [9, 6], [-9, 6]], elite ? '#47b875' : gold ? '#ffd35c' : '#85e8d4', ink);
    }
    celOval(c, -16, 1 - stride * 1.6, 6.5, 4.5, grey, ink, false);
    celOval(c, 16 + kick * 2.5, 1 + stride * 1.6, 6.5, 4.5, grey, ink, false);
    oval(c, -20, 1 - stride * 1.6, 3.2, 2.8, dark);
    oval(c, 20 + kick * 2.5, 1 + stride * 1.6, 3.2, 2.8, dark);
    celOval(c, -17, -18, 9.6, 9.6, grey, ink);
    celOval(c, 17, -18, 9.6, 9.6, grey, ink);
    oval(c, -16.5, -18, 5.5, 5.5, lightGrey);
    oval(c, 16.5, -18, 5.5, 5.5, lightGrey);
    celOval(c, 0, -11, 14.8, 13.8, grey, ink);
    oval(c, 0, -8.5, 9.5, 8, lightGrey);
    oval(c, -6.5, -12, 2.2, 2.5, dark); oval(c, 6.5, -12, 2.2, 2.5, dark);
    oval(c, -7.1, -12.9, 0.9, 0.9, '#ffffff'); oval(c, 5.9, -12.9, 0.9, 0.9, '#ffffff');
    oval(c, 0, -9.5, 4.5, 4.3, dark);
    oval(c, -1.4, -10.8, 1.5, 1.2, '#99a8b8');
    c.strokeStyle = '#2a3038'; c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-7, -9); c.lineTo(-19, -11); c.moveTo(-7, -7); c.lineTo(-18, -5);
    c.moveTo(7, -9); c.lineTo(19, -11); c.moveTo(7, -7); c.lineTo(18, -5);
    c.stroke();
    if (elite) {
      poly(c, [[-22, -20], [0, -32], [22, -20], [10, -18], [-10, -18]], celGrad(c, 0, -32, 0, -18, '#e8be61'), ink, 2);
    }
  } else if (k === 9) {
    // ПІГВІ (Elite: Арктичний Капітан Пігві)
    const slate = '#3e3d42', cream = '#e7decb', lightCream = '#f7f1e3', beak = '#333136';
    celOval(c, -7.5, 15.5 + footL, 6.5, 4, beak, ink, false);
    celOval(c, 7.5, 15.5 + footR, 6.5, 4, beak, ink, false);
    c.save(); c.translate(-14, 1); c.rotate(0.45 + stride * 0.16);
    celOval(c, -4, 4, 4.8, 11, slate, ink, false);
    oval(c, -2.5, 5, 2.2, 8, cream);
    c.restore();
    c.save(); c.translate(14, 1); c.rotate(-0.45 - stride * 0.16 - kick * 0.3);
    celOval(c, 4, 4, 4.8, 11, slate, ink, false);
    oval(c, 2.5, 5, 2.2, 8, cream);
    c.restore();
    celOval(c, 0, 2, 16.5, 16.5, slate, ink);
    oval(c, 0, 4, 12.2, 13.5, cream);
    oval(c, 0, 5, 8.5, 10, lightCream);
    if (outfit) {
      celBox(c, -11, -3, 22, 4.5, 2.2, elite ? '#ff5768' : gold ? '#ffd35c' : '#6ce5ff', ink, false);
    }
    celOval(c, 0, -13, 13.8, 12.2, slate, ink);
    oval(c, -5.2, -10.5, 5.5, 6.2, cream);
    oval(c, 5.2, -10.5, 5.5, 6.2, cream);
    oval(c, 0, -6.5, 8.5, 6, cream);
    poly(c, [[-5, -22], [5, -22], [0, -13]], slate);
    oval(c, -6, -13, 2.5, 2.7, '#10141a'); oval(c, 6, -13, 2.5, 2.7, '#10141a');
    oval(c, -6.7, -14, 1, 1, '#ffffff'); oval(c, 5.3, -14, 1, 1, '#ffffff');
    if (elite) {
      celBox(c, -10, -22, 8.5, 5.2, 2.2, '#7ef7ff', ink, true, 1.5);
      celBox(c, 1.5, -22, 8.5, 5.2, 2.2, '#7ef7ff', ink, true, 1.5);
    }
    poly(c, [[-4.8, -10.5], [4.8, -10.5], [0, -3.5]], beak, '#1b1a1f');
    oval(c, -1.2, -8.8, 1.3, 0.8, '#6f6d78');
  } else if (k === 10) {
    // МИШКА (Elite: Зимова Фея Мишка)
    const fur = '#878380', lightFur = '#b2aeaa', nose = '#e5869b';
    const mint = elite ? '#96f7ff' : gold ? '#f4c85b' : cosmic ? '#8a7dff' : '#78cbb9';
    const mintDark = elite ? '#52b8db' : gold ? '#c9942a' : cosmic ? '#5848bf' : '#56a897';
    if (elite) {
      oval(c, -17, 1, 7, 9, 'rgba(180, 248, 255, 0.72)', '#6cc7e6', 1.5);
      oval(c, 17, 1, 7, 9, 'rgba(180, 248, 255, 0.72)', '#6cc7e6', 1.5);
    }
    const tailWag = Math.sin(now * 8 + phase) * 2.5;
    poly(c, [[-4, 10], [-14, 17 + tailWag], [-19, 14 + tailWag], [-12, 12 + tailWag], [-2, 8]], fur, ink);
    celBox(c, -9.5, 8 + footL, 5.5, 11, 2.8, fur, ink, false);
    celBox(c, 4, 8 + footR, 5.5, 11, 2.8, fur, ink, false);
    c.save(); c.translate(-12, 0); c.rotate(0.55 + stride * 0.2);
    celBox(c, -10, -2.5, 12, 5, 2.5, fur, ink, false);
    c.restore();
    c.save(); c.translate(12, 0); c.rotate(-0.55 - stride * 0.2 - kick * 0.35);
    celBox(c, -2, -2.5, 12, 5, 2.5, fur, ink, false);
    c.restore();
    poly(c, [[-8, -4], [8, -4], [17, 11], [10, 13], [4, 11], [0, 13.5], [-4, 11], [-10, 13], [-17, 11]], celGrad(c, 0, -4, 0, 13.5, mint), ink);
    poly(c, [[-9, 3], [9, 3], [14, 11], [-14, 11]], mintDark);
    poly(c, [[-6, 3], [-2, 3], [-4, 12], [-9, 11]], mint);
    poly(c, [[2, 3], [6, 3], [9, 11], [4, 12]], mint);
    oval(c, -6, -3.2, 3.2, 2.2, '#f5fbff', '#b2d4d9', 1.4);
    oval(c, 0, -2.5, 3.5, 2.4, '#ffffff', '#b2d4d9', 1.4);
    oval(c, 6, -3.2, 3.2, 2.2, '#f5fbff', '#b2d4d9', 1.4);
    celOval(c, -15.5, -21, 9.2, 9.2, fur, ink);
    celOval(c, 15.5, -21, 9.2, 9.2, fur, ink);
    oval(c, -15, -21, 5.6, 5.6, mint);
    oval(c, 15, -21, 5.6, 5.6, mint);
    celOval(c, 0, -12, 13.8, 12.8, fur, ink);
    oval(c, 0, -9.5, 8.5, 7.5, lightFur);
    oval(c, -5.8, -14, 2.2, 2.5, '#1d1c1e'); oval(c, 5.8, -14, 2.2, 2.5, '#1d1c1e');
    oval(c, -6.5, -14.9, 0.9, 0.9, '#ffffff'); oval(c, 5.1, -14.9, 0.9, 0.9, '#ffffff');
    oval(c, 0, -9.5, 3.7, 4.5, nose, '#9c4e61', 1.5);
    oval(c, -1, -10.8, 1.2, 1.4, '#ffc4d2');
    c.strokeStyle = '#ece6da'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-6, -9); c.lineTo(-13, -7.5); c.moveTo(6, -9); c.lineTo(13, -7.5); c.stroke();
    if (elite) {
      box(c, 17, -11, 2.5, 16, 1, '#fff3b8', ink, 1.2);
      star(c, 18.2, -13, 5.2, '#ffe975', ink);
    }
  }

  // Речі з Гардеробу (поверх скіна, з прив'язкою до пропорцій конкретного героя!)
  if (gear) drawWearableGearFront(c, k, gear, footL, footR, stride, now);

  // Тематична корона / діадема для скінів (якщо не одягнений інший головний убір)
  if (!(gear && gear.hat)) {
    if (gold) {
      poly(c, [[-7, -25.5], [-4, -32], [0, -28], [4, -32], [7, -25.5]], celGrad(c, 0, -32, 0, -25, '#ffe670'), ink, 1.8);
      star(c, 0, -27.5, 2.6, '#fffbe0');
    } else if (cosmic) {
      poly(c, [[-8, -25.5], [-4.5, -33], [0, -28.5], [4.5, -33], [8, -25.5]], celGrad(c, 0, -33, 0, -25, '#a88cff'), ink, 1.8);
      star(c, 0, -28, 3.2, '#8ef7ff');
    } else if (elite && k !== 8) {
      poly(c, [[-8.5, -25.5], [-5, -34], [0, -28.5], [5, -34], [8.5, -25.5]], celGrad(c, 0, -34, 0, -25, '#7dfcff'), ink, 1.8);
      star(c, 0, -28.5, 3.6, '#ffe975');
    }
  }

  // Спалах при отриманні шкоди
  if (hurt > 0.01) {
    oval(c, 0, -3, 22, 24, 'rgba(255, 255, 255, ' + Math.min(0.68, hurt * 3.5) + ')');
  }
  c.restore();
}

// УНІКАЛЬНІ ФОРМИ СНАРЯДІВ І ТРЕЙЛИ ЗА СНАРЯДАМИ
function drawShot(c, shot) {
  const k = shot.owner ? shot.owner.kind : 0;
  const col = shot.color || heroes[k].color;
  const angle = Math.atan2(shot.dy, shot.dx);

  // Трейл за снарядом
  if (shot.trail && shot.trail.length > 1) {
    c.save();
    for (let i = 0; i < shot.trail.length - 1; i++) {
      const pt = shot.trail[i];
      const frac = (i + 1) / shot.trail.length;
      c.globalAlpha = frac * 0.36;
      oval(c, pt.x, pt.y, (shot.radius || 5) * frac * 0.85, (shot.radius || 5) * frac * 0.85, col);
    }
    c.restore();
  }

  c.save();
  c.translate(shot.x, shot.y);
  c.rotate(angle);
  if (k === 0) {
    poly(c, [[-8, -4.5], [9, 0], [-8, 4.5], [-3, 0]], celGrad(c, -8, -4, 9, 4, col), '#143842', 1.8);
  } else if (k === 1) {
    oval(c, -3, 0, 6.5, 3.4, '#ff7738');
    celOval(c, 1, 0, 4.8, 4.8, '#ffe382', '#522914', true, 1.8);
  } else if (k === 2) {
    c.rotate(performance.now() * 0.012);
    star(c, 0, 0, 8, '#e2b5ff', '#452275');
    oval(c, 0, 0, 3, 3, '#fff6b8');
  } else if (k === 3) {
    poly(c, [[-8, 0], [-1, -5], [9.5, 0], [-1, 5]], '#8ce7ff', '#1b4f78', 1.8);
    poly(c, [[-4, 0], [5.5, 0], [0, -2.2]], '#ffffff');
  } else if (k === 4) {
    celOval(c, 0, 0, 8.2, 8.2, '#ff9c6e', '#591f1a', true, 1.8);
    star(c, 0, 0, 6.5, '#fff085');
  } else if (k === 5) {
    celOval(c, 0, 0, 9.2, 6.2, '#9ef285', '#1d573a', true, 1.8);
    oval(c, 1, 0, 4.5, 2.5, '#e8ffcf');
  } else if (k === 6) {
    celBox(c, -7, -3.2, 14, 6.4, 2.6, '#5cd678', '#1c4f32', true, 1.8);
    box(c, -1, -3.5, 2.5, 7, 1, '#c8ff9e');
  } else if (k === 7) {
    celOval(c, 0, 0, 6.5, 5.8, '#ff9ec4', '#3d1d33', true, 1.8);
    oval(c, -1, 0, 3, 2.5, '#fff0f6');
    oval(c, 3.5, -2.8, 1.6, 1.6, '#fff0f6');
    oval(c, 4.5, 0, 1.6, 1.6, '#fff0f6');
    oval(c, 3.5, 2.8, 1.6, 1.6, '#fff0f6');
  } else if (k === 8) {
    c.rotate(performance.now() * 0.015);
    celOval(c, 0, 0, 8.8, 5.2, '#78d4a3', '#1c4d3a', true, 1.8);
    box(c, -6, -0.8, 12, 1.6, 1, '#d8ffea');
  } else if (k === 9) {
    celOval(c, 0, 0, 6.8, 6.8, '#e8f8ff', '#2a6f9e', true, 1.8);
    oval(c, -2, -2, 2.2, 2.2, '#ffffff');
    star(c, 2, 1, 3, '#9be0ff');
  } else if (k === 10) {
    c.rotate(performance.now() * 0.014);
    star(c, 0, 0, 7.5, '#7be6cc', '#1f524a');
    oval(c, 0, 0, 2.8, 2.8, '#ffe0eb');
  } else {
    celOval(c, 0, 0, 5.5, 5.5, col, INK);
  }
  c.restore();
}

function banner(c, x, y, kind = 0, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  box(c, -2, -32, 4.2, 34, 2, '#333c55', INK, 1.5);
  poly(c, [[1, -31], [25, -29], [19, -21], [26, -16], [1, -18]], flagColors[kind][0], INK, 1.5);
  poly(c, [[1, -23], [21, -22], [24, -18], [1, -20]], flagColors[kind][1]);
  c.restore();
}

// ЗЕМЛЯ Й ВОДА (без стін, бо стіни тепер рендеряться через Y-sorting!)
function terrain(c, m) {
  const d = maps[m];
  c.fillStyle = d.floor;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ffffff18'; c.lineWidth = 2;
  for (let x = 22; x < W; x += 46) for (let y = 16; y < H; y += 46) {
    const jitter = (x * 13 + y * 7) % 13;
    box(c, x + jitter, y + (jitter % 5), 21, 12, 4, '#ffffff0d');
    if ((x + y) % 4 === 0) oval(c, x + 31, y + 23, 3, 1.5, '#182e3a1e');
  }
  c.beginPath(); c.roundRect(18, 18, W - 36, H - 36, 24); c.stroke();
  for (let i = 0; i < 240; i++) {
    const x = (i * 79 + 17) % W, y = (i * i * 13 + i * 71) % H;
    oval(c, x, y, 2 + i % 5, 1.4, i % 2 ? '#fff6d433' : '#34384a22');
  }
  c.strokeStyle = '#fffaf018'; c.lineWidth = 18;
  c.beginPath(); c.moveTo(76, 270); c.bezierCurveTo(260, 125, 625, 395, 850, 270); c.stroke();
  if (m === 1) {
    for (const y of [238, 408]) for (let x = 372; x < 545; x += 13) box(c, x, y, 12, y === 238 ? 58 : 20, 2, '#b77b55');
  }

  const waterCols = m === 1 ? ['#d95338', '#ff9b52'] : m === 2 || m === 4 ? ['#51428f', '#8e7dff'] : ['#237a9c', '#5ce1e6'];
  for (const [wx, wy, ww, wh] of (d.water || [])) {
    box(c, wx - 4, wy - 3, ww + 8, wh + 8, 18, '#13283d4a');
    box(c, wx, wy, ww, wh, 16, waterCols[0], '#182b42', 2);
    box(c, wx + 4, wy + 5, ww - 8, wh - 11, 13, waterCols[1]);
  }
  for (let i = 0; i < 26; i++) {
    let x = i * 77 % W, y = i % 2 ? H - 8 : 11;
    if (m === 0) poly(c, [[x, y], [x - 4, y - 7], [x - 1, y - 13], [x + 2, y - 6], [x + 7, y - 12], [x + 4, y]], '#e78075');
    if (m === 2) { oval(c, x, y, 7, 4, '#df92ca'); oval(c, x + 9, y - 5, 2, 2, '#ffe48b'); }
  }
}

// ЖИВА АНІМАЦІЯ ВОДИ / ЛАВИ / СТАВКІВ
function drawWaterAnim(c, waterList, m, clock = 0) {
  if (!waterList || !waterList.length) return;
  const rippleCol = m === 1 ? 'rgba(255, 232, 130, 0.45)' : 'rgba(255, 255, 255, 0.42)';
  c.save();
  for (const [wx, wy, ww, wh] of waterList) {
    const wave = Math.sin(clock * 2.6 + wx * 0.05) * 4;
    const wave2 = Math.cos(clock * 2.1 + wy * 0.06) * 3.5;
    oval(c, wx + ww * 0.34 + wave, wy + wh * 0.36, ww * 0.17, 3.2, rippleCol);
    oval(c, wx + ww * 0.66 - wave2, wy + wh * 0.64, ww * 0.13, 2.6, rippleCol);
    // Світлові бульбашки
    const bx = wx + 14 + ((clock * 14 + wx) % Math.max(10, ww - 28));
    const by = wy + wh * 0.5 + Math.sin(clock * 4 + wx) * (wh * 0.22);
    oval(c, bx, by, 2.2, 2.2, m === 1 ? '#fff49c88' : '#ffffff77');
  }
  c.restore();
}

// 2.5D СТІНИ (тіні окремо + текстурований фасад і світлий дах для Y-sorting)
function drawBlockShadow(c, block) {
  const [x, y, w, h] = block;
  box(c, x + 5, y + 8, w + 2, h + 3, 12, '#14253b4f');
}

function drawBlock25D(c, block, m) {
  const [x, y, w, h] = block;
  const d = maps[m];
  const depth = 13;
  const topY = y - depth;
  const roofH = Math.max(14, h - 2);
  const frontTop = topY + roofH;
  const frontH = Math.max(12, y + h - frontTop);

  c.save();
  c.lineJoin = 'round';
  // Передній об'ємний фасад (темніший під біом)
  const frontColor = m === 1 ? '#87433f' : m === 2 ? '#4d3c6d' : m === 3 ? '#465d73' : m === 4 ? '#524069' : m === 5 ? '#3d6952' : d.shade;
  celBox(c, x, frontTop - 6, w, frontH + 6, 9, frontColor, INK, false, 2.2);

  // Текстура фасаду під кожен біом
  c.strokeStyle = '#0e1a2c38';
  c.lineWidth = 1.6;
  for (let bx = x + 14; bx < x + w - 8; bx += 22) {
    c.beginPath();
    c.moveTo(bx, frontTop + 1);
    c.lineTo(bx, y + h - 2);
    c.stroke();
  }
  if (m === 1) {
    // Шари каньйону
    box(c, x + 4, frontTop + 3, w - 8, 3, 1.5, '#f2aa6b44');
  } else if (m === 3) {
    // Заклепки металевого порту
    for (let bx = x + 9; bx < x + w - 6; bx += 18) oval(c, bx, y + h - 6, 1.8, 1.8, '#b8d7e888');
  } else if (m === 2 || m === 4) {
    // Магічні кристали/руни
    for (let bx = x + 14; bx < x + w - 10; bx += 26) star(c, bx, y + h - 7, 3.4, m === 2 ? '#ffe594aa' : '#a9f3ffaa');
  }

  // Світла верхня грань (дах)
  const roofCol = m === 1 ? '#e28f64' : d.wall;
  celBox(c, x, topY, w, roofH, 10, roofCol, INK, true, 2.2);
  box(c, x + 8, topY + 4, Math.max(4, w - 16), 3.2, 2, '#ffffff4d');

  // Декор на даху
  for (let i = 14; i < w - 10; i += 24) {
    if (m === 1) {
      poly(c, [[x + i, topY + 3], [x + i + 12, topY + 3], [x + i + 5, topY + 11]], '#ffd29e70');
    } else if (m === 2) {
      oval(c, x + i, topY + 10, 5.5, 4.2, '#d5a8df');
      oval(c, x + i - 1, topY + 8.5, 2, 1.5, '#fff0c2');
    } else if (m === 0 || m === 5) {
      poly(c, [[x + i, topY + 10], [x + i - 5, topY + 3], [x + i, topY + 6], [x + i + 4, topY + 1], [x + i + 5, topY + 8]], '#5aa67e');
    }
  }
  c.restore();
}

function drawJumpPads(c, pads, clock = 0) {
  for (const [px, py, dx, dy] of (pads || [])) {
    c.save();
    c.translate(px, py);
    box(c, -18, -15, 36, 32, 9, '#11203666');
    celBox(c, -18, -16, 36, 30, 9, '#2b4463', INK, false, 2.2);
    box(c, -14, -12, 28, 22, 7, '#456f9c', '#8dc4f5', 1.6);
    const pulse = 1 + Math.sin(clock * 5) * 0.09;
    c.scale(pulse, pulse);
    c.rotate(Math.atan2(dy, dx));
    poly(c, [[-7, -8], [10, 0], [-7, 8], [-3, 0]], '#ffe169', '#2b3d54', 1.8);
    c.restore();
  }
}

// 2.5D ЯЩИКИ ТА БОЧКИ
function drawCrate(c, cr) {
  const { x, y, kind, hp, max } = cr;
  c.save();
  c.lineJoin = 'round';
  if (kind === 'barrel') {
    oval(c, x + 2, y + 13, 17, 6.5, '#1420335c');
    // Передня бокова частина 2.5D бочки
    celOval(c, x, y + 1, 15.5, 16, '#b83737', INK, false, 2.2);
    // Золоті обручі
    box(c, x - 14.5, y - 3, 29, 4.5, 2, '#ffd269', INK, 1.5);
    box(c, x - 14.5, y + 5, 29, 4.5, 2, '#ffd269', INK, 1.5);
    // Світла верхня кришка бочки
    celOval(c, x, y - 9, 13.5, 6.5, '#de5454', INK, true, 2);
    star(c, x, y - 9, 4.8, '#ffe885');
  } else {
    box(c, x - 14, y - 8, 30, 26, 6, '#1420335c');
    // Передня стінка ящика
    celBox(c, x - 15, y - 8, 30, 22, 5, '#8f552b', INK, false, 2.2);
    // Перехресні дошки спереду
    poly(c, [[x - 12, y - 5], [x + 12, y + 11], [x + 9, y + 13], [x - 13, y - 2]], '#6b3d1d');
    // Верхня кришка 2.5D ящика
    celBox(c, x - 15, y - 18, 30, 14, 5, '#d49052', INK, true, 2.2);
    star(c, x, y - 11, 5.5, '#7affea', '#1b575c');
  }
  if (hp < max) {
    box(c, x - 15, y - 27, 30, 5.5, 2.5, '#192536');
    box(c, x - 13.5, y - 25.5, Math.max(2, 27 * (hp / max)), 2.5, 1.2, '#ffcf66');
  }
  c.restore();
}

function mapPreview(c, map) {
  const d = maps[map];
  c.fillStyle = d.sky; c.fillRect(0, 0, 180, 88);
  oval(c, 137, 22, 13, 13, map === 2 ? '#fff6bd' : '#ffedac');
  if (map === 0) {
    poly(c, [[0, 50], [38, 33], [63, 43], [96, 29], [120, 40], [180, 32], [180, 88], [0, 88]], '#438f82');
    poly(c, [[0, 55], [63, 46], [102, 53], [180, 42], [180, 88], [0, 88]], '#4ad3bd');
    poly(c, [[0, 76], [53, 59], [86, 65], [132, 63], [180, 54], [180, 88], [0, 88]], '#ffe1a0');
    for (const x of [24, 39, 48]) poly(c, [[x, 69], [x - 6, 54], [x - 2, 46], [x + 6, 52], [x + 7, 66]], '#47cabb', '#247c83', 1.4);
  } else if (map === 1) {
    poly(c, [[0, 39], [36, 23], [63, 24], [72, 48], [110, 41], [132, 14], [165, 16], [180, 28], [180, 88], [0, 88]], '#ce8065');
    poly(c, [[0, 62], [36, 39], [60, 41], [73, 61], [111, 65], [143, 30], [180, 34], [180, 88], [0, 88]], '#995465');
    poly(c, [[44, 88], [67, 54], [96, 51], [139, 88]], '#583e58');
    for (let i = 0; i < 10; i++) box(c, 50 + i * 7, 58 + Math.sin(i / 3) * 3, 7, 5, 1, '#ffca82');
  } else if (map === 2) {
    poly(c, [[0, 61], [32, 36], [63, 54], [105, 31], [143, 54], [180, 36], [180, 88], [0, 88]], '#65558e');
    for (const [x, y, r] of [[20, 68, 14], [50, 75, 19], [123, 65, 12], [149, 80, 18]]) {
      box(c, x - 2, y, 4, 13, 2, '#f8cfdd'); oval(c, x, y, r, r * .43, '#e49dc4'); oval(c, x - 3, y - 1, 3, 2, '#fff1bf');
    }
    for (let i = 0; i < 14; i++) oval(c, 7 + i * 13, 34 + (i * 23) % 45, 1.7, 1.7, '#fff7aa');
  } else {
    poly(c, [[0, 60], [38, 33], [68, 52], [102, 23], [130, 51], [180, 30], [180, 88], [0, 88]], d.mount);
    for (let i = 0; i < 7; i++) box(c, 12 + i * 25, 55 + (i % 3) * 7, 15, 16, 3, d.wall);
  }
  const patches = brushLayouts[map] || [];
  for (let i = 0; i < Math.min(4, patches.length); i++) {
    const p = patches[i], x = p[0] / W * 180, y = 56 + (p[1] / H) * 22;
    oval(c, x, y, 10, 4, '#2d7454'); oval(c, x, y - 2, 7, 3, '#98e8a3');
  }
}

function zombieSprite(c, z) {
  const step = Math.sin((z.walkPhase || 0)) * 2.5;
  c.save(); c.translate(z.x, z.y - Math.abs(step) * 0.5); c.scale(Math.cos(z.heading) < 0 ? -1 : 1, 1);
  oval(c, 0, 14, 15, 5, '#19253655');
  celBox(c, -9, 8 + step, 6, 8, 2, '#33374b', INK, false, 1.8);
  celBox(c, 3, 8 - step, 7, 8, 2, '#33374b', INK, false, 1.8);
  celBox(c, -10, -2, 22, 15, 4, '#60537a', INK, false, 2);
  celBox(c, 5, 1, z.windup > 0 ? 18 : 13, 5, 2, '#a3cf79', INK, false, 1.6);
  celBox(c, -10, -18, 21, 19, 5, '#365849', INK, false, 2);
  celBox(c, -9, -17, 19, 16, 4, '#accf80', null, true);
  box(c, -8, -18, 15, 4, 2, '#626878');
  box(c, -3, -11, 4, 4, 1, '#fff4ba'); box(c, 5, -10, 4, 4, 1, '#ffdb8f');
  box(c, 1, -4, 7, 2, 1, '#405044');
  c.restore();
}

// 2.5D КУЩІ (тінь + основа + верхня об'ємна крона для Y-sorting)
function drawBrushShadow(c, p, map) {
  const [x, y, w, h] = p;
  const palette = brushColors[map] || brushColors[5];
  box(c, x + 2, y + 6, w, h - 3, 14, '#132d274d');
  box(c, x, y + 2, w, h - 4, 14, palette[0], '#16362c66', 1.6);
}

function drawBrush25D(c, p, map, isOwn = false, clock = 0) {
  const [x, y, w, h] = p;
  const palette = brushColors[map] || brushColors[5];
  const waves = Math.sin(clock * 1.6 + x * 0.11) * 1.4;
  c.save();
  c.globalAlpha = isOwn ? 0.34 : 0.94;
  // Темна нижня основа куща (передній зріз 2.5D)
  box(c, x, y + h - 18, w, 16, 10, tintHex(palette[0], -18), '#16362c99', 1.6);
  // Об'ємна світла верхня крона
  box(c, x + 2, y - 5, w - 4, h - 8, 13, palette[0], '#16362c88', 1.6);
  const count = Math.max(5, Math.floor(w / 16));
  for (let i = 0; i < count; i++) {
    const px = x + 12 + (i * 19) % Math.max(10, w - 22);
    const py = y + 4 + (i * 13) % Math.max(10, h - 18);
    oval(c, px, py + waves, 10 + (i % 2) * 2.5, 6.8, palette[1], '#1a4a3866', 1.2);
    poly(c, [[px - 5, py + waves + 1], [px, py - 8 + waves], [px + 5, py + waves + 1]], i % 3 ? '#b5ee8b' : '#dcf8ad');
  }
  if (p.length === 5) {
    for (let i = 0; i < 4; i++) star(c, x + 18 + i * 31, y + 10 + (i % 2) * 22, 3.4, '#f6ffb5');
  }
  c.restore();
}

function drawBrush(c, patches, layer, map, playerPatches = [], clock = 0) {
  for (const p of patches) {
    if (!layer) drawBrushShadow(c, p, map);
    else drawBrush25D(c, p, map, playerPatches.includes(p), clock);
  }
}
