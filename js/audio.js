/* Tiny synthesized sound effects: pouring, ice clinks, stirring, right/wrong. */
(function () {
  'use strict';
  let ctx = null, on = true, pourNode = null, noiseBuf = null;
  try { on = localStorage.getItem('kopi-sound') !== 'off'; } catch (e) { /* storage blocked */ }

  function A() {
    try {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctx = new C();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function noise(c) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function tone(f, dur, type, vol, when) {
    const c = A(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (when || 0);
    o.type = type || 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function pour(start) {
    if (!start && !pourNode) return;
    const c = A(); if (!c) return;
    if (start && on) {
      if (pourNode) return;
      noiseBuf = noiseBuf || noise(c);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noiseBuf; s.loop = true;
      f.type = 'bandpass'; f.frequency.value = 850; f.Q.value = 0.8;
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(0.11, c.currentTime + 0.15);
      s.connect(f).connect(g).connect(c.destination);
      s.start();
      pourNode = { s, g };
    } else if (pourNode) {
      const p = pourNode; pourNode = null;
      const t = c.currentTime;
      p.g.gain.cancelScheduledValues(t);
      p.g.gain.setValueAtTime(p.g.gain.value, t);
      p.g.gain.linearRampToValueAtTime(0, t + 0.15);
      p.s.stop(t + 0.2);
    }
  }

  window.Snd = {
    get on() { return on; },
    toggle() {
      on = !on;
      try { localStorage.setItem('kopi-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      if (!on) pour(false);
      return on;
    },
    play(n, a) {
      if (n === 'pour') return pour(!!a);
      if (!on) return;
      if (n === 'clink') { tone(2400, 0.18, 'sine', 0.08); tone(3150, 0.12, 'sine', 0.05, 0.03); }
      else if (n === 'pop') tone(520, 0.12, 'triangle', 0.12);
      else if (n === 'stir') { for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 600, 0.06, 'sine', 0.035, i * 0.24); }
      else if (n === 'shake') { for (let i = 0; i < 10; i++) tone(260 + Math.random() * 220, 0.05, 'square', 0.025, i * 0.1); }
      else if (n === 'ok') { tone(660, 0.15, 'triangle', 0.13); tone(990, 0.28, 'triangle', 0.13, 0.12); }
      else if (n === 'no') { tone(200, 0.32, 'sawtooth', 0.05); }
      else if (n === 'bell') { tone(1320, 0.6, 'sine', 0.09); tone(1980, 0.4, 'sine', 0.04, 0.02); }
    }
  };
})();
