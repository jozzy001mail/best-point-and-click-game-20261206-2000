// The Clockmaker's Attic — bootstrap.
// Loads the state (fresh, or a deterministic ?shot= state for screenshots),
// renders, and wires input. No network, no build step, no storage.

import { createState } from './state.js';
import { renderGame } from './render.js';
import { wireInput } from './input.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? shotState(shot) ?? createState() : createState();
document.title = `${state.won ? '✦ ' : ''}The Clockmaker's Attic`;

const els = {
  stage: document.getElementById('scene'),
  hudScore: document.getElementById('hud-score'),
  hudScene: document.getElementById('hud-scene'),
  hudMoves: document.getElementById('hud-moves'),
  dialogueSpeaker: document.getElementById('dialogue-speaker'),
  dialogueText: document.getElementById('dialogue-text'),
  notice: document.getElementById('notice'),
  inventory: document.getElementById('inventory'),
  overlay: document.getElementById('overlay'),
  muteButton: document.getElementById('mute-button'),
};

function rerender() {
  renderGame(state, els);
}

wireInput(state, els, rerender);
rerender();
