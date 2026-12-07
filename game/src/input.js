// Input: clicks on hotspots and inventory, keyboard shortcuts.
// The stage is re-rendered after every move, so listeners live on the stable
// parent elements (delegation) and never go stale.

import { applyAction } from './world.js';
import { playSound, toggleMute } from './audio.js';

export function wireInput(state, els, rerender) {
  els.stage.addEventListener('click', (event) => {
    const target = event.target.closest('[data-id]');
    if (!target) {
      state.selected = null;
      rerender();
      return;
    }
    const id = target.getAttribute('data-id');
    const used = state.selected;
    const result = applyAction(state, id, used);
    playSound(result.sound);
    rerender();
  });

  els.stage.addEventListener('mouseover', (event) => {
    const target = event.target.closest('[data-id]');
    els.stage.classList.toggle('hovering', Boolean(target));
  });

  els.inventory.addEventListener('click', (event) => {
    const slot = event.target.closest('[data-item]');
    if (!slot) return;
    const itemId = slot.getAttribute('data-item');
    state.selected = state.selected === itemId ? null : itemId;
    playSound('click');
    rerender();
  });

  els.muteButton.addEventListener('click', () => {
    const muted = toggleMute();
    els.muteButton.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    els.muteButton.setAttribute('aria-pressed', String(muted));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selected = null;
      rerender();
    } else if (event.key === 'm' || event.key === 'M') {
      els.muteButton.click();
    }
  });

  els.overlay.addEventListener('click', (event) => {
    if (event.target.id === 'play-again') {
      window.location.href = window.location.pathname;
    }
  });
}
