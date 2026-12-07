// The Clockmaker's Attic — the mutable play state.
//
// One plain object holds everything the puzzles read and write: where Pip
// is standing, what is in the four pockets, which puzzle flags are set,
// where the clock hands point, and what is being said. The puzzle rules
// themselves live in world.js; this file only owns the shape of the data
// and the small helpers the rules call to change it.

export function createState() {
  const flags = {
    keyTaken: false,
    oilTaken: false,
    drawerOpen: false,
    cogTaken: false,
    clockOiled: false,
    cogFitted: false,
    chartRead: false,
    stargazed: false,
    timeSet: false,
    clockWound: false,
  };

  return {
    scene: 'attic',
    inventory: [],
    selected: null,
    flags,
    hands: { hour: 12, minute: 0 },
    settingTime: false,
    score: 0,
    moves: 0,
    won: false,
    dialogue: {
      speaker: 'Pip',
      text: 'Midnight came and went, and the Great Star Clock never struck. The lanterns are going out one by one — and Master Bramble is asleep in his chair. I will have to wake the clock myself.',
    },
    notice: '',
    log: [],
  };
}

// True when the named pocket already holds the item.
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// Slip an item into a pocket, unless it is already there.
export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) {
    state.inventory.push(itemId);
  }
}

// Bank points for a solved step and leave a line in the adventure log.
export function addScore(state, points, label) {
  state.score += points;
  state.log.push(`+${points} — ${label}`);
}

// Show a short floating note under the dialogue, or clear it with ''.
export function note(state, text) {
  state.notice = text;
}

// Put new words in the dialogue box, spoken by the named character.
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}
