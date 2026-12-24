import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD, LANDMARKS, SHRINES, terrainAt, inLava, sailPower, windAt, scatter,
} from '../game/src/world.js';
import {
  newProgress, currentObjective, raiseShrine, collectShard, discoverNear, scoreOf,
} from '../game/src/quests.js';

test('world holds eight landmarks and six shrines inside its bounds', () => {
  assert.equal(LANDMARKS.length, 8);
  assert.equal(SHRINES.length, 6);
  for (const spot of [...LANDMARKS, ...SHRINES]) {
    assert.ok(spot.x > 0 && spot.x < WORLD.w, spot.id);
    assert.ok(spot.y > 0 && spot.y < WORLD.h, spot.id);
  }
});

test('terrain reads the oasis, salt flats and volcano', () => {
  assert.equal(terrainAt(760, 2000), 'water');
  assert.equal(terrainAt(1180, 420), 'salt');
  assert.equal(terrainAt(3050, 520), 'volcano');
  assert.equal(terrainAt(1500, 1900), 'dunes');
});

test('the lava river blocks its whole length', () => {
  assert.ok(inLava(2880 + Math.sin(1200 / 420) * 260, 1200));
  assert.equal(terrainAt(760, 1980) === 'lava', false);
});

test('sail power peaks downwind and dies head-on', () => {
  assert.ok(sailPower(0, 0) > 0.95);
  assert.equal(sailPower(Math.PI, 0), 0);
  assert.ok(sailPower(0.6, 0) < sailPower(0, 0));
});

test('wind always blows with usable strength', () => {
  for (let t = 0; t < 600; t += 17) {
    const w = windAt(t);
    assert.ok(w.strength > 0.4 && w.strength <= 1.01);
  }
});

test('quest starts with the keeper, then walks the shrines in order', () => {
  const p = newProgress();
  assert.equal(currentObjective(p).kind, 'talk');
  p.talkedToKeeper = true;
  assert.equal(currentObjective(p).id, SHRINES[0].id);
  for (const s of SHRINES) assert.ok(raiseShrine(p, s.id, 300));
  assert.equal(currentObjective(p).kind, 'done');
  assert.equal(p.finishedAt, 300);
});

test('shards and discoveries count once', () => {
  const p = newProgress();
  assert.ok(collectShard(p, 'shard-0'));
  assert.equal(collectShard(p, 'shard-0'), false);
  const fresh = discoverNear(p, 3050, 520);
  assert.deepEqual(fresh.map(l => l.id), ['volcano']);
  assert.equal(discoverNear(p, 3050, 520).length, 0);
});

test('score rewards shrines, shards, places and a fast finish', () => {
  const p = newProgress();
  p.talkedToKeeper = true;
  for (const s of SHRINES) raiseShrine(p, s.id, 240);
  collectShard(p, 'shard-0');
  assert.ok(scoreOf(p, 240) > 6000);
});

test('scatter is deterministic', () => {
  assert.deepEqual(scatter(42, 5), scatter(42, 5));
  assert.notDeepEqual(scatter(42, 5), scatter(43, 5));
});
