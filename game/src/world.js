// The world: every hotspot, item and puzzle rule of the adventure.
// DOM-free on purpose — applyAction(state, hotspotId, usedItemId) is the whole
// game, and a Node test can play it from the first click to the win screen.
//
// Hotspot ids are stable: the renderer draws them from HOTSPOTS and the input
// layer passes the clicked id back here. A hotspot's `when` decides whether it
// shows at all; `use` names the item ids it accepts, and `action` is what a
// plain click does.

import { MINUTE_STEPS, SCORE, TRUE_HOUR, TRUE_MINUTE } from './config.js';
import { addItem, addScore, hasItem, note, say } from './state.js';

export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'Small, warm, and heavier than it looks.' },
  oil: { name: 'Oil Can', blurb: 'Clock oil, thin as water, smelling of rain.' },
  cog: { name: 'Brass Cog', blurb: 'Eight teeth, one chipped. It should still turn.' },
  chart: { name: 'Star Chart', blurb: 'Ink stars on old paper. The true time is marked.' },
};

// The hint chain Master Bramble gives, in order, as the player gets stuck.
export const HINTS = [
  'Bramble: Hrmm? The clock, boy. It stopped at midnight. A clock needs three things: oil for its throat, a cog for its heart, and the true time for its hands.',
  'Bramble: The drawer by my bench is locked. Keys hang where keys hang. You have eyes, use them.',
  'Bramble: Oil first, then the cog. A dry clock eats its own teeth, and I will not pay for new ones.',
  'Bramble: The true time is written in the sky, not in my head. Read the chart on the balcony, then set the hands.',
  'Bramble: Hands set? Then wind the pendulum and let it sing. Mind your fingers.',
];

export function hintIndex(state) {
  const f = state.flags;
  if (f.timeSet) return 4;
  if (f.chartRead) return 3;
  if (f.clockOiled && f.cogFitted) return 3;
  if (f.drawerOpen) return 2;
  if (f.keyTaken) return 1;
  return 0;
}

export const HOTSPOTS = {
  attic: [
    {
      id: 'key-hook',
      label: 'Brass Key',
      shape: { kind: 'circle', cx: 230, cy: 180, r: 34 },
      when: (s) => !s.flags.keyTaken,
      action: 'take-key',
    },
    {
      id: 'oil-shelf',
      label: 'Oil Can',
      shape: { kind: 'rect', x: 1005, y: 82, w: 72, h: 48 },
      when: (s) => !s.flags.oilTaken,
      action: 'take-oil',
    },
    {
      id: 'drawer',
      label: 'Locked Drawer',
      shape: { kind: 'rect', x: 330, y: 330, w: 150, h: 96 },
      use: ['key'],
      action: 'drawer',
    },
    {
      id: 'clock',
      label: 'Great Star Clock',
      shape: { kind: 'rect', x: 560, y: 120, w: 170, h: 300 },
      use: ['oil', 'cog'],
      action: 'clock',
    },
    {
      id: 'hour-hand',
      label: 'Hour Hand',
      shape: { kind: 'circle', cx: 645, cy: 205, r: 26 },
      when: (s) => s.settingTime,
      action: 'hour-hand',
    },
    {
      id: 'minute-hand',
      label: 'Minute Hand',
      shape: { kind: 'circle', cx: 645, cy: 250, r: 26 },
      when: (s) => s.settingTime,
      action: 'minute-hand',
    },
    {
      id: 'pendulum',
      label: 'Pendulum',
      shape: { kind: 'rect', x: 610, y: 330, w: 70, h: 80 },
      when: (s) => s.flags.clockOiled && s.flags.cogFitted && s.flags.timeSet && !s.flags.clockWound,
      action: 'wind',
    },
    {
      id: 'bramble',
      label: 'Master Bramble',
      shape: { kind: 'rect', x: 880, y: 300, w: 150, h: 130 },
      action: 'bramble',
    },
    {
      id: 'door',
      label: 'Balcony Door',
      shape: { kind: 'rect', x: 1150, y: 210, w: 84, h: 220 },
      action: 'go-balcony',
    },
  ],
  balcony: [
    {
      id: 'chart',
      label: 'Star Chart',
      shape: { kind: 'rect', x: 180, y: 180, w: 190, h: 140 },
      action: 'chart',
    },
    {
      id: 'telescope',
      label: 'Telescope',
      shape: { kind: 'rect', x: 620, y: 240, w: 220, h: 120 },
      action: 'telescope',
    },
    {
      id: 'door-back',
      label: 'Back Inside',
      shape: { kind: 'rect', x: 1080, y: 210, w: 84, h: 220 },
      action: 'go-attic',
    },
  ],
};

export function visibleHotspots(state) {
  return (HOTSPOTS[state.scene] ?? []).filter((h) => !h.when || h.when(state));
}

function setHandsDialogue(state) {
  const { hour, minute } = state.hands;
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  say(state, 'Pip', `The hands read ${hh}:${mm}. The chart says the true time is half past seven — click the hands to set them.`);
}

// One player move. Returns an event object the renderer and the sound layer
// read: { sound: 'click'|'pickup'|'success'|'chime'|'error', moved: bool }.
export function applyAction(state, hotspotId, usedItemId = null) {
  const f = state.flags;
  const hotspot = (HOTSPOTS[state.scene] ?? []).find((h) => h.id === hotspotId);
  if (!hotspot || state.won) return { sound: 'error', moved: false };

  // Using an inventory item on a hotspot.
  if (usedItemId) {
    // Guard: only an item the player actually holds may be used, and an
    // unknown item id must never crash the lookup below
    // (ITEMS[usedItemId].name) — refuse it cleanly instead.
    if (!ITEMS[usedItemId] || !hasItem(state, usedItemId)) {
      note(state, 'You do not have that.');
      return { sound: 'error', moved: false };
    }
    state.selected = null;
    if (!hotspot.use || !hotspot.use.includes(usedItemId)) {
      note(state, `The ${ITEMS[usedItemId].name.toLowerCase()} does nothing there.`);
      return { sound: 'error', moved: false };
    }
    state.moves += 1;
    if (hotspotId === 'drawer' && usedItemId === 'key') {
      if (f.drawerOpen) {
        note(state, 'The drawer is already open.');
        return { sound: 'click', moved: false };
      }
      f.drawerOpen = true;
      addScore(state, SCORE.openDrawer, 'unlocked the drawer');
      say(state, 'Pip', 'The key turns with a soft click. Inside the drawer: a brass cog, wrapped in cloth. The clock\u2019s missing heart!');
      return { sound: 'success', moved: true };
    }
    if (hotspotId === 'clock' && usedItemId === 'oil') {
      if (f.clockOiled) {
        note(state, 'The gears are already oiled and gleaming.');
        return { sound: 'click', moved: false };
      }
      f.clockOiled = true;
      addScore(state, SCORE.oilClock, 'oiled the star clock');
      say(state, 'Pip', 'The oil runs down the gears like honey. They sigh and loosen — the clock remembers how to move.');
      return { sound: 'success', moved: true };
    }
    if (hotspotId === 'clock' && usedItemId === 'cog') {
      if (!f.drawerOpen || !hasItem(state, 'cog')) {
        note(state, 'You need the brass cog from the drawer first.');
        return { sound: 'error', moved: false };
      }
      if (f.cogFitted) {
        note(state, 'The cog is already fitted and turning.');
        return { sound: 'click', moved: false };
      }
      f.cogFitted = true;
      state.inventory = state.inventory.filter((id) => id !== 'cog');
      addScore(state, SCORE.fitCog, 'fitted the brass cog');
      say(state, 'Pip', 'The cog slides home and meshes with the others. Eight teeth, one chipped — and it turns perfectly.');
      return { sound: 'success', moved: true };
    }
    return { sound: 'error', moved: false };
  }

  // A plain click on a hotspot.
  state.moves += 1;
  switch (hotspot.action) {
    case 'take-key': {
      f.keyTaken = true;
      addItem(state, 'key');
      addScore(state, SCORE.takeKey, 'took the brass key');
      say(state, 'Pip', 'The brass key, warm from the hook. Master Bramble keeps it where he can see it — and forget it.');
      return { sound: 'pickup', moved: true };
    }
    case 'take-oil': {
      f.oilTaken = true;
      addItem(state, 'oil');
      addScore(state, SCORE.takeOil, 'took the oil can');
      say(state, 'Pip', 'The oil can, still half full. Thin as water, smelling faintly of rain.');
      return { sound: 'pickup', moved: true };
    }
    case 'drawer': {
      if (!f.drawerOpen) {
        say(state, 'Pip', 'Locked. The little drawer in the workbench — something rattles inside when I shake it. It needs a key.');
        return { sound: 'click', moved: true };
      }
      if (!f.cogTaken) {
        f.cogTaken = true;
        addItem(state, 'cog');
        addScore(state, SCORE.takeCog, 'took the brass cog');
        say(state, 'Pip', 'A brass cog, wrapped in cloth. Eight teeth, one chipped. This must be the piece the clock lost.');
        return { sound: 'pickup', moved: true };
      }
      say(state, 'Pip', 'The drawer is empty now, except for dust and one very old biscuit.');
      return { sound: 'click', moved: true };
    }
    case 'clock': {
      if (f.clockOiled && f.cogFitted && f.chartRead && !f.timeSet) {
        state.settingTime = true;
        setHandsDialogue(state);
        return { sound: 'click', moved: true };
      }
      if (state.settingTime) {
        state.settingTime = false;
        say(state, 'Pip', 'I step back from the clock face. The hands wait where I left them.');
        return { sound: 'click', moved: true };
      }
      if (!f.clockOiled) {
        say(state, 'Pip', 'The Great Star Clock. Its gears are dry as bone and the pendulum hangs still. It needs oil before anything else.');
      } else if (!f.cogFitted) {
        say(state, 'Pip', 'The gears turn a little now — but there is a gap where a cog should be. Something is missing from its heart.');
      } else if (!f.chartRead) {
        say(state, 'Pip', 'The clock is ready to run, but its hands would only guess the time. I need the true time — the star chart on the balcony knows it.');
      } else {
        say(state, 'Pip', 'The clock waits, oiled and whole. Its hands want the true time.');
      }
      return { sound: 'click', moved: true };
    }
    case 'hour-hand': {
      if (!state.settingTime) return { sound: 'error', moved: false };
      state.hands.hour = (state.hands.hour % 12) + 1;
      checkTimeSet(state);
      return { sound: 'click', moved: true };
    }
    case 'minute-hand': {
      if (!state.settingTime) return { sound: 'error', moved: false };
      const i = MINUTE_STEPS.indexOf(state.hands.minute);
      state.hands.minute = MINUTE_STEPS[(i + 1) % MINUTE_STEPS.length];
      checkTimeSet(state);
      return { sound: 'click', moved: true };
    }
    case 'wind': {
      f.clockWound = true;
      state.won = true;
      state.settingTime = false;
      addScore(state, SCORE.windClock, 'wound the star clock');
      say(state, 'Pip', 'I pull the pendulum — and the Great Star Clock wakes. It strikes seven times, and every lantern in the town blooms gold.');
      return { sound: 'chime', moved: true };
    }
    case 'bramble': {
      say(state, 'Bramble', HINTS[hintIndex(state)].replace(/^Bramble: /, ''));
      return { sound: 'click', moved: true };
    }
    case 'go-balcony': {
      state.scene = 'balcony';
      state.settingTime = false;
      say(state, 'Pip', 'Cold air, and the sky spread out like a map. The star chart hangs by the rail, and the old telescope points at the moon.');
      return { sound: 'click', moved: true };
    }
    case 'go-attic': {
      state.scene = 'attic';
      say(state, 'Pip', 'Back in the warm attic. The clock waits, patient as ever.');
      return { sound: 'click', moved: true };
    }
    case 'chart': {
      if (!f.chartRead) {
        f.chartRead = true;
        addItem(state, 'chart');
        addScore(state, SCORE.readChart, 'read the star chart');
        say(state, 'Pip', 'The chart is marked in Master Bramble\u2019s hand: "TRUE TIME — half past seven." So the hands must read 7:30.');
        return { sound: 'success', moved: true };
      }
      say(state, 'Pip', '"TRUE TIME — half past seven." I have it by heart now.');
      return { sound: 'click', moved: true };
    }
    case 'telescope': {
      if (!f.stargazed) {
        f.stargazed = true;
        addScore(state, SCORE.stargaze, 'watched the moon through the telescope');
        say(state, 'Pip', 'Through the telescope the moon is close enough to touch — craters like thumbprints. Somewhere up there, the stars keep perfect time.');
        return { sound: 'success', moved: true };
      }
      say(state, 'Pip', 'The moon again. Beautiful, punctual, and no help at all with the clock.');
      return { sound: 'click', moved: true };
    }
    default:
      return { sound: 'error', moved: false };
  }
}

function checkTimeSet(state) {
  if (state.hands.hour === TRUE_HOUR && state.hands.minute === TRUE_MINUTE) {
    state.flags.timeSet = true;
    state.settingTime = false;
    addScore(state, SCORE.setTime, 'set the hands to 7:30');
    say(state, 'Pip', 'Half past seven — the hands click into place, and the clock seems to hold its breath. Now the pendulum, to wake it.');
  } else {
    setHandsDialogue(state);
  }
}
