// story.js — every dialogue line, NPC memory line, refusal and ending.
// NPCs remember what Lila did: each line is chosen from the world's flags.

export const LINES = {
  intro: {
    speaker: 'Lila',
    text: 'Three great lanterns, one dusk. Light them all before the midnight tide!',
  },
  boardFirst: {
    speaker: 'Notice board',
    text: 'TONIGHT: light the square lantern, the dock lantern and the great lamp — or the tide takes the market lights.',
  },
  boardAgain: {
    speaker: 'Notice board',
    text: 'Three lanterns. Square, dock, tower. You have read it twice now — go light them!',
  },
  fishTake: {
    speaker: 'Lila',
    text: 'A silvery fish for the stall cat. Grandmother always says: feed a cat, and it remembers.',
  },
  mochiGuards: {
    speaker: 'Mochi',
    text: 'Mochi guards the brass key. Her tail flicks: no fish, no key.',
  },
  mochiFed: {
    speaker: 'Mochi',
    text: 'Mochi purrs, eats half the fish, and drops the brass key at your feet. She will follow you now.',
  },
  mochiPurr: {
    speaker: 'Mochi',
    text: 'Mochi purrs and trots after you, tail high. A fed cat is a loyal cat.',
  },
  drawerLocked: {
    speaker: 'Lila',
    text: 'The stall drawer is locked. A brass key would open it — Mochi seems to know where one is.',
  },
  drawerOpen: {
    speaker: 'Lila',
    text: 'The brass key turns! Inside: one bright silver coin, saved for lamp oil.',
  },
  clothTake: {
    speaker: 'Lila',
    text: 'A soft lens cloth. The tower lens has not been cleaned in years.',
  },
  grandmother: {
    speaker: 'Grandmother',
    text: 'Light them all, little one. Your grandfather lit these same lanterns when he was your age.',
  },
  fountain: {
    speaker: 'Lila',
    text: 'Coins glint under the fountain water — wishes from a hundred market days.',
  },
  haggleBefore: {
    speaker: 'Bu Ratna',
    text: 'Oil? Oil costs a silver coin, little lantern-keeper. No coin, no oil — the market has rules.',
  },
  tradeDone: {
    speaker: 'Bu Ratna',
    text: 'The oil is yours, little lantern-keeper. One can lights every lantern in Pasar Senja.',
  },
  ratnaAfter: {
    speaker: 'Bu Ratna',
    text: 'Go on — the dusk will not wait for haggling. Light them all, and come tell me after.',
  },
  darmaBroken: {
    speaker: 'Pak Darma',
    text: 'The jetty is broken — no one passes. My boat waits, but the planks will not hold a child.',
  },
  darmaFixed: {
    speaker: 'Pak Darma',
    text: 'You mended my jetty with your own hands! Take this lucky charm — the tide favours the kind.',
  },
  darmaAfter: {
    speaker: 'Pak Darma',
    text: 'The tide is turning, but the lanterns will hold it back. Row with me when the lights are lit.',
  },
  boatBefore: {
    speaker: 'Lila',
    text: "Pak Darma's boat bobs on the teal water, waiting for a jetty that holds.",
  },
  boatAfter: {
    speaker: 'Lila',
    text: 'The boat is ready. When the three lanterns burn, Pak Darma will row out to meet the tide.',
  },
  cratesFlint: {
    speaker: 'Lila',
    text: 'Under the tarpaulin: a flint striker! Steel and flint — one good spark lights anything.',
  },
  cratesRope: {
    speaker: 'Lila',
    text: 'A stout coil of hemp rope. Strong enough to hold a broken jetty together.',
  },
  cratesEmpty: {
    speaker: 'Lila',
    text: 'Only sawdust and old nets now. The crates have given up their secrets.',
  },
  jettyBroken: {
    speaker: 'Lila',
    text: 'Two planks are gone and one hangs by a nail. Rope could lash this together.',
  },
  jettyFixed: {
    speaker: 'Lila',
    text: 'The rope holds! The jetty is firm underfoot again — Pak Darma can row at last.',
  },
  jettyDone: {
    speaker: 'Lila',
    text: 'The jetty holds firm. The tide can grumble all it likes.',
  },
  gauge: {
    speaker: 'Tide gauge',
    text: 'The gauge reads: HIGH TIDE AT MIDNIGHT. The water is already climbing the posts.',
  },
  squareLit: {
    speaker: 'Lila',
    text: 'The square lantern blooms amber! One light down — the market breathes again.',
  },
  dockLit: {
    speaker: 'Lila',
    text: 'The dock lantern catches, gold on teal water. Two lights down — the boats can see home.',
  },
  lanternAlready: {
    speaker: 'Lila',
    text: 'This lantern already burns bright. Its light is steady and warm.',
  },
  lampDry: {
    speaker: 'Lila',
    text: 'The lamp is dry and dark. It needs oil first, then a spark.',
  },
  gullShoo: {
    speaker: 'Lila',
    text: 'Shoo! The gull flaps off, grumbling, to bother the fishing boats instead.',
  },
  gullBlocks: {
    speaker: 'Lila',
    text: 'The gull hisses and guards the lens. Shoo it away before you clean anything.',
  },
  gullSnatch: {
    speaker: 'Gull',
    text: 'The gull snatches the lens cloth and drops it — no! It is gone. The stall has another, if you go back.',
  },
  lensNoCloth: {
    speaker: 'Lila',
    text: 'The lens is grey with dust. A soft cloth would clean it — Grandmother keeps one at the stall.',
  },
  lensClean: {
    speaker: 'Lila',
    text: 'The lens shines like a held moon. Now the great lamp can throw its light across the whole bay.',
  },
  lensDone: {
    speaker: 'Lila',
    text: 'The lens is spotless. It catches the starlight and throws it back.',
  },
  lampEmpty: {
    speaker: 'Lila',
    text: 'The great lamp is empty. Pour in the oil, then strike the flint.',
  },
  lampFilled: {
    speaker: 'Lila',
    text: 'Oil glugs into the great lamp. It is full — one spark and the whole tower will glow.',
  },
  lampLit: {
    speaker: 'Lila',
    text: 'The great lamp ROARS to life! Its beam sweeps the bay — three lights, burning together.',
  },
  leverLocked: {
    speaker: 'Lila',
    text: 'The lever is stiff and cold. The great lamp must burn before it will move.',
  },
  leverPull: {
    speaker: 'Lila',
    text: 'The lever swings down — and every lantern in Pasar Senja answers at once!',
  },
  logbook: {
    speaker: 'Logbook',
    text: "'Keeper's note: the three lanterns only shine together. One alone is a candle; three are a sunrise.'",
  },
  stairs: {
    speaker: 'Lila',
    text: 'Stone stairs wind down to the market square, smelling of rain and fried bananas.',
  },
};

// Wrong-use refusals: each is a distinct line, and none awards points.
export const REFUSALS = {
  needsSpark: { speaker: 'Lila', text: 'It needs a spark first.' },
  nothingToBurn: { speaker: 'Lila', text: 'Nothing to burn yet.' },
  notYours: { speaker: 'Bu Ratna', text: 'Not yours to open.' },
  wontHoldFlame: { speaker: 'Lila', text: "That won't hold a flame." },
  notHungry: { speaker: 'Pak Darma', text: "He's not hungry — he's watching the tide." },
  noSparkHere: { speaker: 'Lila', text: 'No spark needed here.' },
  notForWishing: { speaker: 'Lila', text: 'The fish is not for wishing.' },
  alreadyTied: { speaker: 'Lila', text: 'The boat is already tied.' },
  noPolish: { speaker: 'Lila', text: "The lamp doesn't need polishing." },
  waterNoOil: { speaker: 'Lila', text: "The water doesn't need oil." },
  generic: { speaker: 'Lila', text: 'That does not work here.' },
};

export function lanternLitLine(world, which) {
  const lit = (world.flags.squareLit ? 1 : 0) + (world.flags.dockLit ? 1 : 0) + (world.flags.lampLit ? 1 : 0);
  const flavor = which === 'square'
    ? 'The square lantern blooms amber!'
    : 'The dock lantern catches, gold on teal water.';
  if (lit >= 3) return { speaker: 'Lila', text: `${flavor} Three lights, burning together.` };
  const count = lit === 1 ? 'One light down' : 'Two lights down';
  const tail = which === 'square' ? ' — the market breathes again.' : ' — the boats can see home.';
  return { speaker: 'Lila', text: `${flavor} ${count}${tail}` };
}

export const ENDINGS = {
  best: {
    title: 'The Market Shines',
    text: 'Three lanterns burn, Mochi purrs at your feet, and Pak Darma rows out to meet the tide. Pasar Senja will remember this dusk — and so will you.',
  },
  three: {
    title: 'Three Lights',
    text: 'Three lanterns burn over the bay. The market is saved — though a kinder dusk might have shone brighter.',
  },
  two: {
    title: 'Two Lights, One Dark',
    text: 'Two lanterns burn, but one stands dark. The market glows — and waits for the light you did not kindle.',
  },
  one: {
    title: 'A Single Light',
    text: 'One lantern burns alone against the tide. It is a beginning, not an ending. The market believes in second tries.',
  },
};

export function endingFor(world) {
  const lit = (world.flags.squareLit ? 1 : 0) + (world.flags.dockLit ? 1 : 0) + (world.flags.lampLit ? 1 : 0);
  const kind = world.flags.mochiFed && world.flags.jettyFixed;
  if (lit >= 3) return kind ? ENDINGS.best : ENDINGS.three;
  if (lit === 2) return ENDINGS.two;
  return ENDINGS.one;
}
