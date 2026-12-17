/* App: routing, the drink builder, the menu and the challenge game. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const CS = window.COUNTRIES;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const narrow = () => matchMedia('(max-width: 860px)').matches;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* blocked */ } }
  };

  const ST = {};            // the drink being built, per country
  let C = null;             // current country
  let mode = 'make';
  const stage = new window.Stage($('stage'));
  const menuDone = {};
  const G = { id: null, round: 0, total: 8, score: 0, streak: 0, type: 'make', target: null, build: null, answered: false };

  /* ---------- rules: the choice just clicked wins, the other side gives way ---------- */
  const nm = (c, g, v) => { const ch = c.find(g, v); return ch ? (ch.word || ch.label) : v; };
  const gl = (c, g) => c.groups.find(x => x.id === g).label.toLowerCase();
  function applyFix(c, s, ch) {
    const notes = [];
    for (let pass = 0; pass < 6; pass++) {
      let changed = false;
      for (const key in c.req) {
        const [g, v] = key.split('.');
        if (s[g] !== v) continue;
        const R = c.req[key];
        for (const h in R) {
          if (R[h].includes(s[h])) continue;
          if (g === ch) {
            // the choice just clicked wins: adjust the other group
            s[h] = R[h][0];
            notes.push(c.msgs[key + '>' + h] || `Switched ${gl(c, h)} to ${nm(c, h, s[h])} to go with ${nm(c, g, v)}.`);
          } else {
            // otherwise the older choice gives way
            s[g] = c.alt[key] || c.defaults[g];
            notes.push(c.msgs[h + '>' + key] || `Switched ${gl(c, g)} to ${nm(c, g, s[g])} to go with ${nm(c, h, s[h])}.`);
          }
          changed = true;
          if (s[g] !== v) break;
        }
      }
      if (!changed) break;
    }
    return notes;
  }
  const fullName = (c, s) => c.full(c.name(s));

  /* ---------- option chips ---------- */
  function optsHTML(c, s, words) {
    return c.groups.map(g => {
      const chips = g.choices.map(ch => {
        const on = s[g.id] === ch.id;
        const big = words ? (ch.word || ch.label) : ch.label;
        const small = words ? (ch.word ? ch.label : 'say nothing') : '';
        return `<button type="button" class="chip${words && !ch.word ? ' plain' : ''}" aria-pressed="${on}" data-g="${g.id}" data-c="${ch.id}" title="${esc(ch.desc || '')}"><b>${esc(big)}</b>${small ? `<small>${esc(small)}</small>` : ''}</button>`;
      }).join('');
      const d = words ? `<p class="desc">${esc(c.find(g.id, s[g.id]).desc || '')}</p>` : '';
      return `<fieldset class="grp"><legend>${esc(g.label)}</legend><div class="chips">${chips}</div>${d}</fieldset>`;
    }).join('');
  }
  function paintOpts(box, c, s, words) {
    const a = document.activeElement;
    const key = a && a.dataset && a.dataset.g ? [a.dataset.g, a.dataset.c] : null;
    box.innerHTML = optsHTML(c, s, words);
    if (key && box.contains(document.activeElement) === false) {
      const b = box.querySelector(`[data-g="${key[0]}"][data-c="${key[1]}"]`);
      if (b) b.focus({ preventScroll: true });
    }
  }

  /* ---------- steps list and speech bubble ---------- */
  function stepsList(r, i) {
    $('steps').innerHTML = r.steps.map((s, j) => `<li class="${j < i ? 'done' : j === i ? 'now' : ''}">${esc(s.label)}</li>`).join('');
  }
  function markStep(i) {
    [...$('steps').children].forEach((li, j) => { li.className = j < i ? 'done' : j === i ? 'now' : ''; });
  }
  function bubble(text) {
    if (!C) return;
    $('who').innerHTML = C.avatar + `<span>${esc(C.server)}</span>`;
    $('say').textContent = text || C.greet;
    $('bubble').hidden = false;
  }
  function note(t) { $('note').textContent = t || ''; }

  function speak(o) {
    try {
      if (!('speechSynthesis' in window)) throw new Error('no speech');
      const u = new SpeechSynthesisUtterance(o.text);
      u.lang = o.lang;
      const vs = speechSynthesis.getVoices();
      const v = vs.find(x => x.lang && x.lang.replace('_', '-').toLowerCase() === o.lang.toLowerCase()) ||
        vs.find(x => x.lang && x.lang.toLowerCase().startsWith(o.lang.slice(0, 2)));
      if (v) u.voice = v;
      u.rate = 0.85;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) {
      note('Speech isn’t available in this browser. Use the pronunciation guide under the name.');
    }
  }

  /* ---------- make ---------- */
  function renderMake() {
    const s = ST[C.id], parts = C.name(s), full = C.full(parts);
    $('tkName').textContent = full;
    $('tkSay').textContent = C.phonetic(parts);
    $('tkGloss').textContent = C.gloss(s);
    $('tkParts').innerHTML = parts.map(p => `<span class="part"><b>${esc(p.w)}</b>${p.zh ? `<i lang="zh">${esc(p.zh)}</i>` : ''}<small>${esc(p.mean)}${p.origin ? ` · ${esc(p.origin)}` : ''}</small></span>`).join('');
    paintOpts($('opts'), C, s, true);
    const r = C.recipe(s);
    stepsList(r, -1);
    stage.show(r);
    $('stage').setAttribute('aria-label', full);
  }
  async function makeIt() {
    const s = ST[C.id], full = fullName(C, s), r = C.recipe(s);
    stepsList(r, 0);
    bubble((C.react && C.react(s)) || C.orderLine(full, s));
    if (narrow()) $('stagewrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const done = await stage.play(r, markStep);
    if (done && mode === 'make') { bubble(C.serveLine(full, s)); window.Snd.play('bell'); }
  }

  /* ---------- menu ---------- */
  function renderMenu() {
    $('menuLede').textContent = C.menuLede;
    if (menuDone[C.id]) return;
    const g = $('menuGrid');
    g.innerHTML = C.menu.map((m, i) => `<button type="button" class="card" data-i="${i}"><svg class="mini" aria-hidden="true"></svg><b>${esc(fullName(C, m.s))}</b><small>${esc(m.note)}</small></button>`).join('');
    [...g.querySelectorAll('svg.mini')].forEach((svg, i) => new window.Stage(svg, { mini: true }).show(C.recipe(C.menu[i].s)));
    menuDone[C.id] = true;
  }

  /* ---------- challenge ---------- */
  function hud() {
    const best = +store.get('kopi-best-' + C.id) || 0;
    $('hRound').textContent = `Round ${Math.min(G.round, G.total)} of ${G.total}`;
    $('hScore').textContent = `${G.score} points`;
    $('hStreak').textContent = G.streak > 1 ? `${G.streak} in a row` : '';
    $('hBest').textContent = best ? `Best ${best}` : '';
  }
  function startGame() {
    Object.assign(G, { id: C.id, round: 0, score: 0, streak: 0, target: null });
    $('pEnd').hidden = true;
    $('oCard').hidden = false;
    nextRound();
  }
  function choicesFor(t) {
    const want = fullName(C, t), set = new Set([want]);
    let guard = 0;
    while (set.size < 4 && guard++ < 300) {
      const s = Object.assign({}, t), n = Math.random() < 0.5 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const g = C.groups[Math.floor(Math.random() * C.groups.length)];
        s[g.id] = g.choices[Math.floor(Math.random() * g.choices.length)].id;
        applyFix(C, s, g.id);
      }
      set.add(fullName(C, s));
    }
    while (set.size < 4) { const s = C.random(); applyFix(C, s); set.add(fullName(C, s)); }
    return shuffle([...set]);
  }
  function nextRound() {
    G.round++;
    if (G.round > G.total) return endGame();
    G.answered = false;
    G.type = G.round % 3 === 0 ? 'name' : 'make';
    let t, guard = 0;
    do { t = C.random(); applyFix(C, t); } while (G.target && fullName(C, t) === fullName(C, G.target) && guard++ < 20);
    G.target = t;
    G.build = Object.assign({}, C.defaults);
    if (G.round > 1) (narrow() && G.type === 'name' ? $('stagewrap') : $('playP')).scrollIntoView({ block: 'start', behavior: 'smooth' });
    hud();
    $('verdict').hidden = true;
    $('pBtns').hidden = false;
    bubble('');
    if (G.type === 'make') {
      $('oWho').textContent = 'A customer orders:';
      $('oName').textContent = fullName(C, t);
      $('oHelp').textContent = 'Make it. The buttons are in plain English now, so you need to know what the words mean.';
      $('pOpts').hidden = false;
      $('pChoices').hidden = true;
      $('serve').hidden = false;
      $('pOpts').classList.remove('locked');
      paintOpts($('pOpts'), C, G.build, false);
      const r = C.recipe(G.build);
      stepsList(r, -1);
      stage.show(r);
    } else {
      $('oWho').textContent = `${C.server} is making something.`;
      $('oName').textContent = 'What is it called?';
      $('oHelp').textContent = 'Watch what goes in, then pick its name.';
      $('pOpts').hidden = true;
      $('pChoices').hidden = false;
      $('serve').hidden = true;
      $('pChoices').innerHTML = choicesFor(t).map(n => `<button type="button" class="choice" data-n="${esc(n)}">${esc(n)}</button>`).join('');
      const r = C.recipe(t);
      stepsList(r, 0);
      stage.play(r, markStep);
    }
  }
  function award(ok) {
    let pts = 0;
    if (ok) { G.streak++; pts = 100 + (G.streak - 1) * 20; G.score += pts; window.Snd.play('ok'); }
    else { G.streak = 0; window.Snd.play('no'); }
    hud();
    return pts;
  }
  function diffs(want, got) {
    return C.groups.filter(g => want[g.id] !== got[g.id]).map(g => {
      const a = C.find(g.id, got[g.id]), b = C.find(g.id, want[g.id]);
      return `<li><b>${esc(g.label)}:</b> you chose ${esc(a.label)}, they wanted ${esc(b.label)}${b.word ? ` (${esc(b.word)})` : ''}.</li>`;
    }).join('');
  }
  function verdict(ok, pts, extra) {
    const want = fullName(C, G.target);
    const last = G.round >= G.total;
    $('verdict').innerHTML = `<p class="v-head ${ok ? 'ok' : 'no'}">${ok ? `Spot on! +${pts}` : 'Not quite.'}</p>
      <p><b>${esc(want)}</b>: ${esc(C.gloss(G.target))}</p>${extra || ''}
      <button type="button" class="go" id="next">${last ? 'See your score' : 'Next order'}</button>`;
    $('verdict').hidden = false;
    $('pBtns').hidden = true;
    $('next').focus({ preventScroll: true });
  }
  async function serve() {
    if (G.answered || G.type !== 'make') return;
    G.answered = true;
    const want = fullName(C, G.target), got = fullName(C, G.build), ok = want === got;
    const pts = award(ok);
    $('pOpts').classList.add('locked');
    const extra = ok ? '' : `<p>You made <b>${esc(got)}</b>.</p><ul class="diff">${diffs(G.target, G.build)}</ul>`;
    verdict(ok, pts, extra);
    bubble(ok ? C.serveLine(want, G.target) : C.wrongLine(got));
    const r = C.recipe(G.build);
    stepsList(r, 0);
    stage.play(r, markStep);
  }
  function answerName(n, btn) {
    if (G.answered) return;
    G.answered = true;
    const want = fullName(C, G.target), ok = n === want;
    const pts = award(ok);
    [...$('pChoices').children].forEach(b => { b.disabled = true; if (b.dataset.n === want) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    verdict(ok, pts, ok ? '' : `<p>You picked <b>${esc(n)}</b>.</p>`);
  }
  function skip() {
    if (G.answered) return;
    G.answered = true;
    award(false);
    verdict(false, 0, G.type === 'name' ? '' : '<p>Skipped. Here is how it’s made.</p>');
    if (G.type === 'make') { const r = C.recipe(G.target); stepsList(r, 0); stage.play(r, markStep); }
    else [...$('pChoices').children].forEach(b => { b.disabled = true; if (b.dataset.n === fullName(C, G.target)) b.classList.add('right'); });
  }
  function endGame() {
    const key = 'kopi-best-' + C.id, best = +store.get(key) || 0, rec = G.score > best;
    if (rec) store.set(key, String(G.score));
    const max = G.total * 100 + 20 * (G.total * (G.total - 1)) / 2;
    const r = G.score / max;
    const title = C.id === 'singapore'
      ? (r > 0.7 ? 'Kopi master. Uncle starts your order when he sees you.' : r > 0.35 ? 'Regular. Uncle nods at you now.' : 'Still learning. Practise in Make a drink, then come back.')
      : (r > 0.7 ? 'Barista-approved. You could pass for a local.' : r > 0.35 ? 'Habitué. The barista knows your face.' : 'Turista. Practise in Make a drink, then try again.');
    $('oCard').hidden = true; $('pOpts').hidden = true; $('pChoices').hidden = true; $('pBtns').hidden = true; $('verdict').hidden = true;
    $('pEnd').innerHTML = `<p class="end-score">${G.score}<small> points</small></p><p class="end-title">${esc(title)}</p>${rec && G.score ? '<p class="end-rec">New best score!</p>' : best ? `<p>Your best: ${best}</p>` : ''}<div class="btns"><button type="button" class="go" id="again">Play again</button><button type="button" class="ghost" id="practise">Practise</button></div>`;
    $('pEnd').hidden = false;
    hud();
    $('hRound').textContent = 'Finished';
  }

  /* ---------- routing ---------- */
  function setMode(m) {
    mode = m;
    ['make', 'menu', 'play'].forEach(x => {
      const t = $('tab-' + x);
      t.setAttribute('aria-selected', String(x === m));
      t.tabIndex = x === m ? 0 : -1;
      $(x + 'P').hidden = x !== m;
    });
    $('stagewrap').classList.toggle('playing', m === 'play');
    bubble('');
    note('');
    if (m === 'make') renderMake();
    else if (m === 'menu') { renderMenu(); renderStageOnly(); }
    else if (m === 'play') { if (G.id !== C.id || G.round === 0 || G.round > G.total) startGame(); else { hud(); stage.show(C.recipe(G.answered && G.type === 'make' ? G.build : G.type === 'make' ? G.build : G.target)); } }
  }
  function renderStageOnly() { const r = C.recipe(ST[C.id]); stepsList(r, -1); stage.show(r); }
  function openCountry(id, m) {
    const nc = CS[id];
    if (C !== nc) {
      C = nc;
      ST[id] = ST[id] || Object.assign({}, C.defaults);
      document.body.dataset.country = id;
      stage.decor = C.decor || '';
      $('cName').textContent = C.title;
      $('cSub').textContent = C.sub;
      $('tipsH').textContent = C.tipsTitle;
      $('tips').innerHTML = C.tips.map(t => `<li><b>${esc(t.b)}</b> ${esc(t.t)}</li>`).join('');
    }
    $('home').hidden = true;
    $('country').hidden = false;
    setMode(m);
  }
  function showHome() {
    stage.stop();
    document.body.dataset.country = 'home';
    $('country').hidden = true;
    $('home').hidden = false;
    C = null;
  }
  function route() {
    const m = location.hash.slice(1).match(/^(singapore|italy)(?:-(menu|challenge))?$/);
    if (!m) return showHome();
    const md = m[2] === 'menu' ? 'menu' : m[2] === 'challenge' ? 'play' : 'make';
    openCountry(m[1], md);
    if (!after || !narrow()) window.scrollTo(0, 0);
    runAfter();
  }
  const hashFor = (id, m) => '#' + id + (m === 'menu' ? '-menu' : m === 'play' ? '-challenge' : '');
  let after = null;   // something to run once the route has rendered
  function go(id, m, then) {
    const h = hashFor(id, m);
    after = then || null;
    if (location.hash === h) { openCountry(id, m); runAfter(); } else location.hash = h;
  }
  function runAfter() { const f = after; after = null; if (f) f(); }

  /* ---------- events ---------- */
  $('opts').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const s = ST[C.id];
    s[b.dataset.g] = b.dataset.c;
    const notes = applyFix(C, s, b.dataset.g);
    renderMake();
    note(notes.join(' '));
    bubble('');
  });
  $('pOpts').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b || G.answered) return;
    G.build[b.dataset.g] = b.dataset.c;
    applyFix(C, G.build, b.dataset.g);
    paintOpts($('pOpts'), C, G.build, false);
    const r = C.recipe(G.build); stepsList(r, -1); stage.show(r);
  });
  $('pChoices').addEventListener('click', e => { const b = e.target.closest('.choice'); if (b) answerName(b.dataset.n, b); });
  $('playP').addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'next') nextRound();
    else if (id === 'again') startGame();
    else if (id === 'practise') go(C.id, 'make');
  });
  $('serve').addEventListener('click', serve);
  $('skip').addEventListener('click', skip);
  $('go').addEventListener('click', makeIt);
  $('hear').addEventListener('click', () => speak(C.speech(C.name(ST[C.id]))));
  $('copy').addEventListener('click', async () => {
    const parts = C.name(ST[C.id]);
    const t = C.id === 'italy' ? C.speech(parts).text : C.full(parts);
    try { await navigator.clipboard.writeText(t); note('Copied: ' + t); }
    catch (e) { note('Couldn’t copy here. Your order: ' + t); }
  });
  $('menuGrid').addEventListener('click', e => {
    const b = e.target.closest('.card'); if (!b) return;
    ST[C.id] = Object.assign({}, C.menu[+b.dataset.i].s);
    go(C.id, 'make', makeIt);
  });
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b && C) go(C.id, b.dataset.mode); });
  document.querySelector('.tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const order = ['make', 'menu', 'play'], i = order.indexOf(mode);
    const n = order[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    go(C.id, n);
    $('tab-' + n).focus();
  });
  $('back').addEventListener('click', () => { location.hash = ''; showHome(); });
  const sndBtn = $('snd');
  const paintSnd = () => { sndBtn.setAttribute('aria-pressed', String(window.Snd.on)); sndBtn.setAttribute('aria-label', window.Snd.on ? 'Sound on' : 'Sound off'); };
  sndBtn.addEventListener('click', () => { window.Snd.toggle(); paintSnd(); });
  paintSnd();
  window.addEventListener('hashchange', route);

  /* ---------- boot, keeping the drinks you built across reloads ---------- */
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ st: ST }));
  const start = d => {
    if (d && d.st) for (const k in d.st) if (CS[k] && d.st[k]) ST[k] = Object.assign({}, CS[k].defaults, d.st[k]);
    route();
  };
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  window.__kopi = { applyFix, CS, ST };
})();
