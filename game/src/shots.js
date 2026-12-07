// Deterministic screenshot setups for The Clockmaker's Attic.
//
// Opening the game with ?shot=cover, play, balcony or win (plus an
// optional &seed= number) drops Pip into a fixed moment of the story,
// so screenshots are reproducible. Each setup is built by replaying the
// real puzzle actions through applyAction, never by hand-setting flags,
// so a shot can never show a state the game itself could not reach.

import { createState } from './state.js';
import { applyAction } from './world.js';

// The four named moments, in story order.
export const SHOT_NAMES = ['cover', 'play', 'balcony', 'win'];

// The opening moves every later shot builds on: take the key and the
// oil, unlock the drawer, take the cog, oil the clock, fit the cog.
function playOpening(state) {
  applyAction(state, 'key-hook');
  applyAction(state, 'oil-shelf');
  applyAction(state, 'drawer', 'key');
  applyAction(state, 'drawer');
  applyAction(state, 'clock', 'oil');
  applyAction(state, 'clock', 'cog');
  return state;
}

// The full winning walk, exactly as the playthrough test performs it.
function playToWin(state) {
  playOpening(state);
  applyAction(state, 'door');
  applyAction(state, 'chart');
  applyAction(state, 'telescope');
  applyAction(state, 'door-back');
  applyAction(state, 'clock');
  for (let i = 0; i < 7; i += 1) applyAction(state, 'hour-hand');
  applyAction(state, 'minute-hand');
  applyAction(state, 'minute-hand');
  applyAction(state, 'pendulum');
  return state;
}

// Build a fresh state posed for the named shot. Unknown names fall back
// to the cover. The seed is accepted for callers that also want seeded
// scenery, but the puzzle state itself never depends on it.
export function stateForShot(name, seed) {
  void seed;
  const state = createState();
  if (name === 'play') return playOpening(state);
  if (name === 'balcony') {
    playOpening(state);
    applyAction(state, 'door');
    return state;
  }
  if (name === 'win') return playToWin(state);
  return state;
}

// Read a shot name out of a query string such as '?shot=play&seed=1'.
// Returns null when no shot was asked for, so the game starts normally.
export function shotFromQuery(query) {
  const text = String(query || '');
  const cleaned = text.startsWith('?') ? text.slice(1) : text;
  const params = new URLSearchParams(cleaned);
  const shot = params.get('shot');
  if (!shot) return null;
  return SHOT_NAMES.includes(shot) ? shot : null;
}

// Read the decoration seed out of the same query string. '1' when the
// page carries no seed, so plain loads are deterministic too.
export function seedFromQuery(query) {
  const text = String(query || '');
  const cleaned = text.startsWith('?') ? text.slice(1) : text;
  const params = new URLSearchParams(cleaned);
  const seed = params.get('seed');
  return seed === null || seed === '' ? 1 : seed;
}

// True when the URL asks for a posed shot rather than a fresh game.
export function hasShot(query) {
  return shotFromQuery(query) !== null;
}
