// WebAudio synth for Moth & Lantern: no audio files, every sound is
// synthesized after the first user gesture (browsers block audio before it).
(function (global) {
  'use strict';

  let ctx = null;
  let master = null;
  let muted = false;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, startAt, dur, type, vol) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, c.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(vol || 0.5, c.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startAt + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(c.currentTime + startAt);
    osc.stop(c.currentTime + startAt + dur + 0.05);
  }

  function playClick() {
    tone(660, 0, 0.07, 'triangle', 0.35);
  }

  function playPickup() {
    tone(523.25, 0, 0.12, 'sine', 0.5);
    tone(783.99, 0.09, 0.18, 'sine', 0.5);
  }

  function playLocked() {
    tone(196, 0, 0.1, 'square', 0.22);
    tone(185, 0.11, 0.14, 'square', 0.22);
  }

  function playLantern() {
    // A rising shimmer: four notes climbing as the lantern catches.
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach(function (freq, i) {
      tone(freq, i * 0.09, 0.35, 'sine', 0.45);
    });
    tone(1567.98, 0.38, 0.6, 'sine', 0.18);
  }

  function playMeow() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.18);
    osc.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.4);
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.42);
    osc.connect(gain);
    gain.connect(master);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.45);
  }

  function playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (freq, i) {
      tone(freq, i * 0.13, 0.4, 'triangle', 0.5);
    });
  }

  global.MothAudio = {
    unlock: unlock,
    playClick: playClick,
    playPickup: playPickup,
    playLocked: playLocked,
    playLantern: playLantern,
    playMeow: playMeow,
    playWin: playWin,
    setMuted: function (value) { muted = !!value; },
  };
})(window);
