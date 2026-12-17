/* Singapore kopitiam: vocabulary, naming rules and recipes. */
(function () {
  'use strict';
  const C = (window.COUNTRIES = window.COUNTRIES || {});
  const shade = (c, t) => window.Stage.shade(c, t);
  const mix = (a, b, t) => window.Stage.mix(a, b, t);

  const groups = [
    { id: 'drink', label: 'Drink', choices: [
      { id: 'kopi', label: 'Coffee', word: 'Kopi', zh: '咖啡', origin: 'Malay', say: 'koh-pee', desc: 'Robusta beans wok-roasted with sugar and margarine, brewed through a cloth “sock”.' },
      { id: 'teh', label: 'Tea', word: 'Teh', zh: '茶', origin: 'Hokkien', say: 'teh', desc: 'Strong black tea, brewed through a sock too.' },
      { id: 'cham', label: 'Coffee + tea', word: 'Cham', origin: 'Cantonese, “mix”', say: 'chum', desc: 'Half kopi, half teh in one cup. Also called Yuan Yang (鸳鸯).' },
      { id: 'milo', label: 'Malted chocolate', word: 'Milo', origin: 'Brand name', say: 'my-loh', desc: 'The malted chocolate drink of every Singapore childhood. Hokkien nickname: Tak Kiu, “kick ball”.' }
    ] },
    { id: 'milk', label: 'Milk', choices: [
      { id: 'condensed', label: 'Condensed milk', word: '', say: '', desc: 'The default, so you say nothing. It is sweetened, so plain “Kopi” is already sweet.' },
      { id: 'evap', label: 'Evaporated milk', word: 'C', origin: 'Hainanese', say: 'see', desc: 'Evaporated milk plus sugar. C is often traced to Carnation, the classic evaporated milk brand.' },
      { id: 'none', label: 'No milk', word: 'O', zh: '乌', origin: 'Hokkien, “black”', say: 'oh', desc: 'Black. “O” is Hokkien for black.' }
    ] },
    { id: 'strength', label: 'Strength', choices: [
      { id: 'po', label: 'Weaker', word: 'Po', zh: '薄', origin: 'Hokkien, “thin”', say: 'poh', desc: 'Less brew, topped up with hot water.' },
      { id: 'normal', label: 'Normal', word: '', say: '', desc: 'The house strength.' },
      { id: 'gao', label: 'Stronger', word: 'Gao', zh: '厚', origin: 'Hokkien, “thick”', say: 'gow', desc: 'More coffee or tea, less water.' },
      { id: 'dilo', label: 'Undiluted', word: 'Di Lo', origin: 'Hokkien', say: 'dee loh', desc: 'Straight from the sock, no water added at all. The thickest you can get.' }
    ] },
    { id: 'sugar', label: 'Sweetness', choices: [
      { id: 'kosong', label: 'No sugar', word: 'Kosong', origin: 'Malay, “zero”', say: 'koh-song', desc: 'Kosong means zero or empty in Malay.' },
      { id: 'siewdai', label: 'Less sweet', word: 'Siew Dai', zh: '少甜', origin: 'Hokkien', say: 'see-oh dye', desc: '“Less sweet”: less sugar, or less condensed milk.' },
      { id: 'normal', label: 'Normal', word: '', say: '', desc: 'The stall’s usual sweetness, which is sweet.' },
      { id: 'gahdai', label: 'Extra sweet', word: 'Gah Dai', zh: '加甜', origin: 'Hokkien', say: 'gah dye', desc: '“Add sweet”: more sugar or more condensed milk.' }
    ] },
    { id: 'temp', label: 'Hot or iced', choices: [
      { id: 'hot', label: 'Hot', word: '', say: '', desc: 'Served in a thick cup and saucer.' },
      { id: 'peng', label: 'Iced', word: 'Peng', zh: '冰', origin: 'Hokkien, “ice”', say: 'peng', desc: 'Over ice in a tall glass.' }
    ] },
    { id: 'extra', label: 'Something special', choices: [
      { id: 'none', label: 'Nothing', word: '', say: '', desc: 'Just the drink.' },
      { id: 'tarik', label: 'Pulled', word: 'Tarik', origin: 'Malay, “pull”', say: 'tah-reek', desc: 'Poured back and forth between two mugs from a height until it froths.' },
      { id: 'halia', label: 'Ginger', word: 'Halia', origin: 'Malay', say: 'hah-lee-ah', desc: 'Brewed with pounded ginger. Warming and a little spicy.' },
      { id: 'guyou', label: 'Butter', word: 'Gu You', zh: '牛油', origin: 'Hokkien', say: 'goo yoh', desc: 'A slab of butter melting on top. Old-school and rich.' },
      { id: 'dino', label: 'Powder mountain', word: 'Dinosaur', origin: 'Singlish', say: 'dinosaur', desc: 'Iced Milo buried under a heap of dry Milo powder.' }
    ] },
    { id: 'serve', label: 'Have here or take away', choices: [
      { id: 'here', label: 'Have here', word: '', say: '', desc: 'Drink it at the marble table.' },
      { id: 'tapao', label: 'Take away', word: 'Ta Pao', zh: '打包', origin: 'Cantonese, “pack”', say: 'dah pow', desc: 'Packed in a plastic bag, tied with a string handle, straw poking out.' }
    ] }
  ];

  const defaults = { drink: 'kopi', milk: 'condensed', strength: 'normal', sugar: 'normal', temp: 'hot', extra: 'none', serve: 'here' };

  /* When a choice needs certain values elsewhere. The choice just clicked wins; the other side is adjusted. */
  const req = {
    'extra.halia': { drink: ['teh'] },
    'extra.guyou': { drink: ['kopi'] },
    'extra.dino': { drink: ['milo'], temp: ['peng'] },
    'extra.tarik': { drink: ['teh', 'kopi', 'milo'], milk: ['condensed', 'evap'] },
    'strength.dilo': { drink: ['kopi', 'teh', 'cham'] },
    'sugar.kosong': { milk: ['evap', 'none'] }
  };
  /* What to fall back to (instead of the default) when the other side must give way. */
  const alt = { 'sugar.kosong': 'siewdai' };
  const msgs = {
    'sugar.kosong>milk': 'Condensed milk is already sweet, so “kosong” means evaporated milk instead (C).',
    'milk>sugar.kosong': 'Condensed milk is sweet on its own, so the least sweet is Siew Dai.',
    'extra.dino>temp': 'A dinosaur is always iced.',
    'temp>extra.dino': 'Dinosaurs only come iced, so the powder mountain is off.'
  };

  const find = (g, c) => groups.find(x => x.id === g).choices.find(x => x.id === c);

  function name(s) {
    const P = [];
    const add = g => { const ch = find(g, s[g]); if (ch && ch.word) P.push({ w: ch.word, say: ch.say, mean: ch.label.toLowerCase(), origin: ch.origin || '', zh: ch.zh || '' }); };
    add('drink'); add('milk');
    if (s.extra !== 'none') add('extra');
    add('strength'); add('sugar');
    if (s.extra !== 'dino') add('temp');
    add('serve');
    return P;
  }

  function gloss(s) {
    const noun = { kopi: 'coffee', teh: 'tea', cham: 'coffee and tea', milo: 'Milo' }[s.drink];
    const adj = { po: 'weak ', gao: 'strong ', dilo: 'undiluted ', normal: '' }[s.strength];
    const milk = { condensed: ' with condensed milk', evap: ' with evaporated milk', none: s.drink === 'milo' ? ' with no milk' : ', black' }[s.milk];
    const sweet = { kosong: ', no sugar', siewdai: ', less sweet', gahdai: ', extra sweet', normal: '' }[s.sugar];
    const extra = { tarik: ', pulled until frothy', halia: ', with ginger', guyou: ', with a slab of butter', dino: ', under a mountain of Milo powder', none: '' }[s.extra];
    const away = s.serve === 'tapao' ? ', to take away in a bag' : '';
    const t = (s.temp === 'peng' ? 'Iced ' : 'Hot ') + adj + noun + milk + sweet + extra + away + '.';
    return t.replace(/^(\w)/, m => m.toUpperCase());
  }

  /* ---------- recipe ---------- */
  const BREW = { kopi: '#2a150a', teh: '#7a2c10', cham: '#4a1f0d' };
  const brew = (d, st) => { const b = BREW[d]; return st === 'gao' ? shade(b, -0.25) : st === 'dilo' ? shade(b, -0.42) : st === 'po' ? shade(b, 0.12) : b; };
  function finalColor(s) {
    const T = {
      kopi: { condensed: '#94603a', evap: '#9d6c47', none: '#2b160b' },
      teh: { condensed: '#c47a45', evap: '#c98b5c', none: '#8c3513' },
      cham: { condensed: '#a96b3f', evap: '#ae7650', none: '#4f2410' },
      milo: { condensed: '#7e5236', evap: '#855a3e', none: '#5c3720' }
    };
    let c = T[s.drink][s.milk];
    if (s.strength === 'gao') c = shade(c, -0.18);
    if (s.strength === 'dilo') c = shade(c, -0.3);
    if (s.strength === 'po') c = shade(c, 0.12);
    if (s.extra === 'halia') c = mix(c, '#e5c46b', 0.12);
    if (s.milk === 'condensed' && s.sugar === 'gahdai') c = shade(c, 0.06);
    if (s.milk === 'condensed' && s.sugar === 'siewdai') c = shade(c, -0.05);
    return c;
  }

  function recipe(s) {
    const st = [], peng = s.temp === 'peng', bag = s.serve === 'tapao';
    const vessel = bag ? 'bag' : peng ? 'tall' : 'kopicup';
    const sweet = { kosong: 0, siewdai: 0.5, normal: 1, gahdai: 1.5 }[s.sugar];
    const word = { kopi: 'Kopi', teh: 'Teh', cham: 'Cham', milo: 'Milo' }[s.drink];

    const sweetener = () => {
      if (s.milk === 'condensed') {
        const h = { siewdai: 0.08, normal: 0.12, gahdai: 0.17 }[s.sugar] || 0.12;
        const amt = { siewdai: 'just a little', normal: 'a good spoonful', gahdai: 'extra' }[s.sugar] || 'a good spoonful';
        st.push({ k: 'pour', src: 'can', lc: '#2f6db5', tag: 'Condensed milk', color: '#f7efd9', h, w: 11, dur: 1300, label: `Condensed milk, ${amt}` });
      } else if (sweet > 0) {
        st.push({ k: 'sprinkle', src: 'spoon', pc: '#ffffff', tag: 'Sugar', color: '#ffffff', n: Math.round(14 * sweet) + 8, label: `Sugar, ${{ 0.5: 'half a spoon', 1: 'one spoon', 1.5: 'one and a half spoons' }[sweet]}` });
      }
    };

    if (s.drink !== 'milo') sweetener();
    if (s.extra === 'halia') st.push({ k: 'pour', src: 'jug', fill: '#e5c46b', tag: 'Ginger', color: '#e5c46b', h: 0.06, w: 5, label: 'Pounded ginger, steeped in' });

    if (s.drink === 'milo') {
      const h = { gao: 0.08, po: 0.04 }[s.strength] || 0.06;
      st.push({ k: 'sprinkle', src: 'spoon', pc: '#6b4226', tag: 'Milo powder', color: '#6b4226', h, n: 32, label: `Milo powder, ${{ gao: 'extra scoops', po: 'one small scoop' }[s.strength] || 'two big scoops'}` });
      st.push({ k: 'pour', src: 'kettle', tag: 'Hot water', color: '#e9eef0', h: 0.36, label: 'Hot water to melt the powder', to: '#5a3520' });
      sweetener();
    } else if (s.drink === 'cham') {
      const h = s.strength === 'po' ? 0.18 : 0.25;
      st.push({ k: 'pour', src: 'kettle', tag: 'Kopi', color: brew('kopi', s.strength), h, label: 'Kopi from the sock pot' });
      st.push({ k: 'pour', src: 'kettle', tag: 'Teh', color: brew('teh', s.strength), h, label: 'Teh from the second pot' });
      if (s.strength === 'po') st.push({ k: 'pour', src: 'kettle', tag: 'Hot water', color: '#e6edef', h: 0.14, label: 'Topped up with hot water' });
    } else {
      const h = s.strength === 'po' ? 0.36 : s.strength === 'dilo' ? 0.46 : 0.52;
      const how = { gao: ', extra strong', dilo: ', no water added', po: '', normal: '' }[s.strength];
      st.push({ k: 'pour', src: 'kettle', tag: word, color: brew(s.drink, s.strength), h, label: `${word} poured from the sock pot${how}` });
      if (s.strength === 'po') st.push({ k: 'pour', src: 'kettle', tag: 'Hot water', color: '#e6edef', h: 0.16, label: 'Topped up with hot water' });
    }

    if (s.milk === 'evap') st.push({ k: 'pour', src: 'can', lc: '#c8102e', tag: 'Evaporated milk', color: '#f1e8d2', h: 0.13, w: 9, label: 'Evaporated milk on top' });

    const fin = finalColor(s);
    if (s.extra === 'tarik') st.push({ k: 'pull', to: fin, fc: shade(fin, 0.5), h: 0.12, label: 'Pulled from mug to mug until frothy' });
    else st.push({ k: 'stir', to: fin, keep: !bag && !peng, label: s.milk === 'condensed' && !bag ? 'Stir (or leave the spoon in for you to stir)' : 'Stir' });

    if (s.extra === 'guyou') st.push({ k: 'slab', tag: 'Butter', color: '#f2cf55', h: 0.035, label: 'A slab of butter on top' });
    if (peng) st.push({ k: 'ice', tag: 'Ice', n: bag ? 3 : 4, label: 'Lots of ice' });
    if (s.extra === 'dino') st.push({ k: 'mound', tag: 'Milo powder', color: '#6e4428', pc: '#6e4428', ht: 56, label: 'A mountain of dry Milo powder' });
    if (bag) st.push({ k: 'tie', label: 'Tie the bag with string, add a straw' });
    return { vessel, hot: !peng && !bag, steps: st };
  }

  const M = o => Object.assign({}, defaults, o);
  const menu = [
    { s: M({}), note: 'The default: robusta, condensed milk, sweet.' },
    { s: M({ milk: 'none' }), note: 'Black with sugar.' },
    { s: M({ milk: 'evap' }), note: 'Evaporated milk and sugar: creamier, less cloying.' },
    { s: M({ milk: 'none', sugar: 'kosong' }), note: 'Black, no sugar. The purist’s order.' },
    { s: M({ milk: 'evap', sugar: 'siewdai' }), note: 'A very common office order.' },
    { s: M({ strength: 'gao', sugar: 'siewdai' }), note: 'Strong, a little less sweet.' },
    { s: M({ temp: 'peng' }), note: 'Iced kopi in a tall glass.' },
    { s: M({ extra: 'guyou' }), note: 'Butter melting on top. Ask the older uncles.' },
    { s: M({ drink: 'teh' }), note: 'Tea with condensed milk, sweet and orange-brown.' },
    { s: M({ drink: 'teh', milk: 'none' }), note: 'Black tea with sugar.' },
    { s: M({ drink: 'teh', extra: 'tarik' }), note: 'Pulled for a frothy top. A mamak stall classic.' },
    { s: M({ drink: 'teh', extra: 'halia' }), note: 'Ginger tea, good on a rainy day.' },
    { s: M({ drink: 'teh', temp: 'peng' }), note: 'Iced milk tea.' },
    { s: M({ drink: 'cham' }), note: 'Kopi and teh together. Hong Kong calls it yuenyeung.' },
    { s: M({ drink: 'milo', temp: 'peng' }), note: 'Iced Milo.' },
    { s: M({ drink: 'milo', temp: 'peng', extra: 'dino' }), note: 'Iced Milo under a heap of powder.' },
    { s: M({ temp: 'peng', serve: 'tapao' }), note: 'Takeaway in a plastic bag with a string handle.' }
  ];

  const tips = [
    { b: 'Say it in order.', t: 'Drink, then milk (O or C), then strength, then sweetness, then Peng, then Ta Pao.' },
    { b: 'Plain “Kopi” is sweet.', t: 'It comes with condensed milk. Say O for black, C for evaporated milk.' },
    { b: 'Kopitiam', t: 'is kopi (Malay) plus tiam (Hokkien for shop). The menu mixes Malay, Hokkien, Hainanese and Cantonese.' },
    { b: 'Chope first.', t: 'Leave a packet of tissues on an empty table to reserve it, then go and order.' },
    { b: 'Ta Pao comes in a bag.', t: 'Many stalls still pack drinks in a plastic bag with a string loop. Hang it on a finger.' }
  ];

  const pick = a => a[Math.floor(Math.random() * a.length)];
  function random() {
    const s = {
      drink: pick(['kopi', 'kopi', 'kopi', 'teh', 'teh', 'cham', 'milo']),
      milk: pick(['condensed', 'evap', 'none']),
      strength: pick(['normal', 'normal', 'normal', 'gao', 'po', 'dilo']),
      sugar: pick(['normal', 'kosong', 'siewdai', 'gahdai']),
      temp: pick(['hot', 'hot', 'peng']),
      extra: 'none',
      serve: Math.random() < 0.15 ? 'tapao' : 'here'
    };
    if (Math.random() < 0.22) s.extra = pick({ kopi: ['guyou', 'tarik'], teh: ['tarik', 'halia'], milo: ['dino', 'tarik'], cham: ['none'] }[s.drink]);
    return s;
  }

  C.singapore = {
    id: 'singapore',
    title: 'Kopitiam',
    sub: 'Singapore · 咖啡店',
    server: 'Uncle',
    greet: 'Yes boss, drink what?',
    decor: '<path class="wire" d="M298 86L324 66L350 86"/><circle cx="324" cy="66" r="3" fill="#7b7068"/><rect x="286" y="84" width="76" height="98" rx="6" fill="#fff" stroke="#c0262d" stroke-width="4"/><path d="M288 86h72v18h-72z" fill="#c0262d"/><text class="dz h" x="324" y="100">饮料</text><text class="dz" x="324" y="126">咖啡 Kopi</text><text class="dz" x="324" y="148">茶 Teh</text><text class="dz" x="324" y="170">美禄 Milo</text>',
    wrongLine: n => `Aiyo, that one is ${n} leh.`,
    groups, defaults, req, alt, msgs, find, name, gloss, recipe, menu, tips, random,
    menuLede: 'The classics. Tap one to see what goes in and watch Uncle make it.',
    tipsTitle: 'How to order at a kopitiam',
    full: parts => parts.map(p => p.w).join(' '),
    phonetic: parts => parts.map(p => p.say).join(' · '),
    speech: parts => ({ text: parts.map(p => p.say.replace(/-/g, ' ')).join(', '), lang: 'en-SG' }),
    orderLine: (n, s) => pick(s && s.serve === 'tapao' ? [`${n}, one! Can, wait ah.`, `OK boss, one ${n}. Packing for you.`] : [`${n}, one! Can, wait ah.`, `OK boss, one ${n}.`, `${n}? Can! Sit down first, I bring over.`]),
    serveLine: (n, s) => s.serve === 'tapao' ? pick([`Your ${n}, ta pao. Hold the string ah.`, `${n} ta pao, here you go.`]) : pick([`${n}, here you go boss.`, `${n} ready! Careful, hot hot.`, `Your ${n}. Enjoy ah.`]).replace('Careful, hot hot.', s.temp === 'peng' ? 'Nice and cold.' : 'Careful, hot hot.'),
    avatar: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#c0262d"/><path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="#fff"/><path d="M22 46l4 18M42 46l-4 18" stroke="#e8e2d8" stroke-width="3"/><path d="M40 44c6 2 10 6 12 12l-8 2z" fill="#f3f0ea" stroke="#d9d2c6"/><circle cx="32" cy="29" r="13" fill="#e9b98f"/><path d="M19 27c0-9 6-13 13-13s13 4 13 13c-2-5-6-7-13-7s-11 2-13 7z" fill="#bdb8b0"/><circle cx="27" cy="30" r="1.6" fill="#2a1a12"/><circle cx="37" cy="30" r="1.6" fill="#2a1a12"/><path d="M27 36q5 4 10 0" stroke="#7a3e26" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };
})();
