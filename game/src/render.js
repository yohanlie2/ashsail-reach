// Ashsail Reach renderer: ash desert, lava river, oasis town, sail cart,
// shrines, HUD, minimap and the full chart. Canvas 2D, no image files.

import { WORLD, LANDMARKS, SHRINES, NPCS, SHARDS, ROADS, lavaCenterX, scatter, dist } from './world.js';
import { formatClock, scoreOf } from './quests.js';

export const VIEW = { w: 1280, h: 720 };

const rocks = scatter(1234567, 420);
const tufts = scatter(987654, 520);
const palms = scatter(555111, 46).map(p => ({
  x: 760 + (p.x / WORLD.w - 0.5) * 620,
  y: 1980 + (p.y / WORLD.h - 0.5) * 470,
  s: p.s, r: p.r,
}));

const PAL = {
  ash: '#4a4038', ashDark: '#3b332c', dune: '#c99e67', duneLight: '#e3bc82',
  salt: '#e8e3d5', oasis: '#5d8a4a', water: '#2a9d8f', waterDeep: '#1d7268',
  volcano: '#33261f', canyon: '#8a5636', lava: '#ff6b1a', lavaHot: '#ffd23f',
  road: '#d9c49a', ink: '#1c1712', cream: '#f6ead2', rust: '#e4572e', teal: '#2a9d8f',
};

function ellipsePath(c, x, y, rx, ry) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawTerrain(c, cam) {
  c.fillStyle = PAL.ash; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const X = x => x - cam.x, Y = y => y - cam.y;
  // ash mottling
  c.fillStyle = PAL.ashDark;
  for (const r of rocks) {
    const x = X(r.x), y = Y(r.y);
    if (x < -60 || y < -60 || x > VIEW.w + 60 || y > VIEW.h + 60) continue;
    c.beginPath(); c.ellipse(x, y, 34 * r.s, 15 * r.s, r.r, 0, Math.PI * 2); c.fill();
  }
  // dune field
  ellipsePath(c, X(1500), Y(1900), 700, 430); c.fillStyle = PAL.dune; c.fill();
  c.strokeStyle = 'rgba(246,234,210,0.35)'; c.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    const yy = Y(1620 + i * 72);
    c.moveTo(X(880), yy);
    c.bezierCurveTo(X(1250), yy - 46, X(1700), yy + 46, X(2140), yy - 20);
    c.stroke();
  }
  // salt flats
  ellipsePath(c, X(1180), Y(420), 430, 250); c.fillStyle = PAL.salt; c.fill();
  c.strokeStyle = 'rgba(120,110,90,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath();
    c.moveTo(X(800 + i * 110), Y(230)); c.lineTo(X(880 + i * 100), Y(610)); c.stroke();
  }
  // canyon
  ellipsePath(c, X(3350), Y(2220), 360, 300); c.fillStyle = PAL.canyon; c.fill();
  c.strokeStyle = 'rgba(60,32,18,0.55)'; c.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(X(3060), Y(2020 + i * 120));
    c.bezierCurveTo(X(3260), Y(1960 + i * 130), X(3440), Y(2140 + i * 110), X(3660), Y(2060 + i * 120));
    c.stroke();
  }
  // volcano cone
  ellipsePath(c, X(3050), Y(560), 470, 350); c.fillStyle = PAL.volcano; c.fill();
  ellipsePath(c, X(3050), Y(520), 300, 215); c.fillStyle = '#463227'; c.fill();
  ellipsePath(c, X(3050), Y(480), 150, 100); c.fillStyle = '#5a4030'; c.fill();
  ellipsePath(c, X(3050), Y(455), 74, 44); c.fillStyle = PAL.lava; c.fill();
  ellipsePath(c, X(3050), Y(455), 40, 23); c.fillStyle = PAL.lavaHot; c.fill();
  // lava river
  c.lineCap = 'round';
  for (const [width, color] of [[118, '#7a2d10'], [92, PAL.lava], [44, PAL.lavaHot]]) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath();
    for (let y = 620; y <= WORLD.h + 80; y += 60) {
      const x = X(lavaCenterX(y)), yy = Y(y);
      if (y === 620) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke();
  }
  // oasis
  ellipsePath(c, X(760), Y(1980), 330, 250); c.fillStyle = PAL.oasis; c.fill();
  ellipsePath(c, X(760), Y(2000), 178, 112); c.fillStyle = PAL.water; c.fill();
  ellipsePath(c, X(730), Y(1984), 110, 62); c.fillStyle = PAL.waterDeep; c.fill();
  c.strokeStyle = 'rgba(246,234,210,0.7)'; c.lineWidth = 3;
  ellipsePath(c, X(760), Y(2000), 178, 112); c.stroke();
  // wind roads
  c.strokeStyle = 'rgba(217,196,154,0.75)'; c.lineWidth = 17; c.lineJoin = 'round';
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i === 0 ? c.moveTo(X(x), Y(y)) : c.lineTo(X(x), Y(y)));
    c.stroke();
  }
  c.strokeStyle = 'rgba(120,90,55,0.5)'; c.lineWidth = 2; c.setLineDash([14, 16]);
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i === 0 ? c.moveTo(X(x), Y(y)) : c.lineTo(X(x), Y(y)));
    c.stroke();
  }
  c.setLineDash([]);
  // dry tufts and rocks
  for (const t of tufts) {
    const x = X(t.x), y = Y(t.y);
    if (x < -30 || y < -30 || x > VIEW.w + 30 || y > VIEW.h + 30) continue;
    c.strokeStyle = 'rgba(201,158,103,0.8)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x - 5 * t.s, y - 13 * t.s);
    c.moveTo(x, y); c.lineTo(x + 1, y - 16 * t.s);
    c.moveTo(x, y); c.lineTo(x + 6 * t.s, y - 12 * t.s);
    c.stroke();
  }
  for (const r of rocks) {
    const x = X(r.x * 0.97 + 40), y = Y(r.y * 0.97 + 30);
    if (x < -40 || y < -40 || x > VIEW.w + 40 || y > VIEW.h + 40) continue;
    c.fillStyle = '#2e2721';
    c.beginPath();
    c.moveTo(x - 13 * r.s, y + 6 * r.s); c.lineTo(x - 4 * r.s, y - 12 * r.s);
    c.lineTo(x + 10 * r.s, y - 7 * r.s); c.lineTo(x + 14 * r.s, y + 7 * r.s);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(246,234,210,0.18)';
    c.beginPath(); c.moveTo(x - 4 * r.s, y - 12 * r.s); c.lineTo(x + 10 * r.s, y - 7 * r.s);
    c.lineTo(x + 2 * r.s, y + 2 * r.s); c.closePath(); c.fill();
  }
}

function house(c, x, y, s, roof) {
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.ellipse(x + 6, y + 26 * s, 44 * s, 12 * s, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8d9b8'; c.fillRect(x - 34 * s, y - 8 * s, 68 * s, 36 * s);
  c.fillStyle = roof;
  c.beginPath();
  c.moveTo(x - 44 * s, y - 6 * s); c.lineTo(x, y - 42 * s); c.lineTo(x + 44 * s, y - 6 * s);
  c.closePath(); c.fill();
  c.fillStyle = '#5a3a22'; c.fillRect(x - 8 * s, y + 4 * s, 16 * s, 24 * s);
  c.fillStyle = '#ffd23f'; c.fillRect(x + 16 * s, y + 2 * s, 11 * s, 11 * s);
  c.fillRect(x - 27 * s, y + 2 * s, 11 * s, 11 * s);
}

function palm(c, x, y, s, lean, t) {
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 7 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y);
  c.quadraticCurveTo(x + lean * 14 * s, y - 34 * s, x + lean * 30 * s, y - 62 * s); c.stroke();
  const tx = x + lean * 30 * s, ty = y - 62 * s;
  c.strokeStyle = '#3f7d3a'; c.lineWidth = 5 * s;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.sin(t * 1.4 + x) * 0.05;
    c.beginPath(); c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * 30 * s, ty + Math.sin(a) * 16 * s - 12 * s,
      tx + Math.cos(a) * 48 * s, ty + Math.sin(a) * 26 * s + 8 * s);
    c.stroke();
  }
}

function drawLandmarks(c, cam, t) {
  const X = x => x - cam.x, Y = y => y - cam.y;
  // oasis town
  house(c, X(620), Y(1840), 1.15, PAL.rust);
  house(c, X(920), Y(1860), 1.0, PAL.teal);
  house(c, X(580), Y(2140), 0.95, '#9b5de5');
  house(c, X(960), Y(2160), 1.1, '#c75146');
  house(c, X(760), Y(1760), 1.3, '#b23a48');
  for (const p of palms) {
    const x = X(p.x), y = Y(p.y);
    if (x < -80 || y < -100 || x > VIEW.w + 80 || y > VIEW.h + 80) continue;
    if (Math.hypot(p.x - 760, p.y - 2000) < 205) continue;
    palm(c, x, y, p.s, Math.sin(p.r), t);
  }
  // buried temple: stepped pyramid half sunk in ash
  const tx = X(1420), ty = Y(1420);
  for (let i = 0; i < 4; i++) {
    const w = 300 - i * 62, h = 120 - i * 22;
    c.fillStyle = ['#8a6f4d', '#9a7d55', '#aa8b60', '#baa06e'][i];
    c.fillRect(tx - w / 2, ty - h + i * 4, w, h);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(tx - w / 2, ty - 14 + i * 4, w, 14);
  }
  c.fillStyle = PAL.ink; c.fillRect(tx - 22, ty - 78, 44, 78);
  c.fillStyle = PAL.lavaHot; c.beginPath(); c.arc(tx, ty - 96, 13, 0, Math.PI * 2); c.fill();
  // obsidian spires
  for (const [dx, dy, h] of [[-150, 40, 210], [-60, -30, 300], [50, 20, 250], [140, 70, 170], [0, 110, 140]]) {
    const x = X(1980 + dx), y = Y(820 + dy);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath(); c.ellipse(x + 26, y + 8, 52, 13, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#191420';
    c.beginPath(); c.moveTo(x - 34, y); c.lineTo(x, y - h); c.lineTo(x + 34, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(155,93,229,0.4)';
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + 34, y); c.lineTo(x + 6, y); c.closePath(); c.fill();
  }
  // ember falls: cliff with lava curtain
  const fx = X(2720), fy = Y(1560);
  c.fillStyle = '#4a3226'; c.fillRect(fx - 190, fy - 210, 380, 230);
  c.fillStyle = '#5d4030'; c.fillRect(fx - 190, fy - 210, 380, 34);
  for (let i = 0; i < 5; i++) {
    const lx = fx - 130 + i * 62;
    const grad = c.createLinearGradient(0, fy - 190, 0, fy + 30);
    grad.addColorStop(0, PAL.lavaHot); grad.addColorStop(1, PAL.lava);
    c.fillStyle = grad;
    c.fillRect(lx, fy - 190, 26 + Math.sin(t * 3 + i) * 4, 220);
  }
  ellipsePath(c, fx, fy + 42, 210, 44); c.fillStyle = PAL.lava; c.fill();
  ellipsePath(c, fx, fy + 42, 130, 26); c.fillStyle = PAL.lavaHot; c.fill();
  // beached ark
  const ax = X(430), ay = Y(760);
  c.save(); c.translate(ax, ay); c.rotate(-0.16);
  c.fillStyle = '#6b4a2a';
  c.beginPath();
  c.moveTo(-190, 40); c.quadraticCurveTo(0, 110, 200, 30); c.lineTo(160, -34);
  c.lineTo(-150, -34); c.closePath(); c.fill();
  c.fillStyle = '#7d5836'; c.fillRect(-150, -86, 300, 54);
  c.strokeStyle = '#4a3220'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(10, -86); c.lineTo(10, -250); c.stroke();
  c.fillStyle = 'rgba(246,234,210,0.92)';
  c.beginPath(); c.moveTo(14, -248); c.quadraticCurveTo(120, -190, 16, -110); c.closePath(); c.fill();
  c.fillStyle = PAL.rust;
  c.beginPath(); c.moveTo(10, -250); c.lineTo(74, -238); c.lineTo(10, -224); c.closePath(); c.fill();
  c.restore();
  // volcano smoke
  for (let i = 0; i < 7; i++) {
    const ph = (t * 0.12 + i / 7) % 1;
    const x = X(3050) + ph * 190, y = Y(430) - ph * 210;
    c.fillStyle = `rgba(60,52,48,${0.4 * (1 - ph)})`;
    c.beginPath(); c.arc(x, y, 26 + ph * 66, 0, Math.PI * 2); c.fill();
  }
}

function drawShrine(c, x, y, raised, t, isObjective) {
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.beginPath(); c.ellipse(x + 8, y + 10, 46, 14, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#d9c49a'; c.fillRect(x - 40, y - 6, 80, 16);
  c.fillStyle = '#b89a6a'; c.fillRect(x - 30, y - 20, 60, 16);
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x, y - 150); c.stroke();
  // the great sail: furled grey, raised cream with a rust sun
  if (raised) {
    const billow = Math.sin(t * 2.2 + x * 0.01) * 12;
    c.fillStyle = PAL.cream;
    c.beginPath();
    c.moveTo(x + 4, y - 148);
    c.quadraticCurveTo(x + 96 + billow, y - 104, x + 4, y - 44);
    c.closePath(); c.fill();
    c.fillStyle = PAL.rust;
    c.beginPath(); c.arc(x + 38 + billow * 0.4, y - 98, 17, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,210,63,0.75)'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y - 84, 66 + Math.sin(t * 3) * 6, 0, Math.PI * 2); c.stroke();
  } else {
    c.fillStyle = '#8d8578';
    c.beginPath();
    c.moveTo(x + 4, y - 146); c.lineTo(x + 26, y - 96); c.lineTo(x + 4, y - 46);
    c.closePath(); c.fill();
  }
  if (isObjective) {
    const bob = Math.sin(t * 4) * 7;
    c.fillStyle = PAL.lavaHot;
    c.beginPath();
    c.moveTo(x, y - 196 + bob); c.lineTo(x - 15, y - 226 + bob); c.lineTo(x + 15, y - 226 + bob);
    c.closePath(); c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = 2; c.stroke();
  }
}

function drawPerson(c, x, y, angle, walkPhase, moving, colors, scale = 1, label = null) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(walkPhase * 0.4) * 1.2;
  c.fillStyle = 'rgba(0,0,0,0.32)';
  c.beginPath(); c.ellipse(x, y + 4, 20 * scale, 7 * scale, 0, 0, Math.PI * 2); c.fill();
  const swing = moving ? Math.sin(walkPhase) * 11 * scale : 0;
  c.strokeStyle = colors.legs; c.lineWidth = 8 * scale; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y - 22 * scale); c.lineTo(x - 7 * scale + swing * 0.6, y);
  c.moveTo(x, y - 22 * scale); c.lineTo(x + 7 * scale - swing * 0.6, y);
  c.stroke();
  // cloak body
  c.fillStyle = colors.body;
  c.beginPath();
  c.moveTo(x - 15 * scale, y - 20 * scale);
  c.quadraticCurveTo(x - 17 * scale, y - 52 * scale, x, y - 56 * scale);
  c.quadraticCurveTo(x + 17 * scale, y - 52 * scale, x + 15 * scale, y - 20 * scale);
  c.quadraticCurveTo(x, y - 12 * scale, x - 15 * scale, y - 20 * scale);
  c.fill();
  // scarf streaming downwind of travel
  c.strokeStyle = colors.scarf; c.lineWidth = 6 * scale;
  c.beginPath(); c.moveTo(x, y - 50 * scale);
  c.quadraticCurveTo(
    x - Math.cos(angle) * 26 * scale, y - 46 * scale - Math.sin(angle) * 10 * scale,
    x - Math.cos(angle) * 44 * scale, y - 36 * scale - Math.sin(angle) * 16 * scale + Math.sin(walkPhase * 1.7) * 4);
  c.stroke();
  // head with wide hat
  c.fillStyle = '#e8b48c';
  c.beginPath(); c.arc(x, y - 64 * scale - bob * 0.3, 11 * scale, 0, Math.PI * 2); c.fill();
  c.fillStyle = colors.hat;
  c.beginPath(); c.ellipse(x, y - 70 * scale - bob * 0.3, 21 * scale, 7 * scale, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x, y - 72 * scale - bob * 0.3, 11 * scale, Math.PI, 0); c.fill();
  if (label) {
    c.font = 'bold 15px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillStyle = 'rgba(28,23,18,0.72)';
    const w = c.measureText(label).width + 16;
    c.beginPath(); c.roundRect(x - w / 2, y - 112 * scale, w, 24, 8); c.fill();
    c.fillStyle = PAL.cream; c.fillText(label, x, y - 95 * scale);
  }
}

function drawCart(c, x, y, angle, speed, t, occupied) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = 'rgba(0,0,0,0.32)';
  c.beginPath(); c.ellipse(4, 16, 58, 16, 0, 0, Math.PI * 2); c.fill();
  // wheels
  for (const [wx, wy] of [[26, -30], [26, 30], [-34, 0]]) {
    c.fillStyle = '#2e2721';
    c.beginPath(); c.arc(wx, wy, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d9c49a'; c.lineWidth = 3;
    const spin = t * speed * 0.06;
    c.beginPath();
    c.moveTo(wx + Math.cos(spin) * 12, wy + Math.sin(spin) * 12);
    c.lineTo(wx - Math.cos(spin) * 12, wy - Math.sin(spin) * 12);
    c.moveTo(wx + Math.cos(spin + 1.57) * 12, wy + Math.sin(spin + 1.57) * 12);
    c.lineTo(wx - Math.cos(spin + 1.57) * 12, wy - Math.sin(spin + 1.57) * 12);
    c.stroke();
  }
  // hull
  c.fillStyle = '#8a5a33';
  c.beginPath();
  c.moveTo(58, 0); c.quadraticCurveTo(30, -30, -44, -26);
  c.lineTo(-52, 0); c.lineTo(-44, 26); c.quadraticCurveTo(30, 30, 58, 0);
  c.fill();
  c.fillStyle = '#a06a3c';
  c.beginPath(); c.ellipse(-2, 0, 40, 19, 0, 0, Math.PI * 2); c.fill();
  // mast and sail, billowing with speed
  c.strokeStyle = '#5a3a22'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, 0); c.lineTo(6, -104); c.stroke();
  const billow = 16 + Math.min(46, speed * 0.16) + Math.sin(t * 5) * 4;
  c.fillStyle = PAL.cream;
  c.beginPath();
  c.moveTo(9, -102);
  c.quadraticCurveTo(9 - billow, -58, 9, -14);
  c.closePath(); c.fill();
  c.fillStyle = PAL.rust;
  c.beginPath(); c.arc(9 - billow * 0.42, -58, 13, 0, Math.PI * 2); c.fill();
  c.fillStyle = PAL.teal;
  c.beginPath(); c.moveTo(6, -104); c.lineTo(-30, -96); c.lineTo(6, -86); c.closePath(); c.fill();
  if (occupied) {
    c.restore();
    drawPerson(c, x - Math.cos(angle) * 16, y - Math.sin(angle) * 16 + 6, angle, t * 2, false,
      { body: PAL.rust, legs: '#3b332c', scarf: PAL.lavaHot, hat: '#f2c14e' }, 0.92);
    return;
  }
  c.restore();
}

function panel(c, x, y, w, h, r = 14) {
  c.fillStyle = 'rgba(28,23,18,0.78)';
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  c.strokeStyle = 'rgba(246,234,210,0.35)'; c.lineWidth = 1.5; c.stroke();
}

function drawMinimap(c, state) {
  const mw = 252, mh = 180, mx = VIEW.w - mw - 18, my = 18;
  panel(c, mx - 6, my - 6, mw + 12, mh + 12);
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  c.save();
  c.beginPath(); c.roundRect(mx, my, mw, mh, 10); c.clip();
  c.fillStyle = '#57493c'; c.fillRect(mx, my, mw, mh);
  ellipsePath(c, mx + 1500 * sx, my + 1900 * sy, 700 * sx, 430 * sy);
  c.fillStyle = PAL.dune; c.fill();
  ellipsePath(c, mx + 1180 * sx, my + 420 * sy, 430 * sx, 250 * sy);
  c.fillStyle = PAL.salt; c.fill();
  ellipsePath(c, mx + 760 * sx, my + 1980 * sy, 330 * sx, 250 * sy);
  c.fillStyle = PAL.oasis; c.fill();
  ellipsePath(c, mx + 3050 * sx, my + 520 * sy, 420 * sx, 320 * sy);
  c.fillStyle = PAL.volcano; c.fill();
  c.strokeStyle = PAL.lava; c.lineWidth = 4; c.beginPath();
  for (let y = 620; y <= WORLD.h; y += 120) {
    const px = mx + lavaCenterX(y) * sx, py = my + y * sy;
    if (y === 620) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(217,196,154,0.8)'; c.lineWidth = 2;
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i === 0
      ? c.moveTo(mx + x * sx, my + y * sy) : c.lineTo(mx + x * sx, my + y * sy));
    c.stroke();
  }
  // route to objective
  const p = state.player, o = state.objective;
  c.strokeStyle = PAL.lavaHot; c.lineWidth = 2.5; c.setLineDash([6, 6]);
  c.beginPath(); c.moveTo(mx + p.x * sx, my + p.y * sy);
  c.lineTo(mx + o.x * sx, my + o.y * sy); c.stroke(); c.setLineDash([]);
  for (const s of SHRINES) {
    c.fillStyle = state.progress.shrinesRaised.has(s.id) ? PAL.lavaHot : '#cfc4ae';
    c.beginPath(); c.arc(mx + s.x * sx, my + s.y * sy, 4.5, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = PAL.cream;
  for (const lm of LANDMARKS) {
    c.beginPath(); c.arc(mx + lm.x * sx, my + lm.y * sy, 2.6, 0, Math.PI * 2); c.fill();
  }
  // player arrow
  c.save();
  c.translate(mx + p.x * sx, my + p.y * sy); c.rotate(p.angle);
  c.fillStyle = '#ffffff'; c.strokeStyle = PAL.ink; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -6); c.lineTo(-6, 6); c.closePath();
  c.fill(); c.stroke(); c.restore();
  c.restore();
  c.font = 'bold 13px system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = PAL.cream;
  c.fillText('ASHSAIL REACH  ·  M chart', mx + 4, my + mh + 24);
}

function drawHud(c, state) {
  const p = state.progress, o = state.objective;
  panel(c, 18, 18, 520, 104);
  c.textAlign = 'left';
  c.fillStyle = PAL.lavaHot; c.font = 'bold 15px system-ui, sans-serif';
  c.fillText('QUEST · ' + o.label.toUpperCase(), 36, 48);
  c.fillStyle = PAL.cream; c.font = '16px system-ui, sans-serif';
  const d = Math.round(dist(state.player.x, state.player.y, o.x, o.y));
  c.fillText(`Wind shrines ${p.shrinesRaised.size}/6   Ember shards ${p.shardsFound.size}/14   Places ${p.landmarksSeen.size}/8`, 36, 76);
  c.fillStyle = '#cfc4ae'; c.font = '14px system-ui, sans-serif';
  c.fillText(state.player.mode === 'cart'
    ? `Sailing · ${Math.round(Math.abs(state.cart.speed) * 0.09)} km/h · objective ${d} m`
    : `On foot · objective ${d} m · WASD move, SHIFT sprint`, 36, 100);
  // compass strip
  const cx = VIEW.w / 2, cy = 40;
  panel(c, cx - 190, 14, 380, 52, 26);
  const dirs = [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]];
  c.font = 'bold 16px system-ui, sans-serif'; c.textAlign = 'center';
  for (const [label, ang] of dirs) {
    let rel = ang - state.player.angle;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.35) continue;
    c.fillStyle = label === 'N' ? PAL.rust : PAL.cream;
    c.fillText(label, cx + rel * 128, cy + 6);
  }
  let relO = Math.atan2(o.y - state.player.y, o.x - state.player.x) - state.player.angle;
  while (relO > Math.PI) relO -= Math.PI * 2;
  while (relO < -Math.PI) relO += Math.PI * 2;
  if (Math.abs(relO) <= 1.35) {
    c.fillStyle = PAL.lavaHot;
    c.beginPath();
    c.moveTo(cx + relO * 128, cy - 14); c.lineTo(cx + relO * 128 - 8, cy - 26);
    c.lineTo(cx + relO * 128 + 8, cy - 26); c.closePath(); c.fill();
  }
  // wind dial
  panel(c, 18, VIEW.h - 118, 218, 100);
  c.fillStyle = PAL.cream; c.font = 'bold 14px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('WIND', 36, VIEW.h - 92);
  c.save(); c.translate(72, VIEW.h - 52); c.rotate(state.wind.angle);
  c.strokeStyle = PAL.teal; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.stroke();
  c.fillStyle = PAL.teal;
  c.beginPath(); c.moveTo(34, 0); c.lineTo(18, -9); c.lineTo(18, 9); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#cfc4ae'; c.font = '14px system-ui, sans-serif';
  c.fillText(state.player.mode === 'cart'
    ? 'Sail power ' + Math.round(state.sail * 100) + '%'
    : 'Storm in ' + formatClock(Math.max(0, 480 - state.elapsed)), 112, VIEW.h - 46);
  c.fillText('Score ' + scoreOf(p, state.elapsed), 112, VIEW.h - 68);
  // stamina / hull bar
  const frac = state.player.mode === 'cart' ? state.hull / 100 : state.stamina / 100;
  c.fillStyle = 'rgba(246,234,210,0.25)';
  c.beginPath(); c.roundRect(VIEW.w / 2 - 150, VIEW.h - 34, 300, 13, 7); c.fill();
  c.fillStyle = frac > 0.3 ? PAL.teal : PAL.rust;
  c.beginPath(); c.roundRect(VIEW.w / 2 - 150, VIEW.h - 34, 300 * Math.max(0, frac), 13, 7); c.fill();
  c.fillStyle = PAL.cream; c.font = 'bold 12px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(state.player.mode === 'cart' ? 'HULL' : 'STAMINA', VIEW.w / 2, VIEW.h - 40);
  if (state.prompt) {
    c.font = 'bold 19px system-ui, sans-serif';
    const w = c.measureText(state.prompt).width + 44;
    panel(c, VIEW.w / 2 - w / 2, VIEW.h - 108, w, 44, 22);
    c.fillStyle = PAL.cream; c.fillText(state.prompt, VIEW.w / 2, VIEW.h - 80);
  }
  if (state.toast && state.time < state.toast.until) {
    c.font = 'bold 24px Georgia, serif';
    const w = c.measureText(state.toast.text).width + 60;
    panel(c, VIEW.w / 2 - w / 2, 92, w, 52, 16);
    c.fillStyle = PAL.lavaHot; c.fillText(state.toast.text, VIEW.w / 2, 126);
  }
  if (state.channel > 0) {
    c.fillStyle = 'rgba(246,234,210,0.3)';
    c.beginPath(); c.roundRect(VIEW.w / 2 - 130, VIEW.h / 2 + 90, 260, 16, 8); c.fill();
    c.fillStyle = PAL.lavaHot;
    c.beginPath(); c.roundRect(VIEW.w / 2 - 130, VIEW.h / 2 + 90, 260 * state.channel, 16, 8); c.fill();
    c.fillStyle = PAL.cream; c.font = 'bold 15px system-ui, sans-serif';
    c.fillText('RAISING THE SHRINE SAIL…', VIEW.w / 2, VIEW.h / 2 + 82);
  }
}

function drawDialogue(c, state) {
  if (!state.dialogue) return;
  const d = state.dialogue;
  panel(c, 190, VIEW.h - 196, 900, 128, 18);
  c.fillStyle = d.color; c.beginPath(); c.arc(262, VIEW.h - 132, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(262, VIEW.h - 140, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = PAL.ink; c.beginPath();
  c.ellipse(262, VIEW.h - 150, 27, 9, 0, 0, Math.PI * 2); c.fill();
  c.textAlign = 'left';
  c.fillStyle = PAL.lavaHot; c.font = 'bold 19px system-ui, sans-serif';
  c.fillText(d.name, 322, VIEW.h - 152);
  c.fillStyle = PAL.cream; c.font = '20px Georgia, serif';
  c.fillText(d.lines[d.index], 322, VIEW.h - 116);
  c.fillStyle = '#cfc4ae'; c.font = '14px system-ui, sans-serif';
  c.fillText('E / click to continue', 322, VIEW.h - 86);
}

function drawFullMap(c, state) {
  c.fillStyle = 'rgba(20,16,12,0.88)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const mx = 120, my = 66, mw = VIEW.w - 240, mh = VIEW.h - 150;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  c.fillStyle = '#e3d3ac';
  c.beginPath(); c.roundRect(mx - 14, my - 14, mw + 28, mh + 28, 18); c.fill();
  c.save();
  c.beginPath(); c.roundRect(mx, my, mw, mh, 12); c.clip();
  c.fillStyle = '#8a7355'; c.fillRect(mx, my, mw, mh);
  ellipsePath(c, mx + 1500 * sx, my + 1900 * sy, 700 * sx, 430 * sy); c.fillStyle = PAL.dune; c.fill();
  ellipsePath(c, mx + 1180 * sx, my + 420 * sy, 430 * sx, 250 * sy); c.fillStyle = PAL.salt; c.fill();
  ellipsePath(c, mx + 760 * sx, my + 1980 * sy, 330 * sx, 250 * sy); c.fillStyle = PAL.oasis; c.fill();
  ellipsePath(c, mx + 760 * sx, my + 2000 * sy, 178 * sx, 112 * sy); c.fillStyle = PAL.water; c.fill();
  ellipsePath(c, mx + 3050 * sx, my + 520 * sy, 450 * sx, 340 * sy); c.fillStyle = PAL.volcano; c.fill();
  ellipsePath(c, mx + 3350 * sx, my + 2220 * sy, 360 * sx, 300 * sy); c.fillStyle = PAL.canyon; c.fill();
  c.strokeStyle = PAL.lava; c.lineWidth = 7; c.beginPath();
  for (let y = 620; y <= WORLD.h; y += 90) {
    const px = mx + lavaCenterX(y) * sx, py = my + y * sy;
    if (y === 620) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(246,234,210,0.85)'; c.lineWidth = 3.5;
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i === 0
      ? c.moveTo(mx + x * sx, my + y * sy) : c.lineTo(mx + x * sx, my + y * sy));
    c.stroke();
  }
  const p = state.player, o = state.objective;
  c.strokeStyle = PAL.rust; c.lineWidth = 3.5; c.setLineDash([10, 8]);
  c.beginPath(); c.moveTo(mx + p.x * sx, my + p.y * sy);
  c.lineTo(mx + o.x * sx, my + o.y * sy); c.stroke(); c.setLineDash([]);
  c.textAlign = 'center';
  for (const lm of LANDMARKS) {
    const x = mx + lm.x * sx, y = my + lm.y * sy;
    c.fillStyle = PAL.ink;
    c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
    c.font = 'bold 17px Georgia, serif';
    c.lineWidth = 4; c.strokeStyle = 'rgba(246,234,210,0.9)';
    c.strokeText(lm.name, x, y - 18);
    c.fillStyle = '#2c2118';
    c.fillText(lm.name, x, y - 18);
  }
  for (const s of SHRINES) {
    const x = mx + s.x * sx, y = my + s.y * sy;
    c.fillStyle = state.progress.shrinesRaised.has(s.id) ? PAL.lavaHot : '#ffffff';
    c.strokeStyle = PAL.ink; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y - 16); c.lineTo(x + 12, y + 8); c.lineTo(x - 12, y + 8);
    c.closePath(); c.fill(); c.stroke();
  }
  c.save();
  c.translate(mx + p.x * sx, my + p.y * sy); c.rotate(p.angle);
  c.fillStyle = PAL.rust; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(18, 0); c.lineTo(-11, -11); c.lineTo(-11, 11); c.closePath();
  c.fill(); c.stroke(); c.restore();
  c.restore();
  c.fillStyle = PAL.cream; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center';
  c.fillText('CHART OF THE ASHSAIL REACH', VIEW.w / 2, 44);
  c.font = '16px system-ui, sans-serif'; c.fillStyle = '#cfc4ae';
  c.fillText('Triangles are wind shrines · dashed line is your route · M or click to close', VIEW.w / 2, VIEW.h - 26);
}

function drawTitle(c, state) {
  const grad = c.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(28,18,12,0.25)');
  grad.addColorStop(0.62, 'rgba(28,18,12,0.55)');
  grad.addColorStop(1, 'rgba(20,14,10,0.88)');
  c.fillStyle = grad; c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.textAlign = 'center';
  c.fillStyle = PAL.lavaHot; c.font = 'bold 21px system-ui, sans-serif';
  c.fillText('A N   O P E N   W O R L D   O F   A S H   A N D   W I N D', VIEW.w / 2, 128);
  c.fillStyle = PAL.cream; c.font = 'bold 104px Georgia, serif';
  c.fillText('ASHSAIL REACH', VIEW.w / 2, 232);
  c.font = '24px Georgia, serif'; c.fillStyle = '#e8d9b8';
  c.fillText('Sail a wind cart across a volcanic desert. Raise six shrines before the ash storm.', VIEW.w / 2, 282);
  panel(c, VIEW.w / 2 - 330, 330, 660, 196, 20);
  c.fillStyle = PAL.cream; c.font = '19px system-ui, sans-serif';
  const lines = [
    'WASD / arrows — walk, or steer the sail cart',
    'E — talk, board the cart, raise a shrine      M — chart',
    'SHIFT — sprint on foot      SPACE — brake the cart',
    'Wind is your engine: sail power peaks downwind.',
    '8 landmarks · 6 shrines · 14 ember shards · 1 volcano',
  ];
  lines.forEach((line, i) => c.fillText(line, VIEW.w / 2, 376 + i * 34));
  const pulse = 0.75 + Math.sin(state.time * 3.4) * 0.25;
  c.fillStyle = `rgba(255,210,63,${pulse})`;
  c.font = 'bold 27px system-ui, sans-serif';
  c.fillText('CLICK OR PRESS ENTER TO SAIL', VIEW.w / 2, 596);
}

function drawWin(c, state) {
  c.fillStyle = 'rgba(20,14,10,0.55)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(c, VIEW.w / 2 - 360, 150, 720, 380, 24);
  c.textAlign = 'center';
  c.fillStyle = PAL.lavaHot; c.font = 'bold 20px system-ui, sans-serif';
  c.fillText('ALL SIX WIND SHRINES RAISED', VIEW.w / 2, 216);
  c.fillStyle = PAL.cream; c.font = 'bold 58px Georgia, serif';
  c.fillText('THE REACH BREATHES', VIEW.w / 2, 282);
  c.font = '21px system-ui, sans-serif'; c.fillStyle = '#e8d9b8';
  const p = state.progress;
  c.fillText(`Time ${formatClock(state.elapsed)}   ·   Ember shards ${p.shardsFound.size}/14   ·   Places ${p.landmarksSeen.size}/8`, VIEW.w / 2, 344);
  c.fillText('Score ' + scoreOf(p, state.elapsed), VIEW.w / 2, 388);
  c.fillStyle = '#cfc4ae'; c.font = '17px system-ui, sans-serif';
  c.fillText('Keep sailing to hunt the last shards, or press R for a new run.', VIEW.w / 2, 448);
}

export function render(c, state) {
  const cam = state.cam, t = state.time;
  drawTerrain(c, cam);
  drawLandmarks(c, cam, t);
  const X = x => x - cam.x, Y = y => y - cam.y;
  // ember shards
  for (const s of SHARDS) {
    if (state.progress.shardsFound.has(s.id)) continue;
    const x = X(s.x), y = Y(s.y) + Math.sin(t * 3 + s.x) * 4;
    if (x < -40 || y < -40 || x > VIEW.w + 40 || y > VIEW.h + 40) continue;
    c.fillStyle = 'rgba(255,107,26,0.35)';
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = PAL.lavaHot;
    c.beginPath();
    c.moveTo(x, y - 16); c.lineTo(x + 10, y); c.lineTo(x, y + 16); c.lineTo(x - 10, y);
    c.closePath(); c.fill();
    c.strokeStyle = PAL.rust; c.lineWidth = 2; c.stroke();
  }
  for (const s of SHRINES) {
    const x = X(s.x), y = Y(s.y);
    if (x < -160 || y < -260 || x > VIEW.w + 160 || y > VIEW.h + 160) continue;
    drawShrine(c, x, y, state.progress.shrinesRaised.has(s.id), t,
      state.objective.id === s.id);
  }
  for (const npc of NPCS) {
    const x = X(npc.x), y = Y(npc.y);
    if (x < -90 || y < -150 || x > VIEW.w + 90 || y > VIEW.h + 90) continue;
    const near = dist(state.player.x, state.player.y, npc.x, npc.y) < 330;
    drawPerson(c, x, y, Math.PI / 2 + Math.sin(t * 0.5 + npc.x) * 0.4, t * 1.6 + npc.x, false,
      { body: npc.color, legs: '#3b332c', scarf: PAL.cream, hat: '#d9c49a' }, 1.05,
      near ? npc.name : null);
  }
  // cart, then player (player rides inside the cart drawing when aboard)
  drawCart(c, X(state.cart.x), Y(state.cart.y), state.cart.angle,
    Math.abs(state.cart.speed), t, state.player.mode === 'cart');
  if (state.player.mode === 'foot') {
    drawPerson(c, X(state.player.x), Y(state.player.y), state.player.angle,
      state.player.walkPhase, state.player.moving,
      { body: PAL.rust, legs: '#3b332c', scarf: PAL.lavaHot, hat: '#f2c14e' }, 1.18, null);
  }
  // drifting ash particles
  c.fillStyle = 'rgba(246,234,210,0.5)';
  for (let i = 0; i < 70; i++) {
    const px = ((i * 173 + t * (26 + state.wind.strength * 60) * Math.cos(state.wind.angle)) % (VIEW.w + 40) + VIEW.w + 40) % (VIEW.w + 40) - 20;
    const py = ((i * 97 + t * 14) % (VIEW.h + 40) + VIEW.h + 40) % (VIEW.h + 40) - 20;
    c.beginPath(); c.arc(px, py, 1.6, 0, Math.PI * 2); c.fill();
  }
  // warm dusk vignette as the storm clock runs down
  const dusk = Math.min(0.34, state.elapsed / 480 * 0.34);
  const vg = c.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.42, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.95);
  vg.addColorStop(0, 'rgba(60,20,8,0)');
  vg.addColorStop(1, `rgba(60,20,8,${0.28 + dusk})`);
  c.fillStyle = vg; c.fillRect(0, 0, VIEW.w, VIEW.h);
  if (state.title) { drawTitle(c, state); return; }
  drawHud(c, state);
  drawMinimap(c, state);
  drawDialogue(c, state);
  if (state.mapOpen) drawFullMap(c, state);
  if (state.won && !state.mapOpen) drawWin(c, state);
}
