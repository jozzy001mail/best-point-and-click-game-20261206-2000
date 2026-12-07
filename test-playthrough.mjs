// Smoke test: play The Clockmaker's Attic from the first click to the win
// screen using only the DOM-free logic modules (state.js, world.js).
// Run: node test-playthrough.mjs — exits non-zero on the first failed check.
import { createState, hasItem } from './game/src/state.js';
import { applyAction, visibleHotspots } from './game/src/world.js';
import { SCORE } from './game/src/config.js';

let failures = 0;
function check(cond, label) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures += 1;
}

const s = createState();

// The opening state shows the attic with its hotspots and an empty inventory.
check(s.scene === 'attic', 'starts in the attic');
check(s.inventory.length === 0, 'inventory starts empty');
check(visibleHotspots(s).some((h) => h.id === 'key-hook'), 'brass key hotspot visible');
check(visibleHotspots(s).some((h) => h.id === 'drawer'), 'drawer hotspot visible');
check(visibleHotspots(s).some((h) => h.id === 'clock'), 'clock hotspot visible');
check(visibleHotspots(s).some((h) => h.id === 'bramble'), 'Bramble hotspot visible');

// Wrong order is refused: the drawer needs the key.
let r = applyAction(s, 'drawer', 'oil');
check(r.sound === 'error' && !s.flags.drawerOpen, 'oil does nothing on the locked drawer');
r = applyAction(s, 'drawer');
check(s.moves > 0 && !s.flags.drawerOpen, 'locked drawer stays shut without the key');

// Take the key and the oil can.
applyAction(s, 'key-hook');
check(hasItem(s, 'key') && s.score === SCORE.takeKey, 'brass key picked up (+25)');
applyAction(s, 'oil-shelf');
check(hasItem(s, 'oil') && s.score === SCORE.takeKey + SCORE.takeOil, 'oil can picked up (+25)');

// Unlock the drawer with the key, take the cog.
r = applyAction(s, 'drawer', 'key');
check(s.flags.drawerOpen && r.sound === 'success', 'key unlocks the drawer');
applyAction(s, 'drawer');
check(hasItem(s, 'cog'), 'brass cog taken from the drawer');

// Oil the clock, then fit the cog.
r = applyAction(s, 'clock', 'oil');
check(s.flags.clockOiled && r.sound === 'success', 'gears oiled');
r = applyAction(s, 'clock', 'cog');
check(s.flags.cogFitted && !hasItem(s, 'cog') && r.sound === 'success', 'cog fitted, leaves the inventory');

// The clock will not set its hands until the true time is known.
r = applyAction(s, 'clock');
check(!s.settingTime, 'clock refuses time-setting before the chart is read');

// Balcony: read the chart, stargaze, come back.
applyAction(s, 'door');
check(s.scene === 'balcony', 'door leads to the balcony');
applyAction(s, 'chart');
check(s.flags.chartRead && hasItem(s, 'chart'), 'star chart read: true time is 7:30');
applyAction(s, 'telescope');
check(s.flags.stargazed && s.score > 0, 'telescope gives a small reward once');
applyAction(s, 'door-back');
check(s.scene === 'attic', 'back inside the attic');

// Set the hands: hour 12 -> ... -> 7, minutes 0 -> 30.
applyAction(s, 'clock');
check(s.settingTime, 'clock enters time-setting mode');
for (let i = 0; i < 7; i += 1) applyAction(s, 'hour-hand');
check(s.hands.hour === 7, 'hour hand set to 7');
applyAction(s, 'minute-hand');
applyAction(s, 'minute-hand');
check(s.hands.minute === 30 && s.flags.timeSet, 'minute hand set to 30 — time set, +100');

// Wind the pendulum and win.
r = applyAction(s, 'pendulum');
check(s.won && r.sound === 'chime', 'pendulum wound — the clock sings, game won');
const expected =
  SCORE.takeKey + SCORE.takeOil + SCORE.openDrawer + SCORE.takeCog +
  SCORE.oilClock + SCORE.fitCog + SCORE.readChart + SCORE.stargaze +
  SCORE.setTime + SCORE.windClock;
check(s.score === expected, `final score is ${expected} (got ${s.score})`);
check(s.log.length === 10, 'win log records every scored step');

// After the win, further clicks do nothing.
r = applyAction(s, 'bramble');
check(r.moved === false, 'no moves count after the win');

console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
