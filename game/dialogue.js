// Dialogue for Moth & Lantern: every line the game speaks, and Momo the
// cat, the NPC who remembers what Mira has already done.
(function (global) {
  'use strict';

  var LINES = {
    intro: 'Mira the lantern keeper steps into her cottage as dusk falls.',
    bookshelfFirst: 'Dusty field guides, jars of fireflies — and a brass key glinting behind them.',
    bookshelfEmpty: 'Only dusty field guides now. The key is already in your pocket.',
    chestLocked: 'The old chest is locked tight. It needs a key.',
    chestOpened: 'The brass key turns! Inside, wrapped in violet cloth: a moth charm.',
    chestEmpty: 'The chest stands open, its violet cloth empty.',
    lanternDark: 'The hanging lantern is cold and dark. It needs more than a match.',
    lanternLit: 'The moth charm glows — the lantern catches, and golden moths drift in!',
    lanternBurning: 'The lantern burns warm and gold. Moths circle it like slow stars.',
    windowFirst: 'Beyond the window, the first moths of evening cross the violet sky.',
    windowLater: 'The moths are gathering at the window, drawn to the lit lantern.',
    doorLocked: 'The cottage door will not budge. Something in the dark is holding it.',
    doorOpen: 'The door swings open on its own. The moths lead the way home.',
    win: 'The moths lead you home. Thank you for playing — click to wander again.',
    catFirst: 'Momo the cat yawns, stretches, and pointedly ignores you.',
    catKey: 'Momo watches the brass key with one green eye. Cats always know.',
    catLit: 'Momo blinks at the warm light, purrs, and curls beside you.',
    catWon: 'Momo trots to the door ahead of you, tail high. She knew the way all along.',
    rug: 'A hand-woven rug, soft with years of fireside naps.',
    shelf: 'Jars of sleeping fireflies hum faintly on the shelf.',
  };

  // Momo remembers: her greeting changes with what Mira has done.
  function catLine(state) {
    if (state.won) return LINES.catWon;
    if (state.lanternLit) return LINES.catLit;
    if (state.hasKey) return LINES.catKey;
    return LINES.catFirst;
  }

  function windowLine(state) {
    if (state.lanternLit) return LINES.windowLater;
    return LINES.windowFirst;
  }

  function bookshelfLine(state) {
    if (state.hasKey) return LINES.bookshelfEmpty;
    return LINES.bookshelfFirst;
  }

  function chestLine(state) {
    if (state.chestOpen) return LINES.chestEmpty;
    return LINES.chestLocked;
  }

  function lanternLine(state) {
    if (state.lanternLit) return LINES.lanternBurning;
    return LINES.lanternDark;
  }

  function setDialogue(state, speaker, text) {
    state.dialogueSpeaker = speaker;
    state.dialogue = text;
  }

  global.MothDialogue = {
    LINES: LINES,
    catLine: catLine,
    windowLine: windowLine,
    bookshelfLine: bookshelfLine,
    chestLine: chestLine,
    lanternLine: lanternLine,
    setDialogue: setDialogue,
  };
})(window);
