// Hotspots for Moth & Lantern: where to click, what happens, and the
// small story puzzle — key, chest, charm, lantern, door.
(function (global) {
  'use strict';

  var D = global.MothDialogue;
  var S = global.MothState;
  var A = global.MothAudio;

  // Hotspot rectangles in canvas coordinates (1280 x 1000).
  var HOTSPOTS = [
    {
      id: 'bookshelf', label: 'Dusty Bookshelf', x: 56, y: 120, w: 250, h: 470,
      visible: function () { return true; },
      onClick: function (state) {
        if (!state.hasKey) {
          D.setDialogue(state, 'Mira', D.LINES.bookshelfFirst);
          state.hasKey = true;
          S.giveItem(state, 'key');
          A.playPickup();
        } else {
          D.setDialogue(state, 'Mira', D.bookshelfLine(state));
          A.playClick();
        }
      },
    },
    {
      id: 'chest', label: 'Old Wooden Chest', x: 880, y: 500, w: 190, h: 150,
      visible: function () { return true; },
      onClick: function (state) {
        if (state.chestOpen) {
          D.setDialogue(state, 'Mira', D.chestLine(state));
          A.playClick();
          return;
        }
        if (state.selectedItem === state.inventory.indexOf('key') && S.hasItem(state, 'key')) {
          state.chestOpen = true;
          state.hasCharm = true;
          S.giveItem(state, 'charm');
          state.selectedItem = null;
          D.setDialogue(state, 'Mira', D.LINES.chestOpened);
          A.playPickup();
          return;
        }
        if (S.hasItem(state, 'key')) {
          D.setDialogue(state, 'Mira', 'The chest is locked — maybe the brass key fits it? Click the key first, then the chest.');
          A.playLocked();
          return;
        }
        D.setDialogue(state, 'Mira', D.chestLine(state));
        A.playLocked();
      },
    },
    {
      id: 'lantern', label: 'Hanging Lantern', x: 780, y: 96, w: 120, h: 110,
      visible: function () { return true; },
      onClick: function (state) {
        if (state.lanternLit) {
          D.setDialogue(state, 'Mira', D.lanternLine(state));
          A.playClick();
          return;
        }
        if (state.selectedItem === state.inventory.indexOf('charm') && S.hasItem(state, 'charm')) {
          state.lanternLit = true;
          state.selectedItem = null;
          D.setDialogue(state, 'Mira', D.LINES.lanternLit);
          A.playLantern();
          return;
        }
        if (S.hasItem(state, 'charm')) {
          D.setDialogue(state, 'Mira', 'The lantern is cold. The moth charm hums in your pocket — click the charm first, then the lantern.');
          A.playLocked();
          return;
        }
        D.setDialogue(state, 'Mira', D.lanternLine(state));
        A.playClick();
      },
    },
    {
      id: 'window', label: 'Dusk Window', x: 480, y: 84, w: 240, h: 246,
      visible: function () { return true; },
      onClick: function (state) {
        state.windowPeeked = true;
        D.setDialogue(state, 'Mira', D.windowLine(state));
        A.playClick();
      },
    },
    {
      id: 'cat', label: 'Momo the Cat', x: 650, y: 640, w: 140, h: 80,
      visible: function () { return true; },
      onClick: function (state) {
        var first = !state.catMet;
        state.catMet = true;
        state.catPetted = true;
        D.setDialogue(state, 'Momo', D.catLine(state));
        if (first) A.playMeow();
        else A.playClick();
      },
    },
    {
      id: 'door', label: 'Cottage Door', x: 1085, y: 180, w: 150, h: 460,
      visible: function () { return true; },
      onClick: function (state) {
        if (state.won) return;
        if (!state.lanternLit) {
          D.setDialogue(state, 'Mira', D.LINES.doorLocked);
          A.playLocked();
          return;
        }
        state.doorOpen = true;
        state.won = true;
        D.setDialogue(state, 'Mira', D.LINES.win);
        A.playWin();
      },
    },
    {
      id: 'rug', label: 'Woven Rug', x: 380, y: 670, w: 220, h: 70,
      visible: function () { return true; },
      onClick: function (state) {
        D.setDialogue(state, 'Mira', D.LINES.rug);
        A.playClick();
      },
    },
  ];

  function hotspotAt(x, y, state) {
    // Topmost first: later entries in the list win on overlap.
    for (var i = HOTSPOTS.length - 1; i >= 0; i--) {
      var hs = HOTSPOTS[i];
      if (!hs.visible(state)) continue;
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    // Inventory slots: 4 boxes starting at (36, 922), 68px, 16px gaps.
    if (y < 922 || y > 990) return -1;
    for (var i = 0; i < 4; i++) {
      var sx = 36 + i * 84;
      if (x >= sx && x <= sx + 68) return i;
    }
    return -1;
  }

  function handleClick(state, x, y) {
    if (state.won) {
      // A click anywhere after winning restarts the evening.
      var fresh = S.freshState();
      Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
      A.playClick();
      return 'restart';
    }
    var slot = inventorySlotAt(x, y);
    if (slot !== -1) {
      if (state.inventory[slot]) {
        state.selectedItem = state.selectedItem === slot ? null : slot;
        var item = S.ITEMS[state.inventory[slot]];
        D.setDialogue(state, 'Mira', 'You hold the ' + item.name + '. Click something in the room to use it.');
        A.playClick();
        return 'item';
      }
      return 'empty-slot';
    }
    var hs = hotspotAt(x, y, state);
    if (hs) {
      hs.onClick(state);
      return hs.id;
    }
    A.playClick();
    return null;
  }

  function handleHover(state, x, y) {
    if (state.won) {
      state.hover = null;
      return null;
    }
    var hs = hotspotAt(x, y, state);
    state.hover = hs ? hs.id : null;
    return state.hover;
  }

  global.MothHotspots = {
    HOTSPOTS: HOTSPOTS,
    hotspotAt: hotspotAt,
    inventorySlotAt: inventorySlotAt,
    handleClick: handleClick,
    handleHover: handleHover,
  };
})(window);
