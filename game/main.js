// Boot and game loop for Moth & Lantern: canvas setup, mouse input with
// hover feedback, and deterministic ?shot= states for the screenshots.
(function (global) {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var state = global.MothState.freshState();
  var startedAt = Date.now();

  // ?shot=play puts Mira mid-puzzle (key and charm in hand, lantern dark);
  // ?shot=chest shows the open chest; ?shot=lit shows the lantern burning;
  // ?shot=cat shows Momo's remembered greeting. No shot param: fresh start.
  function applyShotParam() {
    var params = new URLSearchParams(global.location.search);
    var shot = params.get('shot');
    if (!shot) return;
    if (shot === 'play') {
      state.hasKey = true;
      global.MothState.giveItem(state, 'key');
      state.chestOpen = true;
      state.hasCharm = true;
      global.MothState.giveItem(state, 'charm');
      global.MothDialogue.setDialogue(state, 'Mira', 'The moth charm hums in your pocket. The hanging lantern waits above.');
    } else if (shot === 'chest') {
      state.hasKey = true;
      global.MothState.giveItem(state, 'key');
      state.chestOpen = true;
      state.hasCharm = true;
      global.MothState.giveItem(state, 'charm');
      global.MothDialogue.setDialogue(state, 'Mira', global.MothDialogue.LINES.chestOpened);
    } else if (shot === 'lit') {
      state.hasKey = true;
      global.MothState.giveItem(state, 'key');
      state.chestOpen = true;
      state.hasCharm = true;
      global.MothState.giveItem(state, 'charm');
      state.lanternLit = true;
      global.MothDialogue.setDialogue(state, 'Momo', global.MothDialogue.LINES.catLit);
    } else if (shot === 'cat') {
      state.catMet = true;
      global.MothDialogue.setDialogue(state, 'Momo', global.MothDialogue.LINES.catFirst);
    }
  }

  function canvasPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', function (event) {
    var p = canvasPoint(event);
    var hovered = global.MothHotspots.handleHover(state, p.x, p.y);
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', function () {
    state.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', function (event) {
    global.MothAudio.unlock();
    var p = canvasPoint(event);
    global.MothHotspots.handleClick(state, p.x, p.y);
  });

  document.addEventListener('keydown', function (event) {
    // Keyboard play: 1-7 jump to a hotspot, Esc clears the held item.
    if (event.key === 'Escape') {
      state.selectedItem = null;
      return;
    }
    var n = parseInt(event.key, 10);
    var list = global.MothHotspots.HOTSPOTS;
    if (n >= 1 && n <= list.length) {
      var hs = list[n - 1];
      if (hs.visible(state)) hs.onClick(state);
    }
  });

  function frame() {
    var time = Date.now() - startedAt;
    global.MothScene.drawScene(ctx, state, time, global.MothHotspots.HOTSPOTS);
    global.requestAnimationFrame(frame);
  }

  applyShotParam();
  frame();
})(window);
