// config.js — constants for The Lanterns of Pasar Senja.
// Canvas size, palette, score table, item definitions, ranks.

export const W = 1280;
export const H = 720;
export const GROUND_Y = 598;
export const WALK_SPEED = 640; // px per second, so a cross-scene walk stays near one second
export const MAX_PARTICLES = 400; // lantern sparks are capped so a win burst stays cheap
export const INVENTORY_Y = 648;
export const INVENTORY_H = 72;
export const DIALOGUE_Y = 540;
export const DIALOGUE_H = 96;

// Dusk-market palette: amber square, teal canal, deep-blue tower night.
export const COLORS = {
  skyMarketTop: '#3d2b5c',
  skyMarketMid: '#b85c38',
  skyMarketLow: '#e8a34c',
  skyDockTop: '#123a4a',
  skyDockMid: '#1f6f6b',
  skyDockLow: '#e0703c',
  skyTowerTop: '#0a1030',
  skyTowerMid: '#1c2a5e',
  skyTowerLow: '#3a2a6e',
  groundMarket: '#5a3d2b',
  groundDock: '#4a3a28',
  groundTower: '#232344',
  wood: '#7a5230',
  woodDark: '#54371f',
  clothRed: '#c0392b',
  gold: '#f4c542',
  cream: '#f7ead1',
  ink: '#241a12',
  teal: '#2a9d8f',
  water: '#1d6f74',
};

// Every objective awards points; the atomic awards sum to exactly 200.
export const SCORES = {
  board: 10,
  fish: 5,
  feedMochi: 10,
  drawer: 15,
  trade: 15,
  flint: 10,
  rope: 5,
  fixJetty: 10,
  cloth: 10,
  lightSquare: 20,
  lightDock: 20,
  cleanLens: 15,
  fillLamp: 15,
  lightLamp: 20,
  lever: 20,
};

export const TOTAL_SCORE = 200;

// The ten objectives, in story order, for the objectives tally.
export const OBJECTIVES = [
  { id: 'board', label: 'Read the notice board' },
  { id: 'feedMochi', label: 'Feed Mochi and win the brass key' },
  { id: 'drawer', label: 'Open the stall drawer' },
  { id: 'trade', label: 'Trade the coin for an oil can' },
  { id: 'flint', label: 'Find the flint striker' },
  { id: 'fixJetty', label: 'Mend the broken jetty' },
  { id: 'cloth', label: 'Take the lens cloth' },
  { id: 'lightSquare', label: 'Light the square lantern' },
  { id: 'lightDock', label: 'Light the dock lantern' },
  { id: 'lever', label: 'Light the great lamp and pull the lever' },
];

export const ITEMS = {
  fish: { id: 'fish', name: 'Fish', blurb: 'A silvery fish, still wriggling.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm brass, cut for a small lock.' },
  coin: { id: 'coin', name: 'Silver Coin', blurb: 'One bright coin, saved all week.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil. Never runs dry tonight.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Steel and flint. One good spark.' },
  rope: { id: 'rope', name: 'Rope', blurb: 'A stout coil of hemp rope.' },
  cloth: { id: 'cloth', name: 'Lens Cloth', blurb: 'Soft cotton for a dusty lens.' },
};

export const ITEM_ORDER = ['fish', 'key', 'coin', 'oil', 'flint', 'rope', 'cloth'];

export function rankFor(score) {
  if (score >= 180) return 'S';
  if (score >= 150) return 'A';
  if (score >= 110) return 'B';
  return 'C';
}
