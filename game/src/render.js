// Rendering for The Clockmaker's Attic.
//
// The whole game is drawn as inline SVG inside one mount element, rebuilt
// on every move. The scenery is painted fresh by this file, while the
// clickable shapes come from world.js: every visible hotspot is drawn
// exactly where its own shape says it is, with its own label, so the
// picture and the puzzles can never drift apart. Stars and dust motes
// are placed by a seeded generator, so a screenshot seed always paints
// the same sky.

import { GAME_TITLE, SCENES, SCORE } from './config.js';
import { visibleHotspots, ITEMS, HINTS, hintIndex } from './world.js';
import { isMuted } from './audio.js';
import { makeRng, range } from './random.js';

const MAX_SCORE = Object.values(SCORE).reduce((sum, value) => sum + value, 0);

// Keep dialogue and hint text safe to drop into HTML.
function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtTime(hands) {
  const hour = String(hands.hour).padStart(2, '0');
  const minute = String(hands.minute).padStart(2, '0');
  return `${hour}:${minute}`;
}

// One hotspot's shape as SVG, glowing gold, carrying its id so clicks
// can find it again. Items that fit the hotspot get a greener glow.
function hotspotSvg(hotspot, state) {
  const shape = hotspot.shape;
  const usable =
    state.selected && Array.isArray(hotspot.use) && hotspot.use.includes(state.selected);
  const cls = usable ? 'hotspot usable' : 'hotspot';
  const label = esc(hotspot.label);
  let figure = '';
  let lx = 0;
  let ly = 0;
  if (shape.kind === 'circle') {
    figure = `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" />`;
    lx = shape.cx;
    ly = shape.cy + shape.r + 22;
  } else {
    figure = `<rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}" rx="10" />`;
    lx = shape.x + shape.w / 2;
    ly = shape.y + shape.h + 22;
  }
  return `<g class="${cls}" data-hotspot="${hotspot.id}"><title>${label}</title>${figure}<text class="hotspot-label" x="${lx}" y="${ly}" text-anchor="middle">${label}</text></g>`;
}

// The clock face, with hands that follow the state's hour and minute.
function clockFace(state) {
  const cx = 440;
  const cy = 215;
  const hourAngle = ((state.hands.hour % 12) + state.hands.minute / 60) * 30;
  const minuteAngle = state.hands.minute * 6;
  let ticks = '';
  for (let i = 0; i < 12; i += 1) {
    const angle = (i * 30 * Math.PI) / 180;
    const x1 = cx + Math.sin(angle) * 128;
    const y1 = cy - Math.cos(angle) * 128;
    const x2 = cx + Math.sin(angle) * 140;
    const y2 = cy - Math.cos(angle) * 140;
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#3a2417" stroke-width="4" />`;
  }
  const pendulum = state.flags.timeSet || state.flags.clockWound;
  return `<g>
    <rect x="290" y="60" width="510" height="520" rx="18" fill="#3a2417" stroke="#c9973f" stroke-width="4" />
    <circle cx="690" cy="215" r="48" fill="#2a1a10" stroke="#c9973f" stroke-width="4" />
    <circle cx="690" cy="215" r="30" fill="none" stroke="#c9973f" stroke-width="4" />
    <line x1="690" y1="175" x2="690" y2="255" stroke="#c9973f" stroke-width="4" />
    <line x1="650" y1="215" x2="730" y2="215" stroke="#c9973f" stroke-width="4" />
    <circle cx="440" cy="215" r="150" fill="#f7ead0" stroke="#c9973f" stroke-width="6" />
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 92}" stroke="#2a1a10" stroke-width="9" stroke-linecap="round" transform="rotate(${hourAngle} ${cx} ${cy})" />
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 128}" stroke="#2a1a10" stroke-width="6" stroke-linecap="round" transform="rotate(${minuteAngle} ${cx} ${cy})" />
    <circle cx="${cx}" cy="${cy}" r="10" fill="#c9973f" />
    ${pendulum ? `<line x1="${cx}" y1="380" x2="${cx}" y2="500" stroke="#c9973f" stroke-width="5" /><circle cx="${cx}" cy="512" r="26" fill="#c9973f" stroke="#8a6a2a" stroke-width="3" />` : ''}
    <text x="${cx}" y="600" text-anchor="middle" class="clock-caption">The Great Star Clock — ${fmtTime(state.hands)}</text>
  </g>`;
}

// The attic: warm wood, a workbench, a shelf, the clock, a sleeping
// master in his chair and the door out to the night.
function atticScene(state, rng) {
  let motes = '';
  for (let i = 0; i < 14; i += 1) {
    motes += `<circle cx="${range(rng, 80, 1200).toFixed(0)}" cy="${range(rng, 120, 520).toFixed(0)}" r="${range(rng, 1.5, 3.5).toFixed(1)}" fill="#ffe9b0" opacity="0.35" />`;
  }
  return `<g>
    <rect x="0" y="0" width="1280" height="720" fill="#2a1c12" />
    <rect x="0" y="560" width="1280" height="160" fill="#5a3d24" />
    <polygon points="0,0 420,120 0,120" fill="#1d130b" />
    <polygon points="1280,0 860,120 1280,120" fill="#1d130b" />
    <rect x="0" y="96" width="1280" height="16" fill="#4a2f1d" />
    <circle cx="1075" cy="255" r="55" fill="#0e1a33" stroke="#c9973f" stroke-width="5" />
    <circle cx="1062" cy="240" r="20" fill="#f2e7c9" />
    <circle cx="1095" cy="272" r="9" fill="#f2e7c9" opacity="0.8" />
    <rect x="90" y="120" width="180" height="14" fill="#6b4a2a" />
    <rect x="120" y="72" width="34" height="48" rx="6" fill="#7a9cc6" />
    <rect x="168" y="80" width="30" height="40" rx="6" fill="#c96a5a" />
    <rect x="212" y="66" width="26" height="54" rx="6" fill="#8a6a2a" />
    <rect x="90" y="520" width="620" height="26" fill="#7a5230" />
    <rect x="110" y="546" width="580" height="96" fill="#4a2f1d" />
    <rect x="150" y="566" width="180" height="56" rx="6" fill="#6b4a2a" stroke="#c9973f" stroke-width="2" />
    <circle cx="330" cy="594" r="7" fill="#c9973f" />
    <circle cx="560" cy="600" r="16" fill="none" stroke="#c9973f" stroke-width="4" />
    <circle cx="560" cy="600" r="6" fill="#c9973f" />
    <rect x="1130" y="150" width="110" height="410" rx="8" fill="#4a2f1d" stroke="#c9973f" stroke-width="3" />
    <circle cx="1226" cy="360" r="9" fill="#c9973f" />
    <ellipse cx="950" cy="640" rx="180" ry="26" fill="#7a2a2a" opacity="0.7" />
    <rect x="830" y="420" width="220" height="180" rx="26" fill="#5a3d24" />
    <circle cx="940" cy="400" r="46" fill="#e8c9a0" />
    <path d="M 900 400 q 40 -34 80 0 q -40 22 -80 0" fill="#ffffff" />
    <text x="1010" y="330" class="sleep-z">z</text>
    <text x="1036" y="300" class="sleep-z">z</text>
    <text x="1066" y="266" class="sleep-z">z</text>
    ${motes}
    ${clockFace(state)}
  </g>`;
}

// The balcony: night sky, rooftops, the rail, the star chart and the
// old telescope pointed at the moon.
function balconyScene(state, rng) {
  void state;
  let stars = '';
  for (let i = 0; i < 70; i += 1) {
    stars += `<circle cx="${range(rng, 20, 1260).toFixed(0)}" cy="${range(rng, 16, 420).toFixed(0)}" r="${range(rng, 1, 2.6).toFixed(1)}" fill="#ffffff" opacity="${range(rng, 0.4, 1).toFixed(2)}" />`;
  }
  return `<g>
    <rect x="0" y="0" width="1280" height="720" fill="#0b1530" />
    ${stars}
    <circle cx="1050" cy="120" r="58" fill="#f2e7c9" />
    <circle cx="1030" cy="104" r="12" fill="#d8c9a3" />
    <circle cx="1072" cy="140" r="8" fill="#d8c9a3" />
    <polygon points="0,470 180,400 360,470 540,410 720,470 900,400 1080,470 1280,420 1280,560 0,560" fill="#131c2e" />
    <rect x="0" y="560" width="1280" height="160" fill="#3a3f4a" />
    <rect x="0" y="430" width="1280" height="14" fill="#6b4a2a" />
    <rect x="0" y="480" width="1280" height="10" fill="#6b4a2a" />
    ${[80, 240, 400, 560, 720, 880, 1040, 1200].map((x) => `<rect x="${x}" y="444" width="12" height="116" fill="#6b4a2a" />`).join('')}
    <rect x="330" y="330" width="150" height="110" rx="6" fill="#f7ead0" stroke="#c9973f" stroke-width="3" transform="rotate(-3 405 385)" />
    <circle cx="370" cy="366" r="5" fill="#2a1a10" />
    <circle cx="420" cy="352" r="4" fill="#2a1a10" />
    <circle cx="446" cy="392" r="5" fill="#2a1a10" />
    <line x1="370" y1="366" x2="420" y2="352" stroke="#2a1a10" stroke-width="1.5" />
    <line x1="420" y1="352" x2="446" y2="392" stroke="#2a1a10" stroke-width="1.5" />
    <rect x="40" y="200" width="110" height="360" rx="8" fill="#4a2f1d" stroke="#c9973f" stroke-width="3" />
    <circle cx="136" cy="380" r="9" fill="#c9973f" />
    <g transform="rotate(28 880 480)">
      <rect x="820" y="466" width="170" height="30" rx="14" fill="#3a3f4a" stroke="#c9973f" stroke-width="3" />
      <circle cx="996" cy="481" r="20" fill="#7a9cc6" stroke="#c9973f" stroke-width="3" />
    </g>
    <line x1="880" y1="500" x2="840" y2="620" stroke="#2a1a10" stroke-width="7" />
    <line x1="880" y1="500" x2="920" y2="620" stroke="#2a1a10" stroke-width="7" />
    <line x1="880" y1="500" x2="880" y2="620" stroke="#2a1a10" stroke-width="7" />
  </g>`;
}

// The pockets: one chip per held item, glowing when it is selected.
function inventoryHtml(state) {
  if (state.inventory.length === 0) {
    return '<p class="empty-pockets">Pockets empty — click the glowing things in the room.</p>';
  }
  return state.inventory
    .map((id) => {
      const item = ITEMS[id] || { name: id, blurb: '' };
      const picked = state.selected === id ? ' picked' : '';
      return `<button type="button" class="pocket${picked}" data-item="${id}" title="${esc(item.blurb)}">${esc(item.name)}</button>`;
    })
    .join('');
}

// Rebuild the whole game panel inside the mount element.
export function renderGame(state, mount, seed) {
  if (!mount || typeof document === 'undefined') return;
  const rng = makeRng(seed ?? 1);
  const scene = SCENES[state.scene] || SCENES.attic;
  const spots = visibleHotspots(state);
  const art = state.scene === 'balcony' ? balconyScene(state, rng) : atticScene(state, rng);
  const hint = HINTS[hintIndex(state)].replace(/^Bramble:\s*/, '');
  const recentLog = state.log.slice(-4);
  const win = state.won
    ? `<div class="win-banner">
        <h2>The clock sings again!</h2>
        <p>Pip wound the Great Star Clock, and every lantern in the town blooms gold. Final score ${state.score} of ${MAX_SCORE} in ${state.moves} moves.</p>
        <button type="button" data-action="restart">Play it again</button>
      </div>`
    : '';

  mount.innerHTML = `
    <header class="game-head">
      <div>
        <h1>${esc(GAME_TITLE)}</h1>
        <p class="scene-line">${esc(scene.name)} — ${esc(scene.blurb)}</p>
      </div>
      <div class="score-box">
        <span>Score ${state.score} / ${MAX_SCORE}</span>
        <span>Moves ${state.moves}</span>
        <button type="button" data-action="mute">Sound: ${isMuted() ? 'off' : 'on'}</button>
      </div>
    </header>
    <div class="stage-wrap">
      <svg class="stage" viewBox="0 0 1280 720" role="img" aria-label="${esc(scene.name)}">
        ${art}
        ${spots.map((spot) => hotspotSvg(spot, state)).join('')}
      </svg>
      ${win}
    </div>
    ${state.settingTime ? `<p class="setting-note">Setting the time — click the hour hand, then the minute hand. The chart says the true time is half past seven.</p>` : ''}
    <section class="dialogue">
      <p><strong>${esc(state.dialogue.speaker)}:</strong> ${esc(state.dialogue.text)}</p>
      ${state.notice ? `<p class="notice">${esc(state.notice)}</p>` : ''}
      <p class="hint">Bramble mutters: &ldquo;${esc(hint)}&rdquo;</p>
    </section>
    <section class="pockets">
      <h2>Pockets (${state.inventory.length} of 4)</h2>
      ${inventoryHtml(state)}
      ${state.selected ? `<p class="selected-note">Holding the ${esc((ITEMS[state.selected] || {}).name || state.selected)} — click something to use it, or click it again to put it away.</p>` : ''}
    </section>
    <section class="adventure-log">
      <h2>What happened</h2>
      ${recentLog.length ? `<ul>${recentLog.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>` : '<p>Nothing yet. The clock waits.</p>'}
    </section>`;
}
