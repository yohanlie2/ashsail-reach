// Ashsail Reach main loop: input, movement on foot and by sail cart,
// shrine raising, dialogue, camera and screenshot staging.

import { WORLD, SHRINES, NPCS, terrainAt, SURFACE_SPEED, windAt, sailPower, dist } from './world.js';
import { newProgress, currentObjective, raiseShrine, collectShard, discoverNear, shardsNear } from './quests.js';
import { render, VIEW } from './render.js';
import { ensureAudio, setWindLevel, chimeShard, chimeDiscover, chimeShrine, thud, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  canvas.width = VIEW.w; canvas.height = VIEW.h;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const state = {
  time: 0, elapsed: 0, title: true, mapOpen: false, won: false,
  player: { x: 820, y: 1960, angle: -Math.PI / 2, mode: 'foot', moving: false, walkPhase: 0 },
  cart: { x: 880, y: 1880, angle: -0.6, speed: 0 },
  cam: { x: 0, y: 0 },
  progress: newProgress(),
  objective: null, wind: windAt(0), sail: 0,
  stamina: 100, hull: 100, dialogue: null, toast: null, prompt: null, channel: 0,
};
state.objective = currentObjective(state.progress);

const keys = new Set();
let channelTarget = null;

function toast(text) {
  state.toast = { text, until: state.time + 3.4 };
  status.textContent = text;
}

function startGame() {
  if (!state.title) return;
  state.title = false;
  state.elapsed = 0;
  ensureAudio();
  toast('Sable Oasis — find Keeper Sari');
}

function resetRun() {
  state.progress = newProgress();
  state.player = { x: 820, y: 1960, angle: -Math.PI / 2, mode: 'foot', moving: false, walkPhase: 0 };
  state.cart = { x: 880, y: 1880, angle: -0.6, speed: 0 };
  state.elapsed = 0; state.won = false; state.stamina = 100; state.hull = 100;
  state.dialogue = null; state.channel = 0;
  state.objective = currentObjective(state.progress);
  toast('A new run across the Reach');
}

function nearestNpc() {
  let best = null, bestD = 92;
  for (const npc of NPCS) {
    const d = dist(state.player.x, state.player.y, npc.x, npc.y);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return best;
}

function nearestShrine() {
  let best = null, bestD = 110;
  for (const s of SHRINES) {
    if (state.progress.shrinesRaised.has(s.id)) continue;
    const d = dist(state.player.x, state.player.y, s.x, s.y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

function interact() {
  ensureAudio();
  if (state.title) { startGame(); return; }
  if (state.dialogue) {
    state.dialogue.index++;
    if (state.dialogue.index >= state.dialogue.lines.length) {
      if (state.dialogue.id === 'keeper' && !state.progress.talkedToKeeper) {
        state.progress.talkedToKeeper = true;
        toast('Quest: raise the six wind shrines');
      }
      state.dialogue = null;
    }
    return;
  }
  if (state.player.mode === 'cart') {
    // Step off beside the cart, never into lava or deep water.
    const side = state.cart.angle + Math.PI / 2;
    const nx = state.cart.x + Math.cos(side) * 54;
    const ny = state.cart.y + Math.sin(side) * 54;
    if (terrainAt(nx, ny) !== 'lava') {
      state.player.mode = 'foot';
      state.player.x = nx; state.player.y = ny;
      state.cart.speed = 0;
      toast('On foot');
    }
    return;
  }
  const npc = nearestNpc();
  if (npc) {
    state.dialogue = { id: npc.id, name: npc.name, color: npc.color, lines: npc.lines, index: 0 };
    return;
  }
  if (dist(state.player.x, state.player.y, state.cart.x, state.cart.y) < 96) {
    state.player.mode = 'cart';
    toast('Aboard the sail cart — W catches the wind');
    return;
  }
  const shrine = nearestShrine();
  if (shrine && !channelTarget) {
    channelTarget = shrine;
    state.channel = 0.001;
  }
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'enter' && state.title) startGame();
  if (k === 'e') interact();
  if (k === 'm' && !state.title) state.mapOpen = !state.mapOpen;
  if (k === 'r' && !state.title) resetRun();
  if (k === 'p') toast(toggleMute() ? 'Sound off' : 'Sound on');
  keys.add(k);
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', () => {
  if (state.title) startGame();
  else if (state.mapOpen) state.mapOpen = false;
  else if (state.dialogue) interact();
  else ensureAudio();
});

function axis() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y);
  return len ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}

function clampWorld(p) {
  p.x = Math.max(50, Math.min(WORLD.w - 50, p.x));
  p.y = Math.max(50, Math.min(WORLD.h - 50, p.y));
}

function tryMove(p, nx, ny, mode) {
  // Lava and deep water refuse the cart; lava refuses feet too.
  const t = terrainAt(nx, ny);
  if (t === 'lava') return false;
  if (mode === 'cart' && t === 'water') return false;
  p.x = nx; p.y = ny; clampWorld(p);
  return true;
}

function update(dt) {
  state.time += dt;
  state.wind = windAt(state.time);
  if (state.title || state.mapOpen) { updateCamera(dt); return; }
  state.elapsed += dt;
  const p = state.player;
  const a = axis();

  if (p.mode === 'foot') {
    p.moving = a.x !== 0 || a.y !== 0;
    const sprint = (keys.has('shift')) && state.stamina > 1 && p.moving;
    state.stamina = Math.max(0, Math.min(100,
      state.stamina + (sprint ? -26 : 15) * dt));
    if (p.moving && !state.dialogue) {
      p.angle = Math.atan2(a.y, a.x);
      const surface = SURFACE_SPEED[terrainAt(p.x, p.y)].foot;
      const speed = 252 * surface * (sprint ? 1.55 : 1);
      const nx = p.x + a.x * speed * dt, ny = p.y + a.y * speed * dt;
      if (!tryMove(p, nx, ny, 'foot')) {
        if (!tryMove(p, nx, p.y, 'foot')) tryMove(p, p.x, ny, 'foot');
        if (terrainAt(nx, ny) === 'lava') { thud(); toast('The lava river is impassable'); }
      }
      p.walkPhase += dt * (sprint ? 13 : 9.5);
    }
    state.sail = 0;
    setWindLevel(0.15);
  } else {
    // Sail cart: steer with A/D, trim the sail with W, brake with SPACE/S.
    const steer = (keys.has('a') || keys.has('arrowleft') ? -1 : 0)
      + (keys.has('d') || keys.has('arrowright') ? 1 : 0);
    state.cart.angle += steer * 1.85 * dt * (state.cart.speed >= 0 ? 1 : -1);
    state.sail = sailPower(state.cart.angle, state.wind.angle);
    const surface = SURFACE_SPEED[terrainAt(state.cart.x, state.cart.y)].cart;
    const trimming = keys.has('w') || keys.has('arrowup');
    const braking = keys.has(' ') || keys.has('s') || keys.has('arrowdown');
    const target = trimming
      ? 560 * surface * (0.25 + 0.75 * state.sail) * state.wind.strength
      : 0;
    const rate = braking ? 420 : (target > state.cart.speed ? 150 : 60);
    state.cart.speed += Math.sign(target - state.cart.speed)
      * Math.min(Math.abs(target - state.cart.speed), rate * dt);
    if (Math.abs(state.cart.speed) > 2) {
      const nx = state.cart.x + Math.cos(state.cart.angle) * state.cart.speed * dt;
      const ny = state.cart.y + Math.sin(state.cart.angle) * state.cart.speed * dt;
      if (!tryMove(state.cart, nx, ny, 'cart')) {
        state.cart.speed = 0;
        state.hull = Math.max(20, state.hull - 6);
        thud(); toast('Hull scrapes — that way is blocked');
      }
    }
    p.x = state.cart.x; p.y = state.cart.y; p.angle = state.cart.angle;
    p.moving = Math.abs(state.cart.speed) > 20;
    setWindLevel(Math.abs(state.cart.speed) / 560);
  }

  // Shrine raising channel: stand still beside it for a breath.
  if (channelTarget) {
    if (dist(p.x, p.y, channelTarget.x, channelTarget.y) > 130 || p.mode !== 'foot') {
      channelTarget = null; state.channel = 0;
    } else {
      state.channel += dt / 1.6;
      if (state.channel >= 1) {
        raiseShrine(state.progress, channelTarget.id, state.elapsed);
        chimeShrine();
        toast(channelTarget.name + ' raised — ' + state.progress.shrinesRaised.size + '/6');
        channelTarget = null; state.channel = 0;
        if (state.progress.shrinesRaised.size === SHRINES.length) state.won = true;
      }
    }
  }

  for (const shard of shardsNear(state.progress, p.x, p.y)) {
    if (collectShard(state.progress, shard.id)) {
      chimeShard();
      toast('Ember shard ' + state.progress.shardsFound.size + '/14');
    }
  }
  for (const lm of discoverNear(state.progress, p.x, p.y)) {
    chimeDiscover();
    toast('Discovered: ' + lm.name);
  }
  state.objective = currentObjective(state.progress);

  // Context prompt, most specific first.
  state.prompt = null;
  if (!state.dialogue) {
    if (p.mode === 'cart') state.prompt = 'E — step off the cart';
    else if (nearestNpc()) state.prompt = 'E — talk to ' + nearestNpc().name;
    else if (dist(p.x, p.y, state.cart.x, state.cart.y) < 96) state.prompt = 'E — board the sail cart';
    else if (nearestShrine()) state.prompt = 'E — raise ' + nearestShrine().name;
  }
  updateCamera(dt);
}

function updateCamera(dt) {
  const p = state.player;
  const lookX = p.x + Math.cos(p.angle) * (p.mode === 'cart' ? 130 : 46);
  const lookY = p.y + Math.sin(p.angle) * (p.mode === 'cart' ? 130 : 46);
  const tx = Math.max(0, Math.min(WORLD.w - VIEW.w, lookX - VIEW.w / 2));
  const ty = Math.max(0, Math.min(WORLD.h - VIEW.h, lookY - VIEW.h / 2));
  const k = Math.min(1, dt * 5);
  state.cam.x += (tx - state.cam.x) * k;
  state.cam.y += (ty - state.cam.y) * k;
}

// Screenshot staging: ?shot=cover|chart|oasis|falls places a real mid-game
// state and holds it still, so screenshots are renders of this same code.
function stageShot(name) {
  state.title = false;
  state.progress.talkedToKeeper = true;
  if (name === 'cover') {
    // Sailing the dune road toward the temple, two shrines already raised.
    state.progress.shrinesRaised = new Set(['shrine-oasis', 'shrine-salt']);
    state.progress.shardsFound = new Set(['shard-0', 'shard-1', 'shard-2', 'shard-3']);
    state.progress.landmarksSeen = new Set(['oasis', 'salt', 'wreck']);
    state.player.mode = 'cart';
    state.cart = { x: 1235, y: 1615, angle: -0.72, speed: 430 };
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.angle = state.cart.angle;
    state.elapsed = 168; state.sail = 0.86;
    state.toast = { text: 'Discovered: Buried Sun Temple', until: 9999 };
  } else if (name === 'chart') {
    state.progress.shrinesRaised = new Set(['shrine-oasis', 'shrine-salt', 'shrine-temple']);
    state.progress.shardsFound = new Set(['shard-0', 'shard-1', 'shard-2', 'shard-3', 'shard-4', 'shard-5']);
    state.progress.landmarksSeen = new Set(['oasis', 'salt', 'temple', 'spires']);
    state.player.mode = 'cart';
    state.cart = { x: 1980, y: 980, angle: 0.5, speed: 300 };
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.angle = state.cart.angle;
    state.elapsed = 264; state.mapOpen = true;
  } else if (name === 'oasis') {
    state.progress.shrinesRaised = new Set();
    state.player.mode = 'foot';
    state.player.x = 772; state.player.y = 1932; state.player.angle = -1.2;
    state.cart = { x: 918, y: 1846, angle: -0.6, speed: 0 };
    state.dialogue = { id: 'keeper', name: NPCS[0].name, color: NPCS[0].color,
      lines: NPCS[0].lines, index: 1 };
    state.elapsed = 24;
  } else if (name === 'falls') {
    state.progress.shrinesRaised = new Set(
      ['shrine-oasis', 'shrine-salt', 'shrine-temple', 'shrine-spires']);
    state.progress.shardsFound = new Set(
      ['shard-0', 'shard-1', 'shard-2', 'shard-3', 'shard-4', 'shard-5', 'shard-6', 'shard-7', 'shard-8']);
    state.progress.landmarksSeen = new Set(['oasis', 'salt', 'temple', 'spires', 'lavafalls']);
    state.player.mode = 'foot';
    state.player.x = 2476; state.player.y = 1496; state.player.angle = -0.5;
    state.cart = { x: 2428, y: 1672, angle: -0.4, speed: 0 };
    state.elapsed = 402;
    state.prompt = 'E — raise Ember Wind Shrine';
    state.toast = { text: 'Discovered: Ember Falls', until: 9999 };
  } else if (name === 'title') {
    state.title = true;
    state.player.mode = 'cart';
    state.cart = { x: 1500, y: 1900, angle: -0.5, speed: 380 };
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.angle = state.cart.angle;
  }
  state.objective = currentObjective(state.progress);
  state.wind = windAt(38);
  state.cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, state.player.x - VIEW.w / 2));
  state.cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, state.player.y - VIEW.h / 2));
  state.time = 38;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else updateCamera(10);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else state.time += dt * 0.25;
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
