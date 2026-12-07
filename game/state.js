// Game state for Moth & Lantern: flags, inventory and a seeded random
// generator so every painted detail renders identically on every load.
(function (global) {
  'use strict';

  // A tiny mulberry32 generator: deterministic decoration (stars, dust motes).
  function makeSeededRandom(seed) {
    let a = seed >>> 0;
    return function nextRandom() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const ITEMS = {
    key: { id: 'key', name: 'Brass Key', color: '#d9a441', glyph: 'key' },
    charm: { id: 'charm', name: 'Moth Charm', color: '#b98cff', glyph: 'moth' },
  };

  function freshState() {
    return {
      hasKey: false,
      chestOpen: false,
      hasCharm: false,
      lanternLit: false,
      doorOpen: false,
      won: false,
      catMet: false,
      catPetted: false,
      windowPeeked: false,
      dialogue: 'Mira the lantern keeper steps into her cottage as dusk falls.',
      dialogueSpeaker: 'Mira',
      hover: null,
      inventory: [],
      moths: 0,
    };
  }

  function giveItem(state, itemId) {
    if (state.inventory.indexOf(itemId) === -1) state.inventory.push(itemId);
  }

  function hasItem(state, itemId) {
    return state.inventory.indexOf(itemId) !== -1;
  }

  function isSolved(state) {
    return state.lanternLit && state.doorOpen;
  }

  global.MothState = {
    makeSeededRandom: makeSeededRandom,
    ITEMS: ITEMS,
    freshState: freshState,
    giveItem: giveItem,
    hasItem: hasItem,
    isSolved: isSolved,
  };
})(window);
