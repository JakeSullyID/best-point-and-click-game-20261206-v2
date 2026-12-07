// input.js — pointer and keyboard input: hover labels, the custom cursor,
// inventory selection, and click-to-walk. A click on a hotspot sends Lila
// walking there; the use happens the moment she arrives.

import { ITEM_ORDER, WALK_SPEED } from './config.js';
import { HOTSPOTS } from './world.js';
import { activateHotspot, useItemOn } from './puzzles.js';
import { MUTE_RECT, PLAY_AGAIN_RECT, inventorySlotRect } from './render.js';

function toPlayfield(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) * (1280 / r.width),
    y: (clientY - r.top) * (720 / r.height),
  };
}

function hotspotAt(world, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const hs of HOTSPOTS[world.scene] || []) {
    const d = Math.hypot(hs.cx - x, hs.cy - y);
    if (d < hs.r && d < bestD) { best = hs; bestD = d; }
  }
  return best;
}

function slotAt(x, y) {
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    const r = inventorySlotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function attachInput(G, canvas) {
  // Read G.world fresh in every handler: G.reset() replaces the world
  // (Play Again, shot staging), and a captured reference would go stale.
  function updateHover(x, y) {
    G.mouse.x = x;
    G.mouse.y = y;
    const hs = G.screen === 'play' ? hotspotAt(G.world, x, y) : null;
    G.hover = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toPlayfield(canvas, e.clientX, e.clientY);
    updateHover(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toPlayfield(canvas, e.clientX, e.clientY);
    if (G.sound) G.sound.unlock();
    handleClick(G, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '7') {
      const i = Number(e.key) - 1;
      const id = ITEM_ORDER[i];
      if (G.world.inventory.includes(id)) {
        G.world.selected = G.world.selected === id ? null : id;
        if (G.sound) G.sound.blip();
      }
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      G.muted = !G.muted;
      return;
    }
    if (e.key === 'Escape') G.world.selected = null;
  });

  // Keep the hover label honest when the pointer leaves the canvas.
  canvas.addEventListener('pointerleave', () => {
    G.hover = null;
    canvas.style.cursor = 'default';
  });
}

export function handleClick(G, x, y) {
  const world = G.world;

  if (G.screen === 'title') {
    G.screen = 'play';
    if (G.sound) G.sound.blip();
    return;
  }
  if (G.screen === 'win') {
    const b = PLAY_AGAIN_RECT;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (G.reset) G.reset();
    }
    return;
  }

  // Mute toggle, top right.
  if (x >= MUTE_RECT.x && x <= MUTE_RECT.x + MUTE_RECT.w &&
      y >= MUTE_RECT.y && y <= MUTE_RECT.y + MUTE_RECT.h) {
    G.muted = !G.muted;
    return;
  }

  // Inventory strip: select or deselect an item.
  const slot = slotAt(x, y);
  if (slot >= 0) {
    const id = ITEM_ORDER[slot];
    if (world.inventory.includes(id)) {
      world.selected = world.selected === id ? null : id;
      if (G.sound) G.sound.blip();
    }
    return;
  }

  const hs = hotspotAt(world, x, y);
  if (hs) {
    // Walk there; the use happens on arrival.
    world.lila.tx = hs.walkX;
    world.lila.walking = true;
    world.lila.dir = hs.walkX >= world.lila.x ? 1 : -1;
    world.pending = { hotspotId: hs.id, itemId: world.selected };
    if (G.sound) G.sound.blip();
    return;
  }

  // Bare ground: just walk.
  world.lila.tx = Math.max(40, Math.min(1240, x));
  world.lila.walking = true;
  world.lila.dir = world.lila.tx >= world.lila.x ? 1 : -1;
  world.pending = null;
}

// Called every fixed step: move Lila, and fire the pending use on arrival.
export function updateWalk(G, dt) {
  const l = G.world.lila;
  if (!l.walking) return;
  const dx = l.tx - l.x;
  const step = WALK_SPEED * dt;
  l.step += dt * 11;
  if (Math.abs(dx) <= step) {
    l.x = l.tx;
    l.walking = false;
    const pending = G.world.pending;
    G.world.pending = null;
    if (pending) {
      const hs = HOTSPOTS[G.world.scene].find((h) => h.id === pending.hotspotId);
      if (hs) {
        if (pending.itemId) useItemOn(G, pending.itemId, hs);
        else activateHotspot(G, hs);
        G.world.selected = null;
      }
    }
    return;
  }
  l.x += Math.sign(dx) * step;
  l.dir = Math.sign(dx);
}
