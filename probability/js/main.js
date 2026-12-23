// =========================================================================
// ProbBlox Academy — Main Application Bootstrap
// =========================================================================

import { WORLDS } from './curriculum.js';
import { loadState, saveState, isWorldUnlocked } from './storage.js';
import { ProbBloxWorld } from './world3d.js';
import { UIController } from './ui.js';
import { sfx } from './audio.js';

const state = loadState();
sfx.setEnabled(state.soundEnabled);

const container = document.getElementById('canvas-container');

let ui = null;

const world3d = new ProbBloxWorld(container, WORLDS, {
  onCoinPickup(amount) {
    state.probux += amount;
    saveState(state);
    ui?.renderHUD();
    ui?.toast(`💎 +${amount} Probux collected!`);
  },
  onEnterWorld(worldId) {
    state.currentWorldId = worldId;
    saveState(state);
    ui?.updateIslandBanner(worldId);
  },
  onNearWorld(worldId) {
    ui?.showInteractPrompt(worldId);
  },
  onInteractNPC(worldId) {
    sfx.click();
    ui?.openLesson(worldId);
  }
});

world3d.setUnlockedChecker((worldId) => isWorldUnlocked(state, worldId));
world3d.applyCustomization(state.equipped);

ui = new UIController(state, world3d);

// Start at last visited unlocked world (or World 0)
const startWorld = isWorldUnlocked(state, state.currentWorldId) ? state.currentWorldId : 0;
if (startWorld > 0) {
  world3d.teleportToWorld(startWorld);
}
