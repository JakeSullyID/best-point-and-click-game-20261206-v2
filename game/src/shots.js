// shots.js — deterministic staged scenes for the four screenshots.
// Each shot plays the real rules forward from a fresh world through a
// scripted action list (no randomness, no shortcuts around the puzzles):
// Lila is placed at the hotspot and the same activate/use functions run
// that a player's click would run on arrival.

import { activateHotspot, useItemOn } from './puzzles.js';
import { hotspotById, say } from './world.js';
import { LINES } from './story.js';

function step(G, scene, hotspotId, itemId) {
  if (G.world.scene !== scene) G.goScene(scene);
  const hs = hotspotById(scene, hotspotId);
  if (!hs) throw new Error('shot: unknown hotspot ' + scene + '/' + hotspotId);
  G.world.lila.x = hs.walkX;
  G.world.lila.tx = hs.walkX;
  G.world.lila.walking = false;
  G.world.pending = null;
  if (itemId) useItemOn(G, itemId, hs);
  else activateHotspot(G, hs);
}

// The shared opening: read the board, take the fish, feed Mochi, open the
// drawer with the brass key, trade the coin for oil.
function opening(G) {
  step(G, 'market', 'board');
  step(G, 'market', 'stall');
  step(G, 'market', 'mochi');
  step(G, 'market', 'stall');
  step(G, 'market', 'cart');
}

function holdDialogue(G) {
  // Keep the staged line on screen while the screenshot is taken.
  G.world.dialogue.until = G.world.time + 120;
}

export function stageShot(G, name) {
  G.reset();
  const SHOT_STATUS = {
    start: 'Market square, mid-play: the notice board read, the fish taken, Mochi fed.',
    play: 'Canal dock, mid-play: the dock lantern lit, four items in the satchel.',
    tower: 'Lantern tower, mid-play: the great lamp lit, six items in the satchel.',
    win: 'The Market Shines: all three lanterns lit, score 200, rank S.',
  };
  G.world.status = SHOT_STATUS[name] || 'Staged scene ' + name + '.';
  if (name === 'start') {
    step(G, 'market', 'board');
    step(G, 'market', 'stall');
    step(G, 'market', 'mochi');
    holdDialogue(G);
    return;
  }
  if (name === 'play') {
    opening(G);
    step(G, 'dock', 'crates');
    step(G, 'dock', 'dockLantern');
    holdDialogue(G);
    return;
  }
  if (name === 'tower') {
    opening(G);
    step(G, 'dock', 'crates');
    step(G, 'dock', 'dockLantern');
    step(G, 'dock', 'crates');
    step(G, 'market', 'stall');
    step(G, 'market', 'squareLantern');
    step(G, 'tower', 'gull');
    step(G, 'tower', 'lens');
    step(G, 'tower', 'greatLamp');
    step(G, 'tower', 'greatLamp');
    holdDialogue(G);
    return;
  }
  if (name === 'win') {
    opening(G);
    step(G, 'dock', 'crates');
    step(G, 'dock', 'crates');
    step(G, 'dock', 'jetty');
    step(G, 'dock', 'dockLantern');
    step(G, 'market', 'stall');
    step(G, 'market', 'squareLantern');
    step(G, 'tower', 'gull');
    step(G, 'tower', 'lens');
    step(G, 'tower', 'greatLamp');
    step(G, 'tower', 'greatLamp');
    step(G, 'tower', 'lever');
    return;
  }
  throw new Error('shot: unknown shot ' + name);
}

export function shotIntro(G) {
  say(G.world, LINES.intro.speaker, LINES.intro.text);
}
