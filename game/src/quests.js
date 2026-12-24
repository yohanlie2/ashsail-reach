// Quest and progress rules for Ashsail Reach: pure state, no canvas.

import { SHRINES, SHARDS, LANDMARKS, dist } from './world.js';

export function newProgress() {
  return {
    talkedToKeeper: false,
    shrinesRaised: new Set(),
    shardsFound: new Set(),
    landmarksSeen: new Set(['oasis']),
    startedAt: 0,
    finishedAt: null,
  };
}

// The one objective the compass and quest tracker point at.
export function currentObjective(p) {
  if (!p.talkedToKeeper) {
    return { kind: 'talk', label: 'Speak with Keeper Sari at Sable Oasis', x: 820, y: 1900 };
  }
  for (const s of SHRINES) {
    if (!p.shrinesRaised.has(s.id)) {
      return { kind: 'shrine', label: 'Raise the ' + s.name, x: s.x, y: s.y, id: s.id };
    }
  }
  return { kind: 'done', label: 'The Reach breathes again. Free sail!', x: 760, y: 1980 };
}

export function raiseShrine(p, id, nowSeconds) {
  if (p.shrinesRaised.has(id)) return false;
  p.shrinesRaised.add(id);
  if (p.shrinesRaised.size === SHRINES.length && p.finishedAt === null) {
    p.finishedAt = nowSeconds;
  }
  return true;
}

export function collectShard(p, id) {
  if (p.shardsFound.has(id)) return false;
  p.shardsFound.add(id);
  return true;
}

// Landmarks the player has newly come within sight of.
export function discoverNear(p, x, y) {
  const fresh = [];
  for (const lm of LANDMARKS) {
    if (!p.landmarksSeen.has(lm.id) && dist(x, y, lm.x, lm.y) < lm.r) {
      p.landmarksSeen.add(lm.id);
      fresh.push(lm);
    }
  }
  return fresh;
}

export function shardsNear(p, x, y, radius = 46) {
  return SHARDS.filter(s => !p.shardsFound.has(s.id) && dist(x, y, s.x, s.y) < radius);
}

export function scoreOf(p, elapsedSeconds) {
  const shrinePts = p.shrinesRaised.size * 1000;
  const shardPts = p.shardsFound.size * 150;
  const placePts = p.landmarksSeen.size * 200;
  const timeBonus = p.finishedAt === null ? 0
    : Math.max(0, 2400 - Math.floor(elapsedSeconds) * 4);
  return shrinePts + shardPts + placePts + timeBonus;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
