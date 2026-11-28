// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the painter scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 636 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How many pixels of running make one metre of escape distance. */
export const PX_PER_METRE = 50;

/** The finish line: reach this distance and the turkey is safe. */
export const ESCAPE_METRES = 1200;

export const LIVES = 3;

export const TURKEY = {
  x: 230,
  width: 62,
  height: 58,
  slideHeight: 34,
  jumpSpeed: 1080,
  doubleJumpSpeed: 900,
  gravity: 2500,
};

/** The farmer starts this far behind the turkey, in pixels. */
export const FARMER = {
  startGap: 170,
  gainPerSecond: 7,
  hitPenalty: 75,
  cornBonus: 14,
  dodgeBonus: 5,
};

/** Base running speed, in pixels per second, and how it grows. */
export const RUN = {
  baseSpeed: 380,
  speedPerMetre: 0.22,
  maxSpeed: 640,
};

export const POINTS = { corn: 25, dodge: 5, metre: 10 };

/**
 * Obstacle kinds. `jump` ones are cleared by jumping over them, `slide`
 * ones by sliding under them. Height is measured up from the ground.
 */
export const OBSTACLES = {
  oven: { width: 88, height: 104, jump: true, weight: 3 },
  knife: { width: 74, height: 46, jump: true, weight: 3 },
  fence: { width: 58, height: 66, jump: true, weight: 2 },
  hay: { width: 80, height: 52, jump: true, weight: 2 },
  // A low barn gate: a tall beam from `beamTop` down to `gap` above the
  // ground. Jumping into the beam hurts; sliding under the gap clears it.
  gate: { width: 70, beamTop: 220, gap: 44, jump: false, weight: 2 },
};

/** Stage bands by distance: name, and how often each obstacle kind appears. */
export const STAGES = [
  { from: 0, name: 'Farmyard', oven: 1, knife: 2, fence: 3, hay: 3, gate: 1 },
  { from: 400, name: 'Barnyard', oven: 2, knife: 3, fence: 2, hay: 2, gate: 2 },
  { from: 800, name: 'Kitchen Yard', oven: 4, knife: 3, fence: 1, hay: 1, gate: 2 },
];

export const SPAWN = {
  firstGapSeconds: 1.1,
  minGapSeconds: 0.85,
  maxGapSeconds: 1.6,
  cornChance: 0.45,
};

export const BEST_KEY = 'gobble-dash-best';

/** Autumn palette for the painter. */
export const PALETTE = {
  skyTop: '#f7b733',
  skyBottom: '#fc4a1a',
  sun: '#ffe9a8',
  hillFar: '#b4762e',
  hillNear: '#8a5a1d',
  ground: '#a06a28',
  groundTop: '#c98f3d',
  barn: '#a33b2e',
  barnRoof: '#6e2a20',
  tree: '#5d7a2a',
  treeTrunk: '#6b4423',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4420',
  turkeyHead: '#f2e3c6',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#c0392b',
  turkeyTail: '#b4762e',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d6d',
  farmerHat: '#e8c96a',
  farmerSkin: '#e8b98a',
  ovenBody: '#4a4a52',
  ovenDoor: '#2b2b31',
  ovenGlow: '#ff9a3c',
  knifeBlade: '#d7dde6',
  knifeHandle: '#5b3a1e',
  fenceWood: '#7a5230',
  hayGold: '#e0aa3e',
  cornYellow: '#ffd23e',
  hudBg: 'rgba(40, 20, 8, 0.82)',
  hudText: '#fff3d6',
  titleText: '#fff3d6',
  dangerText: '#ff5a3c',
};
