// Painted scene for Moth & Lantern: the whole cottage is drawn in code —
// wood walls, dusk window, bookshelf, chest, lantern, rug, Momo the cat
// and Mira herself — plus the dialogue bar and the inventory strip.
(function (global) {
  'use strict';

  var W = 1280;
  var H = 1000;
  var SCENE_H = 760;

  function seededDots(seed, count, x0, y0, x1, y1) {
    var rand = global.MothState.makeSeededRandom(seed);
    var dots = [];
    for (var i = 0; i < count; i++) {
      dots.push({ x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0), r: 0.8 + rand() * 1.8 });
    }
    return dots;
  }

  var STARS = seededDots(7, 46, 500, 110, 700, 300);
  var MOTES = seededDots(21, 26, 80, 80, 1200, 700);

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function paintWoodWall(ctx, state) {
    // Warm plank wall with seeded grain and a soft lamplight wash.
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(0, 0, W, SCENE_H);
    var rand = global.MothState.makeSeededRandom(99);
    for (var y = 0; y < SCENE_H; y += 64) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, y + 60, W, 4);
      ctx.fillStyle = 'rgba(255,220,160,0.05)';
      ctx.fillRect(0, y, W, 3);
      for (var i = 0; i < 5; i++) {
        ctx.strokeStyle = 'rgba(30,16,6,' + (0.08 + rand() * 0.12) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        var gy = y + 10 + rand() * 44;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(300, gy + rand() * 8 - 4, 900, gy + rand() * 8 - 4, W, gy);
        ctx.stroke();
      }
    }
    // Ceiling beam.
    ctx.fillStyle = '#3d2716';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = 'rgba(255,220,160,0.08)';
    ctx.fillRect(0, 42, W, 4);
    // Floor boards.
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(0, 640, W, 120);
    for (var fx = 0; fx < W; fx += 128) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(fx, 640, 3, 120);
    }
    ctx.fillStyle = 'rgba(255,210,140,0.06)';
    ctx.fillRect(0, 640, W, 6);
    // Vignette: the room is darker at the edges until the lantern burns.
    var vig = ctx.createRadialGradient(640, 380, 200, 640, 380, 900);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, state.lanternLit ? 'rgba(10,6,20,0.25)' : 'rgba(10,6,20,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, SCENE_H);
  }

  function paintWindow(ctx, state, time) {
    // Arched window: violet dusk sky, stars, and moths crossing it.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(480, 330);
    ctx.lineTo(480, 180);
    ctx.quadraticCurveTo(600, 70, 720, 180);
    ctx.lineTo(720, 330);
    ctx.closePath();
    ctx.clip();
    var sky = ctx.createLinearGradient(0, 80, 0, 330);
    sky.addColorStop(0, '#2c1e4e');
    sky.addColorStop(0.6, '#6b3a6e');
    sky.addColorStop(1, '#d97b4f');
    ctx.fillStyle = sky;
    ctx.fillRect(470, 70, 260, 270);
    ctx.fillStyle = '#ffd9a0';
    STARS.forEach(function (s) {
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time / 900 + s.x);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    // Distant hills and three moths crossing the dusk.
    ctx.fillStyle = '#241636';
    ctx.beginPath();
    ctx.moveTo(470, 330);
    ctx.quadraticCurveTo(560, 260, 640, 310);
    ctx.quadraticCurveTo(690, 285, 730, 330);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    for (var i = 0; i < 3; i++) {
      var mx = 500 + ((time / 40 + i * 90) % 200);
      var my = 150 + i * 40 + Math.sin(time / 500 + i) * 8;
      ctx.beginPath();
      ctx.ellipse(mx - 5, my, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(mx + 5, my, 6, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Window frame.
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(480, 330);
    ctx.lineTo(480, 180);
    ctx.quadraticCurveTo(600, 70, 720, 180);
    ctx.lineTo(720, 330);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(600, 84);
    ctx.lineTo(600, 330);
    ctx.moveTo(480, 210);
    ctx.lineTo(720, 210);
    ctx.stroke();
  }

  function paintBookshelf(ctx, state) {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(56, 120, 250, 470);
    ctx.fillStyle = '#54371d';
    ctx.fillRect(64, 128, 234, 454);
    var rand = global.MothState.makeSeededRandom(5);
    var palette = ['#8a4b2d', '#4d6b4f', '#7a5a8c', '#a07a35', '#39586e', '#9c3d3d'];
    for (var shelf = 0; shelf < 3; shelf++) {
      var sy = 140 + shelf * 150;
      for (var b = 0; b < 8; b++) {
        var bw = 18 + rand() * 12;
        var bx = 74 + b * 27;
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.fillRect(bx, sy + 96 - (70 + rand() * 30), bw, 70 + rand() * 30);
      }
      // Glowing firefly jars on the middle shelf.
      if (shelf === 1) {
        for (var j = 0; j < 3; j++) {
          var jx = 90 + j * 80;
          ctx.fillStyle = 'rgba(190,255,170,0.25)';
          roundRect(ctx, jx, sy + 62, 34, 44, 8);
          ctx.fill();
          ctx.fillStyle = '#d8ffb0';
          ctx.beginPath();
          ctx.arc(jx + 17, sy + 84, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#2e1c0e';
      ctx.fillRect(64, sy + 108, 234, 10);
    }
    // The brass key glints on the top shelf until Mira takes it.
    if (!state.hasKey) {
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(250, 168, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(250, 172, 5, 22);
      ctx.fillRect(250, 188, 14, 4);
      ctx.fillRect(250, 196, 10, 4);
    }
  }

  function paintChest(ctx, state) {
    var x = 880;
    var y = 540;
    ctx.fillStyle = '#4a2c14';
    roundRect(ctx, x, y, 190, 110, 10);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x + 8, y + 8, 174, 44);
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 190, 110);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x + 86, y + 40, 18, 22);
    if (state.chestOpen) {
      // Lid swung open, violet cloth glowing inside.
      ctx.fillStyle = '#5a3418';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30, y - 70);
      ctx.lineTo(x + 190, y - 70);
      ctx.lineTo(x + 190, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = state.hasCharm ? '#3a2a4e' : '#b98cff';
      ctx.beginPath();
      ctx.ellipse(x + 95, y + 22, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!state.hasCharm) {
        ctx.fillStyle = '#e8d8ff';
        ctx.beginPath();
        ctx.arc(x + 95, y + 8, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function paintDoor(ctx, state) {
    var x = 1085;
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(x, 180, 150, 460);
    ctx.fillStyle = state.doorOpen ? '#1d1426' : '#5a3a1e';
    ctx.fillRect(x + 10, 190, 130, 440);
    if (state.doorOpen) {
      var glow = ctx.createLinearGradient(x, 190, x + 130, 630);
      glow.addColorStop(0, '#ffd98a');
      glow.addColorStop(1, '#8a5a9c');
      ctx.fillStyle = glow;
      ctx.fillRect(x + 10, 190, 130, 440);
      ctx.fillStyle = '#f4e3c2';
      for (var i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(x + 30 + i * 26, 300 + i * 60, 6, 4, -0.4, 0, Math.PI * 2);
        ctx.ellipse(x + 38 + i * 26, 300 + i * 60, 6, 4, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#2e1c0e';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 22, 210, 106, 180);
      ctx.strokeRect(x + 22, 420, 106, 180);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(x + 28, 420, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintLantern(ctx, state, time) {
    // The hanging lantern: Mira's pride, cold until the charm wakes it.
    // It hangs on the wall between the window and the door, clear of both.
    var cx = 840;
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 46);
    ctx.lineTo(cx, 96);
    ctx.stroke();
    var sway = Math.sin(time / 1400) * 4;
    ctx.save();
    ctx.translate(cx + sway, 0);
    if (state.lanternLit) {
      var glow = ctx.createRadialGradient(0, 170, 10, 0, 170, 190);
      glow.addColorStop(0, 'rgba(255,205,110,0.55)');
      glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 170, 190, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2e1c0e';
    ctx.fillRect(-34, 96, 68, 10);
    ctx.fillStyle = state.lanternLit ? '#ffd98a' : '#3a3340';
    roundRect(ctx, -30, 106, 60, 84, 8);
    ctx.fill();
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-30, 106);
    ctx.lineTo(-30, 190);
    ctx.moveTo(30, 106);
    ctx.lineTo(30, 190);
    ctx.moveTo(-30, 148);
    ctx.lineTo(30, 148);
    ctx.stroke();
    ctx.fillStyle = '#2e1c0e';
    ctx.fillRect(-34, 190, 68, 10);
    if (state.lanternLit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(0, 150, 9, 20 + Math.sin(time / 200) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintRugAndCat(ctx, state, time) {
    // Hand-woven rug.
    ctx.fillStyle = '#7a3b3b';
    ctx.beginPath();
    ctx.ellipse(620, 700, 260, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a05a4a';
    ctx.beginPath();
    ctx.ellipse(620, 700, 200, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(620, 700, 120, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Momo the cat, curled on the rug, tail flicking.
    var cx = 720;
    var cy = 692;
    ctx.fillStyle = '#3d3a4a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 44, cy - 16, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 32, cy - 32);
    ctx.lineTo(cx + 36, cy - 48);
    ctx.lineTo(cx + 44, cy - 34);
    ctx.closePath();
    ctx.moveTo(cx + 48, cy - 34);
    ctx.lineTo(cx + 56, cy - 48);
    ctx.lineTo(cx + 58, cy - 30);
    ctx.closePath();
    ctx.fill();
    var flick = Math.sin(time / 350) * 6;
    ctx.strokeStyle = '#3d3a4a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy + 8);
    ctx.quadraticCurveTo(cx - 80, cy + 22, cx - 70, cy + 4 + flick);
    ctx.stroke();
    ctx.fillStyle = state.lanternLit ? '#8aff9a' : '#c9d18a';
    ctx.beginPath();
    ctx.arc(cx + 40, cy - 18, 3, 0, Math.PI * 2);
    ctx.arc(cx + 50, cy - 18, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function paintMira(ctx, state, time) {
    // Mira, the lantern keeper: teal cloak, amber hood, a small hand lantern.
    var x = 380;
    var y = 700;
    var bob = Math.sin(time / 800) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    // Cloak.
    ctx.fillStyle = '#2e6b6b';
    ctx.beginPath();
    ctx.moveTo(0, -190);
    ctx.quadraticCurveTo(34, -170, 40, -90);
    ctx.lineTo(52, 0);
    ctx.lineTo(-52, 0);
    ctx.lineTo(-40, -90);
    ctx.quadraticCurveTo(-34, -170, 0, -190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d8a8a';
    ctx.beginPath();
    ctx.moveTo(0, -190);
    ctx.lineTo(14, -60);
    ctx.lineTo(-14, -60);
    ctx.closePath();
    ctx.fill();
    // Hood and face.
    ctx.fillStyle = '#2e6b6b';
    ctx.beginPath();
    ctx.arc(0, -205, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4d9b0';
    ctx.beginPath();
    ctx.arc(0, -198, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e1c0e';
    ctx.beginPath();
    ctx.arc(-8, -200, 3, 0, Math.PI * 2);
    ctx.arc(8, -200, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -190, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Hand lantern, glowing softly.
    ctx.strokeStyle = '#3a2a14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(44, -110);
    ctx.lineTo(66, -96);
    ctx.stroke();
    ctx.fillStyle = state.lanternLit ? '#ffd98a' : '#5a4a30';
    roundRect(ctx, 56, -96, 26, 34, 5);
    ctx.fill();
    ctx.restore();
  }

  function paintMoths(ctx, state, time) {
    if (!state.lanternLit) return;
    var rand = global.MothState.makeSeededRandom(31);
    ctx.fillStyle = '#ffe9a8';
    for (var i = 0; i < 9; i++) {
      var ang = time / 1600 + (i * Math.PI * 2) / 9;
      var r = 60 + (i % 3) * 46;
      var mx = 840 + Math.cos(ang) * r + rand() * 10;
      var my = 170 + Math.sin(ang * 1.3) * 60 + (i % 2) * 30;
      var flap = Math.sin(time / 90 + i) * 0.6;
      ctx.beginPath();
      ctx.ellipse(mx - 5, my, 6, 4, -flap, 0, Math.PI * 2);
      ctx.ellipse(mx + 5, my, 6, 4, flap, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintDust(ctx, time) {
    ctx.fillStyle = 'rgba(255,230,180,0.35)';
    MOTES.forEach(function (m, i) {
      var y = m.y + Math.sin(time / 1200 + i) * 6;
      ctx.beginPath();
      ctx.arc(m.x, y, m.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawHotspotGlow(ctx, state, hotspots) {
    hotspots.forEach(function (hs) {
      if (!hs.visible(state)) return;
      var isHover = state.hover === hs.id;
      ctx.save();
      ctx.strokeStyle = isHover ? 'rgba(255,215,106,0.95)' : 'rgba(255,215,106,0.45)';
      ctx.lineWidth = isHover ? 4 : 2;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -Date.now() / 40;
      roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 12);
      ctx.stroke();
      ctx.restore();
      if (isHover) {
        ctx.fillStyle = 'rgba(20,12,6,0.85)';
        var label = hs.label;
        ctx.font = 'bold 20px Georgia, serif';
        var tw = ctx.measureText(label).width;
        roundRect(ctx, hs.x + hs.w / 2 - tw / 2 - 12, hs.y - 36, tw + 24, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#ffd76a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, hs.x + hs.w / 2, hs.y - 21);
      }
    });
  }

  function drawDialogueBar(ctx, state) {
    ctx.fillStyle = '#1d1426';
    ctx.fillRect(0, 772, W, 92);
    ctx.fillStyle = '#6b4f2a';
    ctx.fillRect(0, 772, W, 4);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(state.dialogueSpeaker, 36, 786);
    ctx.fillStyle = '#f4e9d0';
    ctx.font = '21px Georgia, serif';
    wrapText(ctx, state.dialogue, 36, 816, 1208, 26);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = text.split(' ');
    var line = '';
    var cy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function drawItemIcon(ctx, item, x, y) {
    if (item.glyph === 'key') {
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(x + 14, y + 14, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 20, y + 18, 22, 6);
      ctx.fillRect(x + 34, y + 24, 4, 10);
      ctx.fillRect(x + 26, y + 24, 4, 8);
    } else {
      // Moth charm: violet wings.
      ctx.fillStyle = '#b98cff';
      ctx.beginPath();
      ctx.ellipse(x + 12, y + 18, 13, 9, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + 32, y + 18, 13, 9, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8d8ff';
      ctx.beginPath();
      ctx.arc(x + 22, y + 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawInventoryStrip(ctx, state) {
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(0, 876, W, 124);
    ctx.fillStyle = '#6b4f2a';
    ctx.fillRect(0, 876, W, 4);
    ctx.fillStyle = '#bfae8e';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('INVENTORY', 36, 894);
    var slots = 4;
    for (var i = 0; i < slots; i++) {
      var sx = 36 + i * 84;
      var sy = 922;
      ctx.fillStyle = '#171019';
      roundRect(ctx, sx, sy, 68, 68, 8);
      ctx.fill();
      ctx.strokeStyle = state.selectedItem === i ? '#ffd76a' : '#5a4a30';
      ctx.lineWidth = state.selectedItem === i ? 3 : 2;
      ctx.stroke();
      var itemId = state.inventory[i];
      if (itemId) {
        var item = global.MothState.ITEMS[itemId];
        drawItemIcon(ctx, item, sx + 12, sy + 8);
        ctx.fillStyle = '#f4e9d0';
        ctx.font = '14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.name, sx + 34, sy + 50);
      }
    }
    // Progress: three little lanterns showing the puzzle steps.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#bfae8e';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('THE KEEPER\'S TASK', 460, 894);
    var steps = [
      { done: state.hasKey, label: 'Find the key' },
      { done: state.hasCharm, label: 'Open the chest' },
      { done: state.lanternLit, label: 'Light the lantern' },
    ];
    steps.forEach(function (step, i) {
      var sx = 460 + i * 260;
      ctx.fillStyle = step.done ? '#ffd76a' : '#5a4a30';
      ctx.beginPath();
      ctx.arc(sx + 10, 950, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = step.done ? '#f4e9d0' : '#8a7a5e';
      ctx.font = '17px Georgia, serif';
      ctx.fillText(step.label, sx + 28, 942);
    });
    if (state.won) {
      ctx.fillStyle = 'rgba(20,12,6,0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('The moths lead you home.', W / 2, 420);
      ctx.fillStyle = '#f4e9d0';
      ctx.font = '24px Georgia, serif';
      ctx.fillText('Mira steps out into the moth-lit dusk. Thank you for playing!', W / 2, 500);
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText('Click anywhere to wander the cottage again.', W / 2, 552);
    }
  }

  function drawScene(ctx, state, time, hotspots) {
    ctx.clearRect(0, 0, W, H);
    paintWoodWall(ctx, state);
    paintWindow(ctx, state, time);
    paintBookshelf(ctx, state);
    paintChest(ctx, state);
    paintDoor(ctx, state);
    paintLantern(ctx, state, time);
    paintRugAndCat(ctx, state, time);
    paintMira(ctx, state, time);
    paintMoths(ctx, state, time);
    paintDust(ctx, time);
    drawHotspotGlow(ctx, state, hotspots);
    drawDialogueBar(ctx, state);
    drawInventoryStrip(ctx, state);
  }

  global.MothScene = {
    WIDTH: W,
    HEIGHT: H,
    drawScene: drawScene,
    drawItemIcon: drawItemIcon,
  };
})(window);
