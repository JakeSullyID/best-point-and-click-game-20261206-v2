// main.js — boot, the fixed-step loop, screens, ?shot staging and the
// window.__game test API a headless playtest drives with real pointer events.

import { H, W } from './config.js';
import { HOTSPOTS, SCENE_GROUND_Y, createWorld, lanternsLitCount } from './world.js';
import { hashSeed } from './random.js';
import { attachInput, updateWalk } from './input.js';
import { draw, inventorySlotRect } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const SEED = hashSeed(params.get('seed') || 7);
const SHOT = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const SCENE_ENTRY_X = { market: 640, dock: 100, tower: 140 };

const G = {
  world: null,
  sound: null,
  screen: 'title',
  muted: false,
  hover: null,
  mouse: { x: 0, y: 0 },
  best: 0,
};

G.sound = createSound(() => G.muted);

G.reset = function reset() {
  G.world = createWorld(SEED);
  G.world.lila.y = SCENE_GROUND_Y[G.world.scene];
  G.screen = 'play';
  G.hover = null;
  G.mouse = { x: 0, y: 0 };
};

G.goScene = function goScene(name) {
  const w = G.world;
  w.scene = name;
  w.lila.x = SCENE_ENTRY_X[name];
  w.lila.tx = SCENE_ENTRY_X[name];
  w.lila.y = SCENE_GROUND_Y[name];
  w.lila.walking = false;
  w.pending = null;
  w.status = 'You are at ' + name + '.';
  if (G.sound) G.sound.blip();
};

function updateParticles(dt) {
  const ps = G.world.particles;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 50 * dt;
    if (p.life <= 0) ps.splice(i, 1);
  }
}

function update(dt) {
  const w = G.world;
  w.time += dt;
  if (G.screen === 'play') updateWalk(G, dt);
  updateParticles(dt);
  if (w.score > G.best) G.best = w.score;
  if (statusEl && statusEl.textContent !== w.status) statusEl.textContent = w.status;
}

const STEP = 1 / 60;
let acc = 0;
let last = performance.now();
let paints = 0;

function frame(now) {
  // Schedule the next frame first: a render error must never kill the loop.
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  draw(G, ctx);
  paints++;
  if (SHOT && paints >= 2 && !window.__shotReady) window.__shotReady = true;
}

function clickAt(x, y) {
  const r = canvas.getBoundingClientRect();
  const clientX = r.left + (x / W) * r.width;
  const clientY = r.top + (y / H) * r.height;
  canvas.dispatchEvent(new PointerEvent('pointerdown', {
    bubbles: true, cancelable: true, clientX, clientY, pointerId: 1, isPrimary: true,
  }));
}

window.__game = {
  get world() { return G.world; },
  get input() { return { selected: G.world.selected, hover: G.hover }; },
  get screen() { return G.screen; },
  get best() { return G.best; },
  scene() { return G.world.scene; },
  hotspots() {
    const w = G.world;
    const list = HOTSPOTS[w.scene] || [];
    return list.map((h) => ({
      id: h.id,
      label: w.selected ? 'Use ' + w.selected + ' on ' + h.label : h.verb + ' ' + h.label,
      cx: h.cx,
      cy: h.cy,
    }));
  },
  slot(i) {
    const r = inventorySlotRect(i);
    return { x: r.x, y: r.y, w: r.w, h: r.h, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
  },
  lila() {
    const l = G.world.lila;
    return { x: l.x, y: l.y, walking: l.walking };
  },
  lanterns() { return lanternsLitCount(G.world); },
  goScene(name) { G.goScene(name); },
  clickAt,
};

G.reset();
attachInput(G, canvas);

if (SHOT) {
  try {
    stageShot(G, SHOT);
    G.screen = SHOT === 'win' ? 'win' : 'play';
  } catch (err) {
    document.title = 'shot failed: ' + err.message;
    throw err;
  }
} else {
  G.screen = 'title';
}

requestAnimationFrame(frame);
