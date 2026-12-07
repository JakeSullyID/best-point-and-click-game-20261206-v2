// puzzles.js — the use rules: what a click does, what an item does on a
// hotspot, the wrong-use refusals, and when an objective completes.
// Every rule reads the world's flags, so the same action can answer
// differently after the player has done something (NPC memory).

import { MAX_PARTICLES } from './config.js';
import { LINES, REFUSALS, endingFor, lanternLitLine } from './story.js';
import { addItem, award, hasItem, removeItem, say } from './world.js';

function line(G, entry) {
  say(G.world, entry.speaker, entry.text);
}

function pickup(G) {
  if (G.sound) G.sound.pickup();
}

function chime(G) {
  if (G.sound) G.sound.chime();
}

function swell(G) {
  if (G.sound) G.sound.swell();
}

function buzz(G) {
  if (G.sound) G.sound.buzz();
}

export function spawnSparks(world, x, y, n) {
  for (let i = 0; i < n && world.particles.length < MAX_PARTICLES; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 120;
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      life: 0.9 + Math.random() * 0.6,
      max: 1.5,
      size: 2 + Math.random() * 3,
      color: '#ffd76a',
    });
  }
}

// One lantern, three states: dry, oiled, lit. Oil and flint are never consumed.
function tryLight(G, litFlag, scoreKey, which) {
  const w = G.world;
  if (w.flags[litFlag]) {
    line(G, LINES.lanternAlready);
    return;
  }
  if (!hasItem(w, 'oil')) {
    if (hasItem(w, 'flint')) line(G, REFUSALS.nothingToBurn);
    else line(G, LINES.lampDry);
    buzz(G);
    return;
  }
  if (!hasItem(w, 'flint')) {
    line(G, REFUSALS.needsSpark);
    buzz(G);
    return;
  }
  w.flags[litFlag] = true;
  award(w, scoreKey);
  line(G, lanternLitLine(w, which));
  swell(G);
}

// The great lamp is filled first, then lit.
function tryGreatLamp(G) {
  const w = G.world;
  if (w.flags.lampLit) {
    line(G, LINES.lanternAlready);
    return;
  }
  if (!w.flags.lampFilled) {
    if (!hasItem(w, 'oil')) {
      line(G, LINES.lampEmpty);
      buzz(G);
      return;
    }
    w.flags.lampFilled = true;
    award(w, 'fillLamp');
    line(G, LINES.lampFilled);
    chime(G);
    return;
  }
  if (!hasItem(w, 'flint')) {
    line(G, REFUSALS.needsSpark);
    buzz(G);
    return;
  }
  w.flags.lampLit = true;
  award(w, 'lightLamp');
  line(G, LINES.lampLit);
  spawnSparks(w, 640, 330, 40);
  swell(G);
}

function cleanLens(G) {
  const w = G.world;
  if (w.flags.lensClean) {
    line(G, LINES.lensDone);
    return;
  }
  if (!w.flags.gullGone) {
    // The gull only steals what Lila is holding: with no cloth it just
    // guards the lens, and shooing it is the way through.
    if (hasItem(w, 'cloth')) {
      removeItem(w, 'cloth');
      w.flags.clothTaken = false;
      line(G, LINES.gullSnatch);
    } else {
      line(G, LINES.gullBlocks);
    }
    buzz(G);
    return;
  }
  if (!hasItem(w, 'cloth')) {
    line(G, LINES.lensNoCloth);
    buzz(G);
    return;
  }
  w.flags.lensClean = true;
  award(w, 'cleanLens');
  line(G, LINES.lensClean);
  chime(G);
}

function pullLever(G) {
  const w = G.world;
  if (!w.flags.lampLit) {
    line(G, LINES.leverLocked);
    buzz(G);
    return;
  }
  if (w.flags.leverPulled) return;
  w.flags.leverPulled = true;
  award(w, 'lever');
  w.ending = endingFor(w);
  line(G, LINES.leverPull);
  spawnSparks(w, 640, 300, 60);
  swell(G);
  G.screen = 'win';
  if (G.sound) G.sound.fanfare();
}

// Using an inventory item on a hotspot. Returns true when something happened.
export function useItemOn(G, itemId, hs) {
  const w = G.world;
  const id = hs.id;
  switch (itemId) {
    case 'fish':
      if (id === 'mochi') return feedMochi(G);
      if (id === 'darma') { line(G, REFUSALS.notHungry); buzz(G); return true; }
      if (id === 'fountain') { line(G, REFUSALS.notForWishing); buzz(G); return true; }
      break;
    case 'key':
      if (id === 'stall') return openDrawer(G);
      if (id === 'cart') { line(G, REFUSALS.notYours); buzz(G); return true; }
      break;
    case 'coin':
      if (id === 'cart') return tradeCoin(G);
      if (id === 'fountain') { line(G, LINES.fountain); return true; }
      break;
    case 'oil':
      if (id === 'squareLantern') { tryLight(G, 'squareLit', 'lightSquare', 'square'); return true; }
      if (id === 'dockLantern') { tryLight(G, 'dockLit', 'lightDock', 'dock'); return true; }
      if (id === 'greatLamp') { tryGreatLamp(G); return true; }
      if (id === 'fountain') { line(G, REFUSALS.waterNoOil); buzz(G); return true; }
      break;
    case 'flint':
      if (id === 'squareLantern') { tryLight(G, 'squareLit', 'lightSquare', 'square'); return true; }
      if (id === 'dockLantern') { tryLight(G, 'dockLit', 'lightDock', 'dock'); return true; }
      if (id === 'greatLamp') { tryGreatLamp(G); return true; }
      if (id === 'crates' || id === 'stall' || id === 'boat') { line(G, REFUSALS.noSparkHere); buzz(G); return true; }
      break;
    case 'rope':
      if (id === 'jetty') return fixJetty(G);
      if (id === 'squareLantern' || id === 'dockLantern' || id === 'greatLamp') {
        line(G, REFUSALS.wontHoldFlame); buzz(G); return true;
      }
      if (id === 'boat') { line(G, REFUSALS.alreadyTied); return true; }
      break;
    case 'cloth':
      if (id === 'lens') { cleanLens(G); return true; }
      if (id === 'greatLamp') { line(G, REFUSALS.noPolish); buzz(G); return true; }
      break;
    default:
      break;
  }
  line(G, REFUSALS.generic);
  return true;
}

function feedMochi(G) {
  const w = G.world;
  if (w.flags.mochiFed) {
    line(G, LINES.mochiPurr);
    return true;
  }
  w.flags.mochiFed = true;
  addItem(w, 'key');
  award(w, 'feedMochi');
  line(G, LINES.mochiFed);
  chime(G);
  return true;
}

function openDrawer(G) {
  const w = G.world;
  if (w.flags.drawerOpen) {
    line(G, LINES.grandmother);
    return true;
  }
  w.flags.drawerOpen = true;
  w.flags.coinTaken = true;
  addItem(w, 'coin');
  award(w, 'drawer');
  line(G, LINES.drawerOpen);
  chime(G);
  return true;
}

function tradeCoin(G) {
  const w = G.world;
  if (w.flags.traded) {
    line(G, LINES.ratnaAfter);
    return true;
  }
  w.flags.traded = true;
  removeItem(w, 'coin');
  addItem(w, 'oil');
  award(w, 'trade');
  line(G, LINES.tradeDone);
  chime(G);
  return true;
}

function fixJetty(G) {
  const w = G.world;
  if (w.flags.jettyFixed) {
    line(G, LINES.jettyDone);
    return true;
  }
  w.flags.jettyFixed = true;
  removeItem(w, 'rope');
  award(w, 'fixJetty');
  line(G, LINES.jettyFixed);
  chime(G);
  return true;
}

// The default action of a hotspot when no item is selected.
export function activateHotspot(G, hs) {
  const w = G.world;
  const id = hs.id;
  switch (id) {
    case 'board':
      if (!w.flags.boardRead) {
        w.flags.boardRead = true;
        award(w, 'board');
        line(G, LINES.boardFirst);
        chime(G);
      } else line(G, LINES.boardAgain);
      return;
    case 'stall':
      if (!w.flags.fishTaken) {
        w.flags.fishTaken = true;
        addItem(w, 'fish');
        award(w, 'fish');
        line(G, LINES.fishTake);
        pickup(G);
        return;
      }
      if (!w.flags.drawerOpen) {
        if (hasItem(w, 'key')) { openDrawer(G); return; }
        line(G, LINES.drawerLocked);
        return;
      }
      if (!w.flags.clothTaken) {
        w.flags.clothTaken = true;
        addItem(w, 'cloth');
        award(w, 'cloth');
        line(G, LINES.clothTake);
        pickup(G);
        return;
      }
      line(G, LINES.grandmother);
      return;
    case 'fountain':
      line(G, LINES.fountain);
      return;
    case 'cart':
      if (!w.flags.traded) {
        if (hasItem(w, 'coin')) { tradeCoin(G); return; }
        line(G, LINES.haggleBefore);
        return;
      }
      line(G, LINES.ratnaAfter);
      return;
    case 'mochi':
      if (!w.flags.mochiFed) {
        if (hasItem(w, 'fish')) { feedMochi(G); return; }
        line(G, LINES.mochiGuards);
        return;
      }
      line(G, LINES.mochiPurr);
      return;
    case 'squareLantern':
      tryLight(G, 'squareLit', 'lightSquare', 'square');
      return;
    case 'dockLantern':
      tryLight(G, 'dockLit', 'lightDock', 'dock');
      return;
    case 'greatLamp':
      tryGreatLamp(G);
      return;
    case 'lens':
      cleanLens(G);
      return;
    case 'gull':
      if (!w.flags.gullGone) {
        w.flags.gullGone = true;
        line(G, LINES.gullShoo);
        chime(G);
      }
      return;
    case 'lever':
      pullLever(G);
      return;
    case 'logbook':
      line(G, LINES.logbook);
      return;
    case 'darma':
      if (!w.flags.jettyFixed) { line(G, LINES.darmaBroken); return; }
      if (!w.flags.charmGiven) {
        w.flags.charmGiven = true;
        line(G, LINES.darmaFixed);
        chime(G);
        return;
      }
      line(G, LINES.darmaAfter);
      return;
    case 'boat':
      line(G, w.flags.jettyFixed ? LINES.boatAfter : LINES.boatBefore);
      return;
    case 'crates':
      if (!w.flags.flintTaken) {
        w.flags.flintTaken = true;
        addItem(w, 'flint');
        award(w, 'flint');
        line(G, LINES.cratesFlint);
        pickup(G);
        return;
      }
      if (!w.flags.ropeTaken) {
        w.flags.ropeTaken = true;
        addItem(w, 'rope');
        award(w, 'rope');
        line(G, LINES.cratesRope);
        pickup(G);
        return;
      }
      line(G, LINES.cratesEmpty);
      return;
    case 'jetty':
      if (!w.flags.jettyFixed) {
        if (hasItem(w, 'rope')) { fixJetty(G); return; }
        line(G, LINES.jettyBroken);
        return;
      }
      line(G, LINES.jettyDone);
      return;
    case 'gauge':
      line(G, LINES.gauge);
      return;
    case 'exitDock':
      G.goScene('dock');
      return;
    case 'exitMarket':
      G.goScene('market');
      return;
    case 'exitTower':
      G.goScene('tower');
      return;
    case 'stairsDown':
      G.goScene('market');
      return;
    default:
      return;
  }
}
