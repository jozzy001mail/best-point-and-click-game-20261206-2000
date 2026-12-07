// Rendering: the painted scenes, HUD, dialogue bar, inventory strip and win
// overlay. Everything visible is drawn from `state` by renderGame(), so a
// screenshot state and a played state can never drift apart.
//
// The stage is one SVG per scene (viewBox 0 0 1280 560). Hotspots come from
// world.js: each gets a pulsing gold outline and a label pill, so the player
// can always see what is usable.

import { ITEMS, visibleHotspots } from './world.js';
import { starField } from './random.js';

// Small inline-SVG icons for the inventory strip (no image files anywhere).
export const ITEM_ICONS = {
  key: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="15" cy="15" r="8" fill="none" stroke="#f5c542" stroke-width="4"/><path d="M21 21 L40 40 M33 33 L38 28 M38 38 L43 33" stroke="#f5c542" stroke-width="4" stroke-linecap="round"/></svg>`,
  oil: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 20 h20 v18 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 z" fill="#7fb3d5" stroke="#2c5f7c" stroke-width="2"/><path d="M32 20 L40 12 a3 3 0 0 1 4 4 L38 22" fill="none" stroke="#2c5f7c" stroke-width="3"/><rect x="12" y="16" width="24" height="5" rx="2" fill="#2c5f7c"/></svg>`,
  cog: `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#c9973f" stroke="#7a5a17" stroke-width="2"><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="5" fill="#f5d98a"/></g><g fill="#c9973f" stroke="#7a5a17" stroke-width="2"><rect x="21" y="2" width="6" height="9" rx="1"/><rect x="21" y="37" width="6" height="9" rx="1"/><rect x="2" y="21" width="9" height="6" rx="1"/><rect x="37" y="21" width="9" height="6" rx="1"/></g></svg>`,
  chart: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="6" width="32" height="36" rx="3" fill="#f3e6c8" stroke="#8a6d3b" stroke-width="2"/><circle cx="18" cy="16" r="2.5" fill="#2c4a7c"/><circle cx="30" cy="22" r="2" fill="#2c4a7c"/><circle cx="22" cy="30" r="2.5" fill="#7c2c2c"/><path d="M18 16 L30 22 L22 30" stroke="#2c4a7c" stroke-width="1.5" fill="none"/></svg>`,
};

function hotspotShape(h) {
  const s = h.shape;
  const common = `class="hotspot-shape" data-id="${h.id}"`;
  if (s.kind === 'circle') {
    return `<ellipse ${common} cx="${s.cx}" cy="${s.cy}" rx="${s.r + 10}" ry="${s.r + 6}"/>`;
  }
  return `<rect ${common} x="${s.x - 8}" y="${s.y - 8}" width="${s.w + 16}" height="${s.h + 16}" rx="14"/>`;
}

function hotspotLabel(state, h) {
  const label = h.id === 'drawer' && state.flags.drawerOpen ? 'Open Drawer' : h.label;
  const s = h.shape;
  const cx = s.kind === 'circle' ? s.cx : s.x + s.w / 2;
  const cy = s.kind === 'circle' ? s.cy - s.r - 22 : s.y - 18;
  const w = Math.max(64, label.length * 8 + 18);
  return `<g class="hotspot-label" data-id="${h.id}">
    <rect x="${cx - w / 2}" y="${cy - 13}" width="${w}" height="24" rx="12"/>
    <text x="${cx}" y="${cy + 4}">${label}</text>
  </g>`;
}

function starsSvg(seed, count, w, h, ox = 0, oy = 0) {
  return `<g transform="translate(${ox} ${oy})">` + starField(seed, count, w, h)
    .map(
      (st) =>
        `<circle cx="${st.x}" cy="${st.y}" r="${st.r}" fill="#fff7d6" opacity="0.9"><animate attributeName="opacity" values="0.35;1;0.35" dur="2.6s" begin="${st.delay}s" repeatCount="indefinite"/></circle>`,
    )
    .join('') + '</g>';
}

function atticSvg(state) {
  const f = state.flags;
  const { hour, minute } = state.hands;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;
  const lanternLit = state.won;
  return `<svg viewBox="0 0 1280 560" role="img" aria-label="The clockmaker's attic">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a22"/><stop offset="1" stop-color="#3c2412"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4423"/><stop offset="1" stop-color="#4a2c14"/></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1e3a"/><stop offset="1" stop-color="#274b73"/></linearGradient>
    <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd97a" stop-opacity="0.85"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5d98a"/><stop offset="1" stop-color="#b8860b"/></linearGradient>
  </defs>
  <rect width="1280" height="560" fill="url(#wall)"/>
  <polygon points="0,0 1280,0 1280,90 0,150" fill="#2e1a0c" opacity="0.55"/>
  <polygon points="0,0 340,0 0,150" fill="#241408" opacity="0.6"/>
  <polygon points="1280,0 940,0 1280,150" fill="#241408" opacity="0.6"/>
  <rect y="430" width="1280" height="130" fill="url(#floor)"/>
  ${[470, 505, 540].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="#2e1a0c" stroke-width="3" opacity="0.6"/>`).join('')}
  <ellipse cx="640" cy="500" rx="430" ry="34" fill="#7a2e2e" opacity="0.85"/>
  <ellipse cx="640" cy="500" rx="380" ry="26" fill="#a8442f" opacity="0.7"/>
  <circle cx="105" cy="120" r="86" fill="url(#night)" stroke="#8a6d3b" stroke-width="10"/>
  <clipPath id="winclip"><circle cx="105" cy="120" r="82"/></clipPath>
  <g clip-path="url(#winclip)">${starsSvg(7, 26, 172, 172, 19, 34)}</g>
  <circle cx="80" cy="88" r="24" fill="#f7ead0"/>
  <circle cx="72" cy="82" r="20" fill="#fff7d6"/>
  ${lanternLit ? `<circle cx="105" cy="120" r="110" fill="url(#lampGlow)"/>` : ''}
  <rect x="980" y="120" width="150" height="14" fill="#2e1a0c"/>
  <rect x="990" y="134" width="130" height="12" fill="#2e1a0c"/>
  ${f.oilTaken ? '' : `<g><rect x="1018" y="96" width="34" height="26" rx="4" fill="#7fb3d5" stroke="#2c5f7c" stroke-width="2"/><path d="M1052 100 L1062 90" stroke="#2c5f7c" stroke-width="4" stroke-linecap="round"/></g>`}
  <circle cx="230" cy="164" r="6" fill="#b8860b"/>
  ${f.keyTaken ? '' : `<g><circle cx="230" cy="182" r="9" fill="none" stroke="#f5c542" stroke-width="4"/><path d="M237 189 L251 203 M243 197 L249 191" stroke="#f5c542" stroke-width="4" stroke-linecap="round"/></g>`}
  <g>
    <rect x="300" y="320" width="220" height="18" fill="#4a2c14"/>
    <rect x="310" y="338" width="200" height="110" fill="#5a3a22" stroke="#2e1a0c" stroke-width="3"/>
    <rect x="330" y="352" width="150" height="82" fill="#6b4423" stroke="#2e1a0c" stroke-width="3"/>
    ${f.drawerOpen
      ? `<rect x="330" y="352" width="150" height="82" fill="#3c2412"/><rect x="338" y="360" width="134" height="60" fill="#2e1a0c"/>`
      : `<circle cx="405" cy="393" r="7" fill="#f5c542"/><rect x="395" y="420" width="20" height="5" rx="2" fill="#2e1a0c"/>`}
    <circle cx="330" cy="312" r="10" fill="#7fb3d5"/><circle cx="360" cy="308" r="8" fill="#c9973f"/><rect x="470" y="296" width="34" height="22" rx="4" fill="#8a6d3b"/>
  </g>
  <g>
    <rect x="548" y="104" width="194" height="330" rx="18" fill="#3a2410" stroke="#8a6d3b" stroke-width="5"/>
    <circle cx="645" cy="205" r="72" fill="#f7ead0" stroke="#b8860b" stroke-width="6"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = (i * 30 * Math.PI) / 180; const x1 = 645 + Math.sin(a) * 60; const y1 = 205 - Math.cos(a) * 60; const x2 = 645 + Math.sin(a) * 66; const y2 = 205 - Math.cos(a) * 66; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#3a2410" stroke-width="3"/>`; }).join('')}
    <line x1="645" y1="205" x2="${(645 + Math.sin((hourAngle * Math.PI) / 180) * 38).toFixed(1)}" y2="${(205 - Math.cos((hourAngle * Math.PI) / 180) * 38).toFixed(1)}" stroke="#3a2410" stroke-width="7" stroke-linecap="round" class="${state.settingTime ? 'hand-glow' : ''}"/>
    <line x1="645" y1="205" x2="${(645 + Math.sin((minuteAngle * Math.PI) / 180) * 56).toFixed(1)}" y2="${(205 - Math.cos((minuteAngle * Math.PI) / 180) * 56).toFixed(1)}" stroke="#7c2c2c" stroke-width="5" stroke-linecap="round" class="${state.settingTime ? 'hand-glow' : ''}"/>
    <circle cx="645" cy="205" r="7" fill="#b8860b"/>
    <rect x="600" y="292" width="90" height="120" rx="10" fill="#2e1a0c" stroke="#8a6d3b" stroke-width="3"/>
    ${f.cogFitted ? `<circle cx="645" cy="330" r="20" fill="none" stroke="#f5c542" stroke-width="5"/><circle cx="645" cy="330" r="6" fill="#f5c542"/>` : `<circle cx="645" cy="330" r="20" fill="none" stroke="#5a3a22" stroke-width="5" stroke-dasharray="6 6"/>`}
    <line x1="645" y1="352" x2="${state.won ? 668 : 622}" y2="402" stroke="#f5c542" stroke-width="6" stroke-linecap="round" class="${state.won ? 'pendulum-swing' : ''}"/>
    <circle cx="645" cy="352" r="6" fill="#b8860b"/>
    <circle cx="${state.won ? 668 : 622}" cy="402" r="12" fill="url(#brass)"/>
    <text x="645" y="92" text-anchor="middle" font-size="15" fill="#f5d98a" font-family="Georgia, serif">✦ THE GREAT STAR CLOCK ✦</text>
  </g>
  <g>
    <ellipse cx="480" cy="492" rx="42" ry="10" fill="#000" opacity="0.3"/>
    <path d="M452 492 L458 400 Q480 388 502 400 L508 492 Z" fill="#3f6b4f"/>
    <circle cx="480" cy="378" r="24" fill="#f0c8a0"/>
    <path d="M456 372 Q480 344 504 372 Q500 352 480 350 Q460 352 456 372" fill="#4a2c14"/>
    <circle cx="472" cy="378" r="3" fill="#241408"/><circle cx="488" cy="378" r="3" fill="#241408"/>
    <path d="M474 390 Q480 394 486 390" stroke="#7c2c2c" stroke-width="2" fill="none"/>
    <rect x="470" y="404" width="20" height="14" rx="4" fill="#f5d98a"/>
    <path d="M458 492 L452 508 L468 508 L470 494 Z" fill="#2e1a0c"/><path d="M502 492 L508 508 L492 508 L490 494 Z" fill="#2e1a0c"/>
  </g>
  <g>
    <ellipse cx="955" cy="440" rx="90" ry="16" fill="#7a2e2e" opacity="0.8"/>
    <path d="M880 440 L888 330 Q955 310 1022 330 L1030 440 Q955 455 880 440" fill="#6b2d2d"/>
    <rect x="872" y="330" width="18" height="70" rx="8" fill="#6b2d2d"/><rect x="1020" y="330" width="18" height="70" rx="8" fill="#6b2d2d"/>
    <circle cx="955" cy="312" r="34" fill="#f0c8a0"/>
    <path d="M924 306 Q955 268 986 306 Q982 282 955 280 Q928 282 924 306" fill="#e8e8e8"/>
    <path d="M928 330 Q955 392 982 330 Q975 386 955 386 Q935 386 928 330" fill="#e8e8e8"/>
    <circle cx="944" cy="310" r="3" fill="#241408"/><circle cx="966" cy="310" r="3" fill="#241408"/>
    <path d="M942 322 Q955 328 968 322" stroke="#7c2c2c" stroke-width="2" fill="none"/>
    <rect x="920" y="268" width="70" height="10" rx="5" fill="#3f6b4f"/>
  </g>
  <g>
    <rect x="1146" y="200" width="92" height="240" rx="8" fill="#4a2c14" stroke="#2e1a0c" stroke-width="4"/>
    <rect x="1158" y="214" width="68" height="96" rx="6" fill="#274b73"/>
    <rect x="1158" y="322" width="68" height="104" rx="6" fill="#274b73"/>
    <clipPath id="doorclip"><rect x="1158" y="214" width="68" height="96" rx="6"/></clipPath>
    <g clip-path="url(#doorclip)">${starsSvg(21, 8, 68, 96, 1158, 214)}</g>
    <circle cx="1200" cy="252" r="7" fill="#f5c542"/>
  </g>
  ${visibleHotspots(state).map((h) => hotspotShape(h)).join('')}
  ${visibleHotspots(state).map((h) => hotspotLabel(state, h)).join('')}
</svg>`;
}

function balconySvg(state) {
  return `<svg viewBox="0 0 1280 560" role="img" aria-label="The balcony under the night sky">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1428"/><stop offset="0.6" stop-color="#16294d"/><stop offset="1" stop-color="#274b73"/></linearGradient>
    <linearGradient id="town" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2f4d"/><stop offset="1" stop-color="#0a1428"/></linearGradient>
  </defs>
  <rect width="1280" height="560" fill="url(#sky)"/>
  ${starsSvg(99, 90, 1280, 330, 0)}
  <circle cx="1080" cy="110" r="62" fill="#f7ead0"/><circle cx="1062" cy="96" r="54" fill="#fff7d6"/>
  <circle cx="1060" cy="90" r="10" fill="#e8dcc0" opacity="0.7"/><circle cx="1096" cy="124" r="14" fill="#e8dcc0" opacity="0.6"/>
  <g fill="url(#town)"><rect x="0" y="330" width="120" height="120"/><rect x="140" y="300" width="90" height="150"/><rect x="250" y="340" width="150" height="110"/><rect x="900" y="320" width="130" height="130"/><rect x="1060" y="340" width="120" height="110"/></g>
  ${[30, 70, 160, 200, 290, 330, 940, 980, 1100].map((x, i) => `<rect x="${x}" y="${350 + (i % 3) * 22}" width="12" height="16" fill="${state.won || i % 2 === 0 ? '#ffd97a' : '#3a2c14'}"/>`).join('')}
  <g>
    <rect x="150" y="150" width="230" height="170" rx="8" fill="#8a6d3b" stroke="#5a3a22" stroke-width="4"/>
    <rect x="166" y="166" width="198" height="138" fill="#f3e6c8"/>
    <circle cx="220" cy="210" r="5" fill="#2c4a7c"/><circle cx="300" cy="200" r="4" fill="#2c4a7c"/><circle cx="260" cy="260" r="5" fill="#7c2c2c"/><circle cx="330" cy="270" r="4" fill="#2c4a7c"/>
    <path d="M220 210 L300 200 L330 270 L260 260 Z" stroke="#2c4a7c" stroke-width="2" fill="none"/>
    <text x="265" y="296" text-anchor="middle" font-size="15" font-family="Georgia, serif" fill="#5a3a22">TRUE TIME — 7:30</text>
  </g>
  <g>
    <line x1="640" y1="360" x2="700" y2="360" stroke="#5a3a22" stroke-width="8"/>
    <line x1="700" y1="360" x2="660" y2="440" stroke="#5a3a22" stroke-width="6"/><line x1="700" y1="360" x2="740" y2="440" stroke="#5a3a22" stroke-width="6"/>
    <rect x="600" y="250" width="180" height="46" rx="20" fill="#b8860b" stroke="#7a5a17" stroke-width="3" transform="rotate(-18 690 273)"/>
    <circle cx="780" cy="238" r="22" fill="#274b73" stroke="#b8860b" stroke-width="4"/>
    <circle cx="606" cy="292" r="12" fill="#3a2410"/>
  </g>
  <g>
    <rect x="0" y="430" width="1280" height="130" fill="#2e1a0c"/>
    <rect x="0" y="430" width="1280" height="14" fill="#8a6d3b"/>
    ${[60, 190, 320, 450, 580, 710, 840, 970, 1100, 1230].map((x) => `<rect x="${x}" y="444" width="12" height="116" fill="#5a3a22"/>`).join('')}
  </g>
  <g>
    <rect x="1076" y="200" width="92" height="240" rx="8" fill="#4a2c14" stroke="#2e1a0c" stroke-width="4"/>
    <rect x="1088" y="214" width="68" height="96" rx="6" fill="#7a5a17"/>
    <rect x="1088" y="322" width="68" height="104" rx="6" fill="#7a5a17"/>
    <circle cx="1122" cy="252" r="7" fill="#f5c542"/>
  </g>
  ${visibleHotspots(state).map((h) => hotspotShape(h)).join('')}
  ${visibleHotspots(state).map((h) => hotspotLabel(state, h)).join('')}
</svg>`;
}

function inventoryHtml(state) {
  const slots = [0, 1, 2, 3].map((i) => {
    const itemId = state.inventory[i];
    if (!itemId) return `<div class="inv-slot empty" title="Empty pocket"><span>·</span></div>`;
    const selected = state.selected === itemId ? ' selected' : '';
    return `<button class="inv-slot${selected}" data-item="${itemId}" title="${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}">${ITEM_ICONS[itemId]}<span class="inv-name">${ITEMS[itemId].name}</span></button>`;
  });
  return slots.join('');
}

export function renderGame(state, els) {
  els.hudScore.textContent = `★ ${state.score}`;
  els.hudScene.textContent = state.scene === 'attic' ? 'The Attic' : 'The Balcony';
  els.hudMoves.textContent = `${state.moves} move${state.moves === 1 ? '' : 's'}`;
  els.stage.innerHTML = state.scene === 'attic' ? atticSvg(state) : balconySvg(state);
  els.dialogueSpeaker.textContent = state.dialogue.speaker;
  els.dialogueText.textContent = state.dialogue.text;
  els.notice.textContent = state.selected
    ? `${ITEMS[state.selected].name} selected — click something in the scene to use it on.`
    : state.notice;
  els.notice.classList.toggle('show', Boolean(els.notice.textContent));
  els.inventory.innerHTML = inventoryHtml(state);
  if (state.won) {
    els.overlay.innerHTML = `<div class="win-card">
      <div class="win-title">✦ The Clock Sings Again! ✦</div>
      <p>Seven chimes roll over the rooftops, and every lantern in the town blooms gold. Master Bramble wakes, blinks, and says: “Hrmm. Not bad, boy. Not bad at all.”</p>
      <div class="win-score">Final score: <strong>${state.score}</strong> &nbsp;·&nbsp; ${state.moves} moves</div>
      <div class="win-log">${state.log.map((line) => `<div>${line}</div>`).join('')}</div>
      <button class="win-again" id="play-again">↻ Play again</button>
    </div>`;
    els.overlay.classList.add('show');
  } else {
    els.overlay.classList.remove('show');
    els.overlay.innerHTML = '';
  }
}
