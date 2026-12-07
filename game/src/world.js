// world.js — world state: scenes, hotspots, inventory, memory flags, score.
// A hotspot is { id, scene, cx, cy, r, walkX, verb, label, target }.
// cx/cy is the click point, r the click radius, walkX where Lila stands to use it.

import { GROUND_Y, ITEMS, SCORES } from './config.js';
import { makeRng, range } from './random.js';

export const SCENES = ['market', 'dock', 'tower'];

// Where Lila's feet rest in each scene: the dock walkway sits higher,
// over the water, while the square and the tower floor share one line.
export const SCENE_GROUND_Y = { market: 598, dock: 505, tower: 598 };

export const SCENE_NAMES = {
  market: 'Market Square',
  dock: 'Canal Dock',
  tower: 'Lantern Tower',
};

// Hotspots, in draw order (back to front) per scene.
export const HOTSPOTS = {
  market: [
    { id: 'board', cx: 168, cy: 322, r: 62, walkX: 200, verb: 'Read', label: 'the notice board' },
    { id: 'exitTower', cx: 92, cy: 470, r: 58, walkX: 110, verb: 'Climb', label: 'the tower stairs' },
    { id: 'stall', cx: 430, cy: 400, r: 96, walkX: 430, verb: 'Look at', label: "Grandmother's stall" },
    { id: 'fountain', cx: 640, cy: 430, r: 70, walkX: 640, verb: 'Look at', label: 'the fountain' },
    { id: 'squareLantern', cx: 772, cy: 316, r: 56, walkX: 772, verb: 'Light', label: 'the square lantern' },
    { id: 'cart', cx: 922, cy: 408, r: 92, walkX: 922, verb: 'Talk to', label: 'Bu Ratna' },
    { id: 'mochi', cx: 1078, cy: 566, r: 52, walkX: 1010, verb: 'Pet', label: 'Mochi the cat' },
    { id: 'exitDock', cx: 1232, cy: 500, r: 56, walkX: 1210, verb: 'Walk to', label: 'the canal dock' },
  ],
  dock: [
    { id: 'dockLantern', cx: 152, cy: 330, r: 56, walkX: 152, verb: 'Light', label: 'the dock lantern' },
    { id: 'darma', cx: 332, cy: 468, r: 66, walkX: 400, verb: 'Talk to', label: 'Pak Darma' },
    { id: 'boat', cx: 566, cy: 508, r: 96, walkX: 566, verb: 'Look at', label: 'the boat' },
    { id: 'crates', cx: 822, cy: 498, r: 80, walkX: 822, verb: 'Search', label: 'the crates' },
    { id: 'jetty', cx: 1012, cy: 532, r: 78, walkX: 960, verb: 'Fix', label: 'the broken jetty' },
    { id: 'gauge', cx: 1152, cy: 420, r: 52, walkX: 1120, verb: 'Read', label: 'the tide gauge' },
    { id: 'exitMarket', cx: 46, cy: 500, r: 56, walkX: 70, verb: 'Walk to', label: 'the market square' },
  ],
  tower: [
    { id: 'gull', cx: 722, cy: 206, r: 44, walkX: 700, verb: 'Shoo', label: 'the gull' },
    { id: 'lens', cx: 640, cy: 282, r: 52, walkX: 640, verb: 'Clean', label: 'the lens' },
    { id: 'greatLamp', cx: 640, cy: 420, r: 88, walkX: 640, verb: 'Light', label: 'the great lamp' },
    { id: 'lever', cx: 1062, cy: 420, r: 52, walkX: 1000, verb: 'Pull', label: 'the lever' },
    { id: 'logbook', cx: 952, cy: 540, r: 56, walkX: 940, verb: 'Read', label: 'the logbook' },
    { id: 'stairsDown', cx: 122, cy: 560, r: 58, walkX: 140, verb: 'Walk down', label: 'the stairs' },
  ],
};

export function hotspotById(scene, id) {
  return HOTSPOTS[scene].find((h) => h.id === id) || null;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const fireflies = [];
  for (let i = 0; i < 26; i++) {
    fireflies.push({
      x: range(rng, 40, 1240),
      y: range(rng, 120, 560),
      phase: range(rng, 0, Math.PI * 2),
      speed: range(rng, 0.3, 0.9),
      size: range(rng, 1.5, 3.2),
    });
  }
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    clouds.push({
      x: range(rng, 0, 1280),
      y: range(rng, 30, 190),
      w: range(rng, 140, 260),
      speed: range(rng, 4, 11),
      shade: range(rng, 0.05, 0.11),
    });
  }
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: range(rng, 0, 1280), y: range(rng, 0, 330), r: range(rng, 0.6, 1.9), tw: range(rng, 0, Math.PI * 2) });
  }
  return {
    seed,
    rng,
    scene: 'market',
    time: 0,
    lila: { x: 640, y: GROUND_Y, tx: 640, walking: false, dir: 1, bob: 0, step: 0 },
    inventory: [],
    selected: null,
    score: 0,
    flags: {
      boardRead: false,
      fishTaken: false,
      mochiFed: false,
      drawerOpen: false,
      coinTaken: false,
      traded: false,
      flintTaken: false,
      ropeTaken: false,
      jettyFixed: false,
      clothTaken: false,
      squareLit: false,
      dockLit: false,
      lampFilled: false,
      lensClean: false,
      lampLit: false,
      leverPulled: false,
      gullGone: false,
      charmGiven: false,
    },
    lanternsLit: 0,
    dialogue: { speaker: '', text: '', until: 0 },
    status: '',
    particles: [],
    fireflies,
    clouds,
    stars,
    ending: null,
    gullX: 722,
    gullY: 206,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function addItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

export function removeItem(world, id) {
  const i = world.inventory.indexOf(id);
  if (i >= 0) world.inventory.splice(i, 1);
  if (world.selected === id) world.selected = null;
}

export function award(world, key) {
  if (world.flags[key + 'Awarded']) return 0;
  world.flags[key + 'Awarded'] = true;
  const pts = SCORES[key] || 0;
  world.score += pts;
  return pts;
}

export function say(world, speaker, text) {
  world.dialogue = { speaker, text, until: world.time + 7 };
  world.status = speaker ? speaker + ': ' + text : text;
}

export function lanternsLitCount(world) {
  let n = 0;
  if (world.flags.squareLit) n++;
  if (world.flags.dockLit) n++;
  if (world.flags.lampLit) n++;
  return n;
}

export function objectivesDone(world) {
  const f = world.flags;
  return {
    board: f.boardRead,
    feedMochi: f.mochiFed,
    drawer: f.drawerOpen,
    trade: f.traded,
    flint: f.flintTaken,
    fixJetty: f.jettyFixed,
    cloth: f.clothTaken,
    lightSquare: f.squareLit,
    lightDock: f.dockLit,
    lever: f.leverPulled,
  };
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}
