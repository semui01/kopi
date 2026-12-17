/* Stage: draws a cup, glass or bag and animates each ingredient going in.
   A recipe is {vessel, hot, steps:[...]}; each step has a kind `k` handled in STEP below. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const E = {
    io: t => (t < 0.5 ? 2 * t * t : 1 - ((2 - 2 * t) ** 2) / 2),
    out: t => 1 - (1 - t) ** 3,
    lin: t => t,
    bounce: t => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; }
      if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; }
      t -= 2.625 / d; return n * t * t + 0.984375;
    }
  };

  /* ---------- colour helpers ---------- */
  const hex = c => {
    c = c.replace('#', '');
    if (c.length === 3) c = [...c].map(x => x + x).join('');
    const n = parseInt(c, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = a => '#' + a.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((x, i) => x + (B[i] - x) * t)); };
  const shade = (c, t) => mix(c, t > 0 ? '#ffffff' : '#000000', Math.abs(t));

  /* ---------- vessels ----------
     T: inner rim y, B: inner bottom y, a/b: inner half-widths at rim/bottom,
     r: rounded bowl, w: wall thickness. Capacity runs from T+6 down to B. */
  const V = {
    kopicup: { T: 292, B: 388, a: 64, b: 44, r: 1, w: 5, kind: 'cup', saucer: [112, 13], handle: 'big', band: 1, cam: 60, mt: 226, mw: 236 },
    tall:    { T: 166, B: 386, a: 50, b: 42, r: 0, w: 4, kind: 'glass', base: 14, cam: 0, mt: 140, mw: 120 },
    tumbler: { T: 246, B: 386, a: 58, b: 50, r: 0, w: 4, kind: 'glass', base: 12, cam: 4, mt: 236, mw: 150 },
    small:   { T: 290, B: 386, a: 42, b: 35, r: 0, w: 4, kind: 'glass', base: 12, cam: 48, mt: 278, mw: 130 },
    tazzina: { T: 312, B: 388, a: 52, b: 32, r: 1, w: 6, kind: 'cup', saucer: [88, 11], handle: 'small', cam: 70, mt: 268, mw: 196 },
    capp:    { T: 290, B: 388, a: 76, b: 38, r: 1, w: 5, kind: 'cup', saucer: [114, 13], handle: 'big', cam: 48, mt: 280, mw: 240 },
    paper:   { T: 204, B: 392, a: 56, b: 42, r: 0, w: 3, kind: 'paper', cam: 0, mt: 172, mw: 150 },
    coupe:   { T: 246, B: 330, a: 80, b: 3, r: 0, w: 4, kind: 'coupe', cam: 40, mt: 236, mw: 190 },
    bag:     { T: 214, B: 394, a: 66, b: 52, r: 0, w: 2, kind: 'bag', cam: 0, mt: 92, mw: 170 }
  };
  /* The camera frames each vessel: main stage keeps 400:440, thumbnails 300:320. */
  function cam(stage, v) {
    if (stage.mini) { const h = Math.max(416 - v.mt, v.mw * 320 / 300), w = h * 300 / 320; return [200 - w / 2, 416 - h, w, h]; }
    const h = 440 - v.cam, w = h * 400 / 440;
    return [200 - w / 2, v.cam, w, h];
  }
  const BAG_O = 'M136 214C126 270 122 334 140 378C150 398 250 398 260 378C278 334 274 270 264 214Z';
  const BAG_T = 'M192 200C156 214 126 262 126 322C126 372 146 398 200 398C254 398 274 372 274 322C274 262 244 214 208 200Z';

  function shape(v, o = 0, bx = 0) {
    const c = 200, T = v.T, a = v.a + o, b = v.b + o, BB = v.B + bx;
    if (!v.r) return `M${c - a} ${T}L${c - b} ${BB}H${c + b}L${c + a} ${T}Z`;
    const m = T + (BB - T) * 0.5, k = (a - b) * 0.7;
    return `M${c - a} ${T}C${c - a} ${m} ${c - b - k} ${BB} ${c - b} ${BB}H${c + b}C${c + b + k} ${BB} ${c + a} ${m} ${c + a} ${T}Z`;
  }
  function halfW(v, y) {
    const t = clamp((y - v.T) / (v.B - v.T));
    return v.r ? v.a + (v.b - v.a) * t ** 2.2 : v.a + (v.b - v.a) * t;
  }

  function drawVessel(sc) {
    const v = sc.v, c = 200;
    let back = '', front = '';
    if (v.kind === 'cup') {
      const [rx, ry] = v.saucer;
      back += `<ellipse class="saucer" cx="${c}" cy="${v.B + 9}" rx="${rx}" ry="${ry}"/><ellipse class="saucer-in" cx="${c}" cy="${v.B + 6}" rx="${rx * 0.55}" ry="${ry * 0.45}"/>`;
      const hd = v.handle === 'big' ? `M${c + v.a + 2} ${v.T + 16}c42 -6 46 46 -8 54` : `M${c + v.a - 1} ${v.T + 10}c26 -2 28 28 -6 32`;
      front += `<path class="handle" d="${hd}"/><path class="handle-in" d="${hd}"/>`;
      front += `<path class="porc" d="${shape(v, v.w, v.w)}"/>`;
      if (v.band) front += `<path class="band" d="M${c - v.a - 3} ${v.T + 13}Q${c} ${v.T + 25} ${c + v.a + 3} ${v.T + 13}"/>`;
      front += `<ellipse class="rim" cx="${c}" cy="${v.T}" rx="${v.a + v.w / 2}" ry="${v.a * 0.13}"/>`;
      front += `<path class="shine" d="M${c - v.a + 9} ${v.T + 16}Q${c - v.a + 12} ${v.T + (v.B - v.T) * 0.6} ${c - v.b} ${v.B - 8}"/>`;
    } else if (v.kind === 'glass') {
      front += `<path class="glass" d="${shape(v, v.w, 0)}"/>`;
      front += `<rect class="glass-base" x="${c - v.b - v.w}" y="${v.B}" width="${2 * (v.b + v.w)}" height="${v.base}" rx="3"/>`;
      front += `<ellipse class="rim" cx="${c}" cy="${v.T}" rx="${v.a + v.w / 2}" ry="${v.a * 0.12}"/>`;
      front += `<path class="shine" d="M${c - v.a + 9} ${v.T + 16}L${c - v.b + 7} ${v.B - 14}"/>`;
    } else if (v.kind === 'paper') {
      const hw = y => v.a + v.w + (v.b - v.a) * (y - v.T) / (v.B - v.T);
      const y1 = v.T + (v.B - v.T) * 0.4, y2 = v.T + (v.B - v.T) * 0.68;
      front += `<path class="paper" d="${shape(v, v.w, v.w)}"/>`;
      front += `<path class="sleeve" d="M${c - hw(y1)} ${y1}L${c - hw(y2)} ${y2}H${c + hw(y2)}L${c + hw(y1)} ${y1}Z"/>`;
      front += `<rect class="paper-rim" x="${c - v.a - v.w - 2}" y="${v.T - 5}" width="${2 * (v.a + v.w + 2)}" height="9" rx="4.5"/>`;
    } else if (v.kind === 'coupe') {
      back += `<path class="stem" d="M${c} ${v.B + 4}V392"/><ellipse class="glass foot" cx="${c}" cy="395" rx="46" ry="7"/>`;
      front += `<path class="glass" d="${shape(v, v.w, 6)}"/>`;
      front += `<ellipse class="rim" cx="${c}" cy="${v.T}" rx="${v.a + 2}" ry="10"/>`;
      front += `<path class="shine" d="M${c - v.a + 16} ${v.T + 8}L${c - 14} ${v.B - 10}"/>`;
    } else if (v.kind === 'bag') {
      front += `<g class="bag-open"><path class="bag" d="${BAG_O}"/><ellipse class="rim" cx="200" cy="214" rx="64" ry="8"/><path class="crinkle" d="M152 262q7 32 -2 64M246 252q-8 36 1 74"/></g>`;
      front += `<g class="bag-tied" opacity="0"><path class="bag" d="${BAG_T}"/><path class="bag" d="M190 203L176 172L200 188L224 172L210 203Z"/><path class="crinkle" d="M150 280q6 30 -1 60M250 276q-7 32 1 64"/><path class="string" pathLength="1" d="M197 197C156 150 172 100 200 100C228 100 244 150 203 197"/><ellipse class="knot" cx="200" cy="200" rx="13" ry="6"/></g>`;
    }
    sc.backG.innerHTML = back;
    sc.frontG.innerHTML = front;
  }

  /* ---------- pouring sources: drawn in local coords with the spout at 0,0 ---------- */
  const SRC = {
    kettle: () => `<path class="metal" d="M-150 -66L-100 -84L-76 -8Q-74 6 -88 10L-128 20Q-142 22 -146 8Z"/><path class="metal-d" d="M-153 -70L-98 -89L-96 -81L-150 -62Z"/><path class="spout" d="M-84 -16Q-42 -24 -1 -1"/><path class="hd" d="M-146 -44Q-180 -26 -154 6"/>`,
    can: o => `<g transform="rotate(128)"><rect class="tin" x="-18" y="0" width="36" height="52" rx="3"/><rect x="-18" y="14" width="36" height="24" fill="${o.lc || '#2f6db5'}"/><ellipse class="tin-d" cx="0" cy="0" rx="18" ry="4.5"/></g>`,
    spoon: o => `<path class="spoonline" d="M-8 -8L-94 -52"/><ellipse class="metal" cx="0" cy="-5" rx="14" ry="6"/><ellipse cx="0" cy="-9" rx="9" ry="4.5" fill="${o.pc || '#fff'}"/>`,
    scoop: () => `<path class="metal" d="M-36 -20H14L22 -4H-44Z"/><path class="spoonline" d="M-42 -14L-106 -40"/><rect class="ice" x="-28" y="-37" width="18" height="17" rx="4"/><rect class="ice" x="-8" y="-35" width="17" height="16" rx="4"/>`,
    jug: o => `<g transform="rotate(58)"><g transform="translate(-30 4)"><path class="metal" d="M-24 2H20L32 -4L24 10V58Q24 64 18 64H-18Q-24 64 -24 58Z"/><path class="hd" d="M-24 14Q-46 20 -42 36Q-38 48 -24 46"/>${o.fill ? `<rect x="-22" y="4" width="44" height="8" fill="${o.fill}"/>` : ''}</g></g>`,
    bottle: o => `<g transform="rotate(124) scale(.85)"><rect class="gl" x="-5" y="0" width="10" height="24" fill="${o.gc || '#d5ecd9'}"/><path class="gl" fill="${o.gc || '#d5ecd9'}" d="M-5 22Q-19 28 -19 42V96Q-19 102 -13 102H13Q19 102 19 96V42Q19 28 5 22Z"/><rect x="-19" y="52" width="38" height="28" fill="${o.lc || '#fff'}"/></g>`,
    duster: () => `<rect class="tin" x="-15" y="-56" width="30" height="46" rx="5"/><rect x="-15" y="-44" width="30" height="16" fill="#7a4a2c"/><rect class="metal-d" x="-16" y="-12" width="32" height="9" rx="2"/>`,
    group: () => `<rect class="chrome" x="-78" y="-124" width="156" height="54" rx="9"/><rect class="chrome-d" x="-36" y="-72" width="72" height="18" rx="4"/><path class="black" d="M-33 -54H33L27 -31H-27Z"/><rect class="black" x="-142" y="-49" width="112" height="13" rx="6.5"/><path class="chrome-d" d="M-12 -31H12L9 -19H-9Z"/><rect class="chrome-d" x="-8" y="-20" width="4" height="20"/><rect class="chrome-d" x="4" y="-20" width="4" height="20"/>`,
    cream: () => `<rect class="tin" x="-16" y="-98" width="32" height="68" rx="8"/><rect x="-16" y="-82" width="32" height="20" fill="#5aa0d8"/><path class="chrome-d" d="M-7 -30H7L4 -6H-4Z"/>`,
    mug: () => `<g transform="rotate(72)"><path class="metal" d="M-44 0H0L-4 50H-40Z"/><path class="hd" d="M-42 10Q-62 14 -58 30Q-54 42 -40 40"/></g>`,
    shaker: () => `<g transform="rotate(118)"><path class="chrome-d" d="M-9 0H9L13 18H-13Z"/><rect class="chrome" x="-21" y="18" width="42" height="76" rx="9"/></g>`,
    knife: () => `<path class="metal" d="M-72 -4H-14V2Q-30 8 -72 4Z"/><rect class="black" x="-114" y="-6" width="44" height="11" rx="5"/>`
  };
  const LAB = { kettle: [-112, -100], can: [-70, -84], spoon: [-62, -66], scoop: [-62, -58], jug: [-74, -72], bottle: [-62, -94], duster: [0, -66], group: [0, -91], cream: [0, -106], mug: [-40, -74], shaker: [-74, -72], knife: [-70, -20] };

  /* ---------- scene ---------- */
  function newScene(stage, vid) {
    if (stage.sc) { stage.sc.dead = true; stage.sc.root.remove(); }
    const id = 'k' + (++uid), v = V[vid] || V.tall;
    stage.svg.setAttribute('viewBox', cam(stage, v).map(n => n.toFixed(1)).join(' '));
    const root = el('g', {}, stage.svg);
    const sc = { id, v, vid, root, layers: [], streams: [], ice: [], fast: false, dead: false, surfY: v.B, camTop: v.cam };
    const defs = el('defs', {}, root);
    const cp = el('clipPath', { id: id + 'c' }, defs);
    sc.clip = el('path', { d: v.kind === 'bag' ? BAG_O : shape(v) }, cp);
    const pat = el('pattern', { id: id + 'b', width: 14, height: 11, patternUnits: 'userSpaceOnUse' }, defs);
    pat.innerHTML = '<g fill="rgba(255,255,255,.7)" stroke="rgba(140,110,80,.3)" stroke-width=".8"><circle cx="3" cy="3" r="2"/><circle cx="10" cy="8" r="1.4"/><circle cx="11" cy="2" r="1"/></g>';
    sc.pat = `url(#${id}b)`;
    if (!stage.mini) {
      el('rect', { class: 'dado', x: -40, y: 318, width: 480, height: 54 }, root);
      if (stage.decor) el('g', { class: 'decor' }, root).innerHTML = stage.decor;
      el('rect', { class: 'counter', x: -40, y: 372, width: 480, height: 100 }, root);
      el('rect', { class: 'counter-edge', x: -40, y: 414, width: 480, height: 40 }, root);
    }
    sc.backG = el('g', {}, root);
    const liq = el('g', { 'clip-path': `url(#${id}c)` }, root);
    sc.layG = el('g', {}, liq);
    sc.surf = el('ellipse', { class: 'surf', cx: 200, cy: 0, rx: 0, ry: 0, opacity: 0 }, liq);
    sc.iceG = el('g', {}, root);
    sc.streamG = el('g', {}, root);
    sc.toolG = el('g', {}, root);
    sc.frontG = el('g', {}, root);
    sc.topG = el('g', {}, root);
    sc.srcG = el('g', {}, root);
    drawVessel(sc);
    stage.sc = sc;
    return sc;
  }

  function tween(sc, dur, fn, ease = E.io) {
    return new Promise(res => {
      if (sc.dead) return res();
      if (sc.fast || dur <= 0) { fn(1); return res(); }
      const t0 = performance.now();
      const tick = now => {
        if (sc.dead) return res();
        const t = Math.min(1, (now - t0) / dur);
        fn(ease(t));
        if (t < 1) requestAnimationFrame(tick); else res();
      };
      requestAnimationFrame(tick);
    });
  }
  const wait = (sc, ms) => new Promise(r => setTimeout(r, sc.fast ? 0 : ms));
  const sfx = (sc, n, a) => { if (!sc.fast && !sc.dead && window.Snd) window.Snd.play(n, a); };

  function draw(sc) {
    const v = sc.v, H = v.B - (v.T + 6);
    let y = v.B;
    for (const L of sc.layers) {
      const hp = Math.max(0, L.h) * H;
      y -= hp;
      for (const e of [L.el, L.ov]) if (e) { e.setAttribute('y', y.toFixed(1)); e.setAttribute('height', (hp + 0.6).toFixed(1)); }
      L.el.setAttribute('fill', L.color);
    }
    sc.surfY = y;
    const top = sc.layers[sc.layers.length - 1];
    if (top && y < v.B - 1) {
      const rx = halfW(v, y) - 1;
      sc.surf.setAttribute('cy', y.toFixed(1));
      sc.surf.setAttribute('rx', rx.toFixed(1));
      sc.surf.setAttribute('ry', Math.max(2, rx * 0.11).toFixed(1));
      sc.surf.setAttribute('fill', shade(top.color, top.foam ? -0.05 : 0.13));
      sc.surf.setAttribute('opacity', 1);
    } else sc.surf.setAttribute('opacity', 0);
    const now = performance.now();
    for (const o of sc.streams) {
      const x = o.x + (o.wob ? Math.sin(now / 90) * 4 : 0);
      const h = Math.max(0, (y - o.top) * o.len);
      o.el.setAttribute('x', (x - o.w / 2).toFixed(1));
      o.el.setAttribute('y', o.top.toFixed(1));
      o.el.setAttribute('width', o.w);
      o.el.setAttribute('height', (h + 2).toFixed(1));
    }
    for (const c of sc.ice) {
      const fy = Math.min(y - 14 + c.dy, v.B - 26);
      const yy = c.y0 + (fy - c.y0) * c.f;
      c.el.setAttribute('transform', `translate(${(200 + c.dx * c.f - 13).toFixed(1)} ${yy.toFixed(1)}) rotate(${(c.r * c.f).toFixed(1)} 13 12)`);
    }
  }

  function mk(sc, o) {
    const L = { id: o.id || 'l', color: o.color, h: 0, mix: o.mix !== false, foam: !!o.foam };
    L.el = el('rect', { x: 0, y: 0, width: 400, height: 0, fill: o.color }, sc.layG);
    if (L.foam) L.ov = el('rect', { x: 0, y: 0, width: 400, height: 0, fill: sc.pat }, sc.layG);
    return L;
  }
  function addLayer(sc, o) {
    const L = mk(sc, o);
    let i = sc.layers.length;
    if (o.under) { const j = sc.layers.findIndex(l => l.id === o.under); if (j >= 0) i = j; }
    if (o.at === 'bottom') i = 0;
    sc.layers.splice(i, 0, L);
    return L;
  }
  function avg(sc) {
    const ls = sc.layers.filter(l => l.mix && l.h > 0);
    const tot = ls.reduce((a, l) => a + l.h, 0) || 1;
    const acc = [0, 0, 0];
    ls.forEach(l => hex(l.color).forEach((x, i) => { acc[i] += x * l.h / tot; }));
    return toHex(acc);
  }
  function blend(sc, to) {
    const ls = sc.layers.filter(l => l.mix), fr = ls.map(l => l.color);
    return t => ls.forEach((l, i) => { l.color = mix(fr[i], to, t); });
  }
  function merge(sc, to) {
    const ls = sc.layers.filter(l => l.mix);
    if (!ls.length) return;
    const h = ls.reduce((a, l) => a + l.h, 0);
    ls.forEach(l => { l.el.remove(); if (l.ov) l.ov.remove(); });
    const M = mk(sc, { id: 'mix', color: to });
    M.h = h;
    sc.layers = [M, ...sc.layers.filter(l => !l.mix)];
    draw(sc);
  }

  function spoutY(sc, kind) {
    let y = clamp(sc.v.T - 110, 106, 226);
    if (kind === 'group') y = Math.max(y, 130);
    return y;
  }
  async function enter(sc, s, kind) {
    kind = kind || s.src || 'kettle';
    const x = 200 + (s.dx || 0), y = s.high ? sc.camTop + 56 : spoutY(sc, kind);
    const g = el('g', { class: 'src', transform: `translate(${x} ${y})`, opacity: 0 }, sc.srcG);
    const lab = s.tag ? `<text class="lab${kind === 'group' ? ' on' : ''}" x="${LAB[kind][0]}" y="${LAB[kind][1]}">${esc(s.tag)}</text>` : '';
    g.innerHTML = SRC[kind](s) + lab;
    const src = { g, x, y };
    await tween(sc, 260, t => { g.setAttribute('opacity', t); g.setAttribute('transform', `translate(${x} ${y - 24 * (1 - t)})`); }, E.out);
    return src;
  }
  async function leave(sc, src) {
    await tween(sc, 220, t => { src.g.setAttribute('opacity', 1 - t); src.g.setAttribute('transform', `translate(${src.x} ${src.y - 20 * t})`); });
    src.g.remove();
  }
  async function stream(sc, s, src, during) {
    const xs = s.two ? [-6, 6] : [0], w = s.w || 7;
    const st = xs.map(dx => ({ x: src.x + dx, top: src.y, w, len: 0, wob: s.wob, el: el('rect', { class: 'stream', fill: s.sc || s.color, rx: w / 2 }, sc.streamG) }));
    sc.streams.push(...st);
    sfx(sc, 'pour', 1);
    await tween(sc, 200, t => { st.forEach(o => { o.len = t; }); draw(sc); });
    await during();
    const y0 = src.y;
    await tween(sc, 180, t => { st.forEach(o => { o.top = y0 + (sc.surfY - y0) * t; }); draw(sc); });
    st.forEach(o => o.el.remove());
    sc.streams = sc.streams.filter(o => !st.includes(o));
    sfx(sc, 'pour', 0);
  }
  async function particles(sc, src, s) {
    if (sc.fast) return;
    const n = s.n || 24, ps = [];
    for (let i = 0; i < n; i++) {
      ps.push({
        el: el('circle', { r: (s.size || 2) * (0.6 + Math.random() * 0.7), fill: s.pc || s.color, class: 'grain' }, sc.streamG),
        x: src.x + (Math.random() - 0.5) * (s.spread || 18), d: Math.random() * 0.5, vx: (Math.random() - 0.5) * 14
      });
    }
    await tween(sc, s.pdur || 1000, t => {
      ps.forEach(p => {
        const u = clamp((t - p.d) / 0.5);
        p.el.setAttribute('cx', (p.x + p.vx * u).toFixed(1));
        p.el.setAttribute('cy', (src.y + (sc.surfY - src.y) * u * u).toFixed(1));
        p.el.setAttribute('opacity', u <= 0 || u >= 1 ? 0 : 1);
      });
    }, E.lin);
    ps.forEach(p => p.el.remove());
  }

  /* ---------- step kinds ---------- */
  const STEP = {
    async pour(sc, s) {
      const src = await enter(sc, s);
      const L = addLayer(sc, s);
      const go = s.to ? blend(sc, s.to) : null;
      await stream(sc, s, src, () => tween(sc, s.dur || 1300, t => { L.h = s.h * t; if (go) go(t); draw(sc); }));
      if (s.to) merge(sc, s.to);
      await leave(sc, src);
    },
    async espresso(sc, s) {
      const src = await enter(sc, s, 'group');
      const L = addLayer(sc, s);
      const C = s.crema ? addLayer(sc, { id: 'crema', color: '#c68b52' }) : null;
      await stream(sc, { color: s.color, two: 1, w: 3.6 }, src, () => tween(sc, s.dur || 1600, t => { L.h = s.h * t; if (C) C.h = s.crema * t; draw(sc); }));
      await leave(sc, src);
    },
    async sprinkle(sc, s) {
      const src = await enter(sc, s);
      const L = s.h ? addLayer(sc, s) : null;
      const p = particles(sc, src, s);
      await tween(sc, s.pdur || 1000, t => { if (L) { L.h = s.h * t; draw(sc); } });
      await p;
      await leave(sc, src);
    },
    async ice(sc, s) {
      const src = await enter(sc, s, 'scoop');
      const n = s.n || 3, R = [12, -18, 8, -10, 16], D = [0, 8, 3, 6, 1];
      for (let i = 0; i < n; i++) {
        const w = Math.max(8, Math.min(halfW(sc.v, sc.surfY) - 18, 40));
        const c = { el: el('rect', { class: 'ice', width: 26, height: 24, rx: 5 }, sc.iceG), dx: n > 1 ? (i / (n - 1) - 0.5) * 2 * w * 0.8 : 0, r: R[i % 5], dy: D[i % 5], y0: src.y, f: 0 };
        sc.ice.push(c);
        await tween(sc, 460, t => { c.f = t; draw(sc); }, E.bounce);
        sfx(sc, 'clink');
      }
      await leave(sc, src);
    },
    async slab(sc, s) {
      const src = await enter(sc, s, 'knife');
      const b = el('rect', { class: 'butter', x: -16, y: -8, width: 32, height: 13, rx: 3 }, sc.topG);
      const y0 = src.y;
      await tween(sc, 520, t => b.setAttribute('transform', `translate(${src.x - 26 + 20 * t} ${y0 + (sc.surfY - 2 - y0) * t})`), E.bounce);
      await leave(sc, src);
      const L = addLayer(sc, { id: 'butter', color: s.color, mix: false });
      await tween(sc, 1000, t => { b.setAttribute('transform', `translate(194 ${sc.surfY - 2 + 3 * t}) scale(${1 - t * 0.3} ${1 - t * 0.45})`); L.h = s.h * t; draw(sc); });
    },
    async mound(sc, s) {
      const src = await enter(sc, s, 'spoon');
      const p = particles(sc, src, { ...s, n: 34 });
      const y = sc.surfY, rx = halfW(sc.v, y) * 0.94, ht = s.ht || 54;
      const m = el('path', { class: 'mound', fill: s.color, d: `M${200 - rx} ${y}C${200 - rx * 0.7} ${y - ht * 0.5} ${200 - rx * 0.35} ${y - ht} 200 ${y - ht}C${200 + rx * 0.35} ${y - ht} ${200 + rx * 0.7} ${y - ht * 0.5} ${200 + rx} ${y}Z` }, sc.topG);
      await tween(sc, 1100, t => m.setAttribute('transform', `translate(0 ${(y * (1 - t)).toFixed(1)}) scale(1 ${Math.max(t, 0.001)})`), E.out);
      await p;
      await leave(sc, src);
    },
    async dollop(sc, s) {
      const src = await enter(sc, s, 'cream');
      const y = sc.surfY, r = Math.min(halfW(sc.v, y) - 4, 40);
      const g = el('g', { class: 'cream' }, sc.topG);
      g.innerHTML = `<ellipse cx="200" cy="${y - 4}" rx="${r}" ry="${r * 0.42}"/><ellipse cx="${200 - r * 0.45}" cy="${y - r * 0.48}" rx="${r * 0.52}" ry="${r * 0.42}"/><ellipse cx="${200 + r * 0.42}" cy="${y - r * 0.52}" rx="${r * 0.52}" ry="${r * 0.44}"/><ellipse cx="200" cy="${y - r * 0.9}" rx="${r * 0.44}" ry="${r * 0.38}"/><path d="M195 ${y - r * 1.16}q9 -15 3 -24q11 9 5 24z"/>`;
      sfx(sc, 'pour', 1);
      await tween(sc, 1000, t => g.setAttribute('transform', `translate(0 ${(y * (1 - t)).toFixed(1)}) scale(1 ${Math.max(t, 0.001)})`), E.out);
      sfx(sc, 'pour', 0);
      await leave(sc, src);
    },
    async stir(sc, s) {
      const v = sc.v, y = v.B - 12, len = v.B - v.T + 48;
      const to = s.to || avg(sc);
      let sp = null;
      if (!sc.fast || s.keep) {
        sp = el('g', { class: 'spoon' }, sc.toolG);
        sp.innerHTML = `<path d="M0 0V${-len}"/><ellipse cx="0" cy="-2" rx="7" ry="10"/>`;
      }
      const amp = Math.max(6, halfW(v, y) - 14), go = blend(sc, to);
      sfx(sc, 'stir');
      await tween(sc, s.dur || 1500, t => {
        if (sp) { const a = Math.sin(t * Math.PI * 6); sp.setAttribute('transform', `translate(${(200 + a * amp).toFixed(1)} ${y}) rotate(${(a * 8).toFixed(1)})`); }
        go(t); draw(sc);
      }, E.lin);
      merge(sc, to);
      if (!sp) return;
      if (s.keep) sp.setAttribute('transform', `translate(${200 + amp * 0.55} ${y}) rotate(9)`);
      else { await tween(sc, 250, t => sp.setAttribute('opacity', 1 - t)); sp.remove(); }
    },
    async pull(sc, s) {
      const src = await enter(sc, { ...s, high: 1 }, 'mug');
      const F = addLayer(sc, { id: 'foam', color: s.fc, foam: true, mix: false });
      const go = blend(sc, s.to);
      await stream(sc, { color: s.to, w: 8, wob: 1 }, src, () => tween(sc, s.dur || 2100, t => { go(t); F.h = s.h * t; draw(sc); }));
      merge(sc, s.to);
      await leave(sc, src);
    },
    async shake(sc, s) {
      const src = await enter(sc, s, 'shaker');
      sfx(sc, 'shake');
      await tween(sc, 1100, t => src.g.setAttribute('transform', `translate(${(src.x + Math.sin(t * Math.PI * 12) * 7).toFixed(1)} ${(src.y + Math.cos(t * Math.PI * 12) * 5).toFixed(1)})`), E.lin);
      src.g.setAttribute('transform', `translate(${src.x} ${src.y})`);
      const Ls = s.layers.map(o => addLayer(sc, o));
      await stream(sc, { color: s.layers[0].color, w: 9 }, src, () => tween(sc, s.dur || 1400, t => { Ls.forEach((L, i) => { L.h = s.layers[i].h * t; }); draw(sc); }));
      await leave(sc, src);
    },
    async tie(sc) {
      const o = sc.frontG.querySelector('.bag-open'), k = sc.frontG.querySelector('.bag-tied');
      if (!o || !k) return;
      const str = k.querySelector('.string');
      await tween(sc, 500, t => { o.setAttribute('opacity', 1 - t); k.setAttribute('opacity', t); if (t > 0.5) sc.clip.setAttribute('d', BAG_T); });
      if (str) { str.style.strokeDasharray = '1'; str.style.strokeDashoffset = sc.fast ? '0' : '1'; await tween(sc, 600, t => { str.style.strokeDashoffset = String(1 - t); }); }
      const w = el('rect', { class: 'straw', x: 204, y: 112, width: 9, height: 124, rx: 2, transform: 'rotate(14 208 190)', opacity: 0 }, sc.topG);
      await tween(sc, 300, t => w.setAttribute('opacity', t));
      sfx(sc, 'pop');
    },
    async lid(sc) {
      const v = sc.v, a = v.a + v.w + 4;
      const g = el('g', { class: 'lid', opacity: 0 }, sc.topG);
      g.innerHTML = `<path d="M${200 - a + 6} ${v.T - 4}Q${200 - a + 8} ${v.T - 22} ${200 - a + 24} ${v.T - 24}H${200 + a - 24}Q${200 + a - 8} ${v.T - 22} ${200 + a - 6} ${v.T - 4}Z"/><rect x="${200 - a}" y="${v.T - 8}" width="${2 * a}" height="12" rx="6"/><rect class="lid-hole" x="${200 + a - 42}" y="${v.T - 20}" width="16" height="4" rx="2"/>`;
      await tween(sc, 420, t => { g.setAttribute('opacity', t); g.setAttribute('transform', `translate(0 ${(-40 * (1 - t)).toFixed(1)})`); }, E.bounce);
      sfx(sc, 'pop');
    }
  };

  function steam(sc) {
    const y = sc.v.T - 8;
    const g = el('g', { class: 'steam' }, sc.topG);
    g.innerHTML = [-18, 2, 20].map((dx, i) => `<path style="animation-delay:${i * 0.7}s" d="M${200 + dx} ${y}q-9 -14 0 -28q9 -14 0 -28"/>`).join('');
  }

  class Stage {
    constructor(svg, opt = {}) {
      this.svg = svg;
      this.mini = !!opt.mini;
      this.sc = null;
      this.decor = '';
      svg.setAttribute('viewBox', this.mini ? '50 96 300 320' : '0 0 400 440');
    }
    empty(vid) { newScene(this, vid); }
    stop() { if (this.sc) this.sc.dead = true; if (window.Snd) window.Snd.play('pour', 0); }
    async show(r) {
      const sc = newScene(this, r.vessel);
      sc.fast = true;
      for (const s of r.steps) await STEP[s.k](sc, s);
      if (r.hot && !sc.dead && !this.mini) steam(sc);
    }
    async play(r, onStep) {
      const sc = newScene(this, r.vessel);
      if (reduced()) sc.fast = true;
      for (let i = 0; i < r.steps.length; i++) {
        if (sc.dead) return false;
        if (onStep) onStep(i);
        await STEP[r.steps[i].k](sc, r.steps[i]);
        if (!sc.fast) await wait(sc, 170);
      }
      if (sc.dead) return false;
      if (r.hot) steam(sc);
      if (onStep) onStep(r.steps.length);
      return true;
    }
  }
  Stage.mix = mix;
  Stage.shade = shade;
  window.Stage = Stage;
})();
