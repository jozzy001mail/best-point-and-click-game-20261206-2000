// The Clockmaker's Attic — configuration.
// One place for every number the puzzles, the score and the scenes agree on,
// so a tweak here stays consistent across logic, rendering and screenshots.

export const GAME_TITLE = "The Clockmaker's Attic";
export const GAME_TAGLINE = 'A point-and-click adventure in one small attic';

// The hour the Star Chart reveals: the hands must read half past seven.
export const TRUE_HOUR = 7;
export const TRUE_MINUTE = 30;

export const SCORE = {
  takeKey: 25,
  takeOil: 25,
  openDrawer: 50,
  takeCog: 50,
  oilClock: 100,
  fitCog: 100,
  readChart: 50,
  stargaze: 10,
  setTime: 100,
  windClock: 200,
};

export const SCENES = {
  attic: { name: 'The Attic', blurb: 'Master Bramble\u2019s workshop, smelling of oil and old wood.' },
  balcony: { name: 'The Balcony', blurb: 'Cold night air, and the whole sky to read.' },
};

// Minute steps the clock hands snap to when the player sets the time.
export const MINUTE_STEPS = [0, 15, 30, 45];
