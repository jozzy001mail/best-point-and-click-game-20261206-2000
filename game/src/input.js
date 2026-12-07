// Input for The Clockmaker's Attic.
//
// One delegated click listener on the game mount handles everything:
// hotspot clicks run the puzzle rules, pocket clicks pick an item up
// (or put it away), and the small action buttons restart the game or
// mute the sound. Nothing here knows the puzzle answers — every room
// click goes through applyAction, and the screen is repainted after.

import { applyAction } from './world.js';
import { createState } from './state.js';
import { playSound, setMuted, isMuted } from './audio.js';

// Fresh values poured into the live state object, so the same object
// the renderer and the listeners already hold starts over.
function restartInPlace(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) {
    state[key] = fresh[key];
  }
}

// Wire the mount element up. `refresh` repaints the game after each
// handled click. Safe to call in a non-browser run: it simply does
// nothing when there is no document to listen on.
export function attachControls(mount, state, refresh) {
  if (!mount || typeof document === 'undefined') return;

  mount.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;

    const actionButton = target.closest('[data-action]');
    if (actionButton) {
      const action = actionButton.getAttribute('data-action');
      if (action === 'restart') {
        restartInPlace(state);
        playSound('click');
        refresh();
      } else if (action === 'mute') {
        setMuted(!isMuted());
        refresh();
      }
      return;
    }

    const pocket = target.closest('[data-item]');
    if (pocket) {
      const itemId = pocket.getAttribute('data-item');
      state.selected = state.selected === itemId ? null : itemId;
      playSound('click');
      refresh();
      return;
    }

    const spot = target.closest('[data-hotspot]');
    if (spot) {
      const hotspotId = spot.getAttribute('data-hotspot');
      const result = applyAction(state, hotspotId, state.selected);
      state.selected = null;
      playSound(result && result.sound ? result.sound : 'click');
      refresh();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.selected) {
      state.selected = null;
      refresh();
    }
  });
}
