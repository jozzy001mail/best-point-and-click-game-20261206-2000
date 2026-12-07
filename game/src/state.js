// Game state: plain data only, no DOM. The render layer reads this and the
// logic layer (world.js) mutates it through applyAction. Keeping state plain
// means the whole adventure can be played through in a Node smoke test.

export function createState() {
  return {
    scene: 'attic',
    // Inventory holds item ids in the order they were picked up.
    inventory: [],
    // The id of the selected inventory item, or null.
    selected: null,
    // Puzzle flags, each set once by the action that earns it.
    flags: {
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
    },
    // The clock hands as the player has set them (12-hour face).
    hands: { hour: 12, minute: 0 },
    // True while the player is setting the hands on the clock face.
    settingTime: false,
    score: 0,
    moves: 0,
    won: false,
    // Dialogue bar: { speaker, text } shown under the scene.
    dialogue: {
      speaker: 'Pip',
      text: 'The Great Star Clock stopped at midnight, and the town lanterns are fading. Master Bramble just snores. I will have to fix it myself.',
    },
    // Short-lived notice line (e.g. "That needs the brass key.").
    notice: '',
    // Log of what happened, newest last; the win screen reads from it.
    log: [],
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function addScore(state, points, reason) {
  state.score += points;
  state.log.push(`+${points} — ${reason}`);
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
  state.notice = '';
}

export function note(state, text) {
  state.notice = text;
}
