/* Italian bar: vocabulary, naming rules and recipes. */
(function () {
  'use strict';
  const C = (window.COUNTRIES = window.COUNTRIES || {});
  const shade = (c, t) => window.Stage.shade(c, t);

  const groups = [
    { id: 'caffe', label: 'Coffee', choices: [
      { id: 'espresso', label: 'Espresso', word: 'Caffè', say: 'kahf-FEH', desc: 'In Italy “un caffè” simply means an espresso.' },
      { id: 'doppio', label: 'Double shot', word: 'Doppio', say: 'DOHP-pyoh', desc: 'Two shots in one cup.' },
      { id: 'deca', label: 'Decaf', word: 'Decaffeinato', say: 'deh-kahf-feh-ee-NAH-toh', desc: 'Plenty of Italians just ask for “un Hag”, after an old decaf brand.' },
      { id: 'orzo', label: 'Barley', word: 'Orzo', say: 'OR-tsoh', desc: 'Roasted barley brewed like coffee: toasty, mild and caffeine-free.' }
    ] },
    { id: 'estr', label: 'How long a pull', choices: [
      { id: 'ristretto', label: 'Short and strong', word: 'Ristretto', say: 'ree-STRET-toh', desc: '“Restricted”: less water through the coffee, two intense sips.' },
      { id: 'normale', label: 'Normal', word: '', say: '', desc: 'About 25 ml, drunk in a couple of sips.' },
      { id: 'lungo', label: 'Long', word: 'Lungo', say: 'LOON-goh', desc: '“Long”: more water run through the same coffee.' },
      { id: 'americano', label: 'Topped with hot water', word: 'Americano', say: 'ah-meh-ree-KAH-noh', desc: 'An espresso lengthened with hot water in a bigger cup.' }
    ] },
    { id: 'latte', label: 'Milk', choices: [
      { id: 'nessuno', label: 'No milk', word: '', say: '', desc: 'Just coffee.' },
      { id: 'macchia', label: 'A spot of foam', word: 'Macchiato', say: 'mahk-KYAH-toh', desc: '“Stained” with a spoonful of milk foam.' },
      { id: 'cappuccino', label: 'Milk and thick foam', word: 'Cappuccino', say: 'kahp-poo-CHEE-noh', desc: 'Espresso, steamed milk and a thick cap of foam. Named after the brown habits of Capuchin friars.' },
      { id: 'latte', label: 'Lots of hot milk', word: 'Latte', say: 'LAHT-teh', desc: 'Mostly hot milk. Ask for just “un latte” and you get a glass of milk.' },
      { id: 'lm', label: 'Milk first, coffee last', word: 'Latte macchiato', say: 'LAHT-teh mahk-KYAH-toh', desc: 'A glass of hot milk “stained” by an espresso poured in at the end.' }
    ] },
    { id: 'extra', label: 'Something extra', choices: [
      { id: 'nessuno', label: 'Nothing', word: '', say: '', desc: 'Nothing added.' },
      { id: 'grappa', label: 'A shot of grappa', word: 'Corretto', say: 'kohr-RET-toh', desc: '“Corrected” with a splash of grappa (or sambuca, or brandy).' },
      { id: 'cacao', label: 'Cocoa', word: 'Cacao', say: 'kah-KAH-oh', desc: 'Cocoa powder. With a spot of foam in a little glass it becomes a Marocchino.' },
      { id: 'panna', label: 'Whipped cream', word: 'Con panna', say: 'kohn PAHN-nah', desc: 'A cloud of whipped cream on top.' },
      { id: 'cioccolata', label: 'Chocolate and cream', word: 'Bicerin', say: 'bee-cheh-REEN', desc: 'Turin’s layered drink: hot chocolate, espresso, cream. Don’t stir it.' },
      { id: 'mandorla', label: 'Almond syrup', word: 'Leccese', say: 'let-CHEH-zeh', desc: 'Lecce’s summer coffee: espresso over ice with almond milk syrup.' }
    ] },
    { id: 'temp', label: 'Temperature', choices: [
      { id: 'caldo', label: 'Hot', word: '', say: '', desc: 'Served hot.' },
      { id: 'ghiaccio', label: 'On ice', word: 'In ghiaccio', say: 'een GYAHT-choh', desc: 'Poured over ice cubes in a tumbler.' },
      { id: 'shakerato', label: 'Shaken with ice', word: 'Shakerato', say: 'shay-keh-RAH-toh', desc: 'Shaken hard with ice and sugar, poured foamy into a stemmed glass.' }
    ] },
    { id: 'zucchero', label: 'Sugar', choices: [
      { id: 'senza', label: 'No sugar', word: '', say: '', desc: 'Drink it bitter. For a shakerato, say “amaro”.' },
      { id: 'poco', label: 'A little', word: '', say: '', desc: 'Half a packet from the sugar bowl on the counter.' },
      { id: 'normale', label: 'One packet', word: '', say: '', desc: 'You add it yourself from the counter.' }
    ] },
    { id: 'dove', label: 'Where', choices: [
      { id: 'banco', label: 'Standing at the bar', word: 'Al banco', say: 'ahl BAHN-koh', desc: 'At the counter: quick, cheaper, very Italian.' },
      { id: 'tavolo', label: 'At a table', word: 'Al tavolo', say: 'ahl TAH-voh-loh', desc: 'Sitting down usually costs more, sometimes double.' },
      { id: 'asporto', label: 'Take away', word: 'Da portare via', say: 'dah pohr-TAH-reh VEE-ah', desc: 'Less common in Italy, but most bars have paper cups now.' }
    ] }
  ];

  const defaults = { caffe: 'espresso', estr: 'normale', latte: 'nessuno', extra: 'nessuno', temp: 'caldo', zucchero: 'poco', dove: 'banco' };

  const req = {
    'extra.grappa': { latte: ['nessuno'], temp: ['caldo'] },
    'extra.panna': { latte: ['nessuno'], temp: ['caldo'] },
    'extra.cioccolata': { latte: ['nessuno'], temp: ['caldo'], estr: ['normale'], caffe: ['espresso', 'doppio', 'deca'] },
    'extra.mandorla': { latte: ['nessuno'], temp: ['ghiaccio'], estr: ['normale'], caffe: ['espresso', 'doppio', 'deca'] },
    'extra.cacao': { latte: ['macchia', 'cappuccino'], temp: ['caldo'] },
    'temp.shakerato': { latte: ['nessuno'], extra: ['nessuno'], estr: ['normale'], caffe: ['espresso', 'doppio', 'deca'] },
    'temp.ghiaccio': { latte: ['nessuno'], extra: ['nessuno', 'mandorla'], estr: ['normale', 'ristretto'] },
    'latte.lm': { estr: ['normale'], temp: ['caldo'], extra: ['nessuno'], caffe: ['espresso', 'doppio', 'deca'] },
    'latte.cappuccino': { estr: ['normale'], temp: ['caldo'], extra: ['nessuno', 'cacao'] },
    'latte.latte': { estr: ['normale'], temp: ['caldo'], extra: ['nessuno'], caffe: ['espresso', 'doppio', 'deca'] },
    'latte.macchia': { temp: ['caldo'], extra: ['nessuno', 'cacao'] },
    'estr.americano': { latte: ['nessuno', 'macchia'], temp: ['caldo'], extra: ['nessuno'], caffe: ['espresso', 'doppio', 'deca'] },
    'caffe.orzo': { temp: ['caldo'], extra: ['nessuno', 'cacao'], estr: ['normale'] }
  };
  const alt = {};
  const msgs = {
    'extra.cioccolata>latte': 'A bicerin gets cream, not milk.',
    'temp.shakerato>latte': 'A shakerato is shaken without milk.',
    'extra.mandorla>temp': 'Caffè leccese is always poured over ice.'
  };

  const find = (g, c) => groups.find(x => x.id === g).choices.find(x => x.id === c);

  function name(s) {
    const P = [], p = (w, say, mean) => P.push({ w, say, mean, origin: '', zh: '' });
    const orzo = s.caffe === 'orzo';
    const caffe = () => p('Caffè', 'kahf-FEH', 'coffee, meaning espresso');
    if (s.extra === 'cioccolata') p('Bicerin', 'bee-cheh-REEN', '“little glass” in Piedmontese: chocolate, espresso, cream');
    else if (s.extra === 'mandorla') { caffe(); p('leccese', 'let-CHEH-zeh', 'from Lecce: on ice with almond syrup'); }
    else if (s.temp === 'shakerato') { caffe(); p('shakerato', 'shay-keh-RAH-toh', 'shaken with ice'); }
    else if (s.latte === 'lm') { p('Latte', 'LAHT-teh', 'milk'); p('macchiato', 'mahk-KYAH-toh', 'stained, with espresso'); }
    else if (s.latte === 'cappuccino') p('Cappuccino', 'kahp-poo-CHEE-noh', 'espresso, steamed milk, thick foam');
    else if (s.latte === 'latte') { caffe(); p('latte', 'LAHT-teh', 'with lots of milk'); }
    else if (s.latte === 'macchia' && s.extra === 'cacao') p('Marocchino', 'mah-rohk-KEE-noh', 'espresso, cocoa and foam in a little glass, from Piedmont');
    else if (s.latte === 'macchia') { if (orzo) p('Orzo', 'OR-tsoh', 'barley'); else caffe(); p('macchiato', 'mahk-KYAH-toh', 'stained with a spot of foam'); }
    else {
      if (orzo) { p('Caffè', 'kahf-FEH', 'coffee'); p('d’orzo', 'DOHR-tsoh', 'of barley'); } else caffe();
      if (s.estr === 'americano') p('americano', 'ah-meh-ree-KAH-noh', 'topped up with hot water');
      if (s.extra === 'grappa') p('corretto', 'kohr-RET-toh', '“corrected” with grappa');
      if (s.extra === 'panna') p('con panna', 'kohn PAHN-nah', 'with whipped cream');
      if (s.temp === 'ghiaccio') p('in ghiaccio', 'een GYAHT-choh', 'on ice');
    }
    if (orzo && s.latte === 'cappuccino') p('d’orzo', 'DOHR-tsoh', 'made with barley');
    if (s.extra === 'cacao' && s.latte === 'cappuccino') p('con cacao', 'kohn kah-KAH-oh', 'with cocoa on top');
    if (s.estr === 'ristretto') p('ristretto', 'ree-STRET-toh', 'short and strong');
    if (s.estr === 'lungo') p('lungo', 'LOON-goh', 'long');
    if (s.caffe === 'doppio') p('doppio', 'DOHP-pyoh', 'double');
    if (s.caffe === 'deca') p('decaffeinato', 'deh-kahf-feh-ee-NAH-toh', 'decaf');
    if (s.temp === 'shakerato' && s.zucchero === 'senza') p('amaro', 'ah-MAH-roh', 'bitter, no sugar');
    if (s.dove === 'asporto') p('da portare via', 'dah pohr-TAH-reh VEE-ah', 'to take away');
    return P;
  }

  function gloss(s) {
    const base = { espresso: 'espresso', doppio: 'double espresso', deca: 'decaf espresso', orzo: 'barley coffee' }[s.caffe];
    const len = { ristretto: 'short ', lungo: 'long ', normale: '', americano: '' }[s.estr];
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    let g;
    if (s.extra === 'cioccolata') g = `Hot chocolate, ${base} and cream, layered in a little glass`;
    else if (s.extra === 'mandorla') g = `${cap(base)} over ice with almond milk syrup`;
    else if (s.temp === 'shakerato') g = `${cap(base)} shaken with ice${s.zucchero === 'senza' ? ' and no sugar' : ' and sugar'}, served foamy in a stemmed glass`;
    else if (s.latte === 'lm') g = `A tall glass of hot milk and foam, stained with ${/^[aeiou]/.test(base) ? 'an' : 'a'} ${base}`;
    else if (s.latte === 'cappuccino') g = `${cap(len + base)} with steamed milk and a thick cap of foam${s.extra === 'cacao' ? ', dusted with cocoa' : ''}`;
    else if (s.latte === 'latte') g = `${cap(base)} with lots of hot milk`;
    else if (s.latte === 'macchia') g = s.extra === 'cacao' ? `${cap(base)} with cocoa and milk foam in a little glass` : `${cap(len + base)} with a spot of milk foam`;
    else {
      g = cap(len + base);
      if (s.estr === 'americano') g += ' topped up with hot water';
      if (s.extra === 'grappa') g += ' with a splash of grappa';
      if (s.extra === 'panna') g += ' under whipped cream';
      if (s.temp === 'ghiaccio') g += ' poured over ice';
    }
    return g + { banco: ', drunk standing at the bar', tavolo: ', brought to your table', asporto: ', to take away' }[s.dove] + '.';
  }

  /* ---------- recipe ---------- */
  function recipe(s) {
    const st = [];
    const ESP = { espresso: '#2b150a', doppio: '#2b150a', deca: '#341a0c', orzo: '#5b3a20' }[s.caffe];
    const orzo = s.caffe === 'orzo';
    const shotK = ({ ristretto: 0.62, normale: 1, lungo: 1.4, americano: 1 }[s.estr]) * (s.caffe === 'doppio' ? 1.7 : 1);
    let vessel;
    if (s.dove === 'asporto') vessel = 'paper';
    else if (s.extra === 'cioccolata' || (s.extra === 'cacao' && s.latte === 'macchia')) vessel = 'small';
    else if (s.extra === 'mandorla' || s.temp === 'ghiaccio') vessel = 'tumbler';
    else if (s.temp === 'shakerato') vessel = 'coupe';
    else if (s.latte === 'lm' || s.latte === 'latte') vessel = 'tall';
    else if (s.latte === 'cappuccino' || s.estr === 'americano') vessel = 'capp';
    else vessel = 'tazzina';
    const U = { tazzina: 0.42, capp: 0.2, tall: 0.1, small: 0.24, tumbler: 0.17, paper: 0.13, coupe: 0.3 }[vessel];
    const shotName = { espresso: 'Espresso', doppio: 'Double espresso', deca: 'Decaf espresso', orzo: 'Barley coffee' }[s.caffe];
    const how = { ristretto: ', cut short', lungo: ', run long', normale: '', americano: '' }[s.estr];
    const esp = o => st.push(Object.assign({ k: 'espresso', tag: orzo ? 'Orzo' : 'Espresso', color: ESP, h: U * shotK, crema: orzo ? 0 : U * 0.12, label: `${shotName} from the machine${how}` }, o));
    const sugar = () => { if (s.zucchero !== 'senza') st.push({ k: 'sprinkle', src: 'spoon', pc: '#ffffff', tag: 'Sugar', color: '#ffffff', n: s.zucchero === 'poco' ? 12 : 22, label: `Sugar from the bowl on the counter, ${s.zucchero === 'poco' ? 'half a packet' : 'one packet'} (you add it)` }); };
    const foam = (h, label) => st.push({ k: 'pour', src: 'jug', id: 'foam', tag: 'Milk foam', color: '#fffaf2', foam: true, mix: false, h, w: 9, label: label || 'Milk foam' });

    if (s.extra === 'cioccolata') {
      st.push({ k: 'pour', src: 'jug', fill: '#3a1a0f', tag: 'Hot chocolate', color: '#3a1a0f', h: 0.36, w: 9, label: 'Thick hot chocolate' });
      esp({ crema: 0, h: 0.26 });
      st.push({ k: 'pour', src: 'jug', fill: '#f6f0e4', tag: 'Cream', color: '#f6f0e4', mix: false, h: 0.26, w: 6, label: 'Cold cream floated on top. No stirring!' });
    } else if (s.extra === 'mandorla') {
      st.push({ k: 'ice', n: 4, tag: 'Ice', label: 'A tumbler of ice' });
      st.push({ k: 'pour', src: 'bottle', gc: '#ffffff', lc: '#9cc7e6', tag: 'Almond syrup', color: '#f3ece0', h: 0.14, w: 5, label: 'Latte di mandorla, almond milk syrup' });
      esp({ h: 0.3 });
      st.push({ k: 'stir', to: '#a97d56', label: 'Stir until cold and creamy' });
    } else if (s.temp === 'shakerato') {
      st.push({ k: 'shake', tag: 'Shaker', label: `Espresso, ice${s.zucchero === 'senza' ? '' : ' and sugar syrup'}, shaken hard`, layers: [{ id: 'sh', color: s.zucchero === 'senza' ? '#3b2112' : '#4a2a17', h: 0.6 }, { id: 'shfoam', color: '#cfa77d', foam: true, mix: false, h: 0.24 }] });
    } else if (s.temp === 'ghiaccio') {
      st.push({ k: 'ice', n: 4, tag: 'Ice', label: 'A tumbler of ice' });
      esp({ h: 0.34 * shotK });
      sugar();
      st.push({ k: 'stir', label: 'Stir to chill' });
    } else if (s.latte === 'lm') {
      st.push({ k: 'pour', src: 'jug', tag: 'Hot milk', color: '#f5ecdc', h: 0.5, w: 10, label: 'Hot milk first' });
      foam(0.22, 'A thick layer of foam');
      esp({ under: 'foam', crema: 0, color: '#a5764d', h: 0.13 * shotK, label: 'Espresso poured in last: it “stains” the milk' });
      sugar();
    } else if (s.latte === 'cappuccino') {
      esp();
      st.push({ k: 'pour', src: 'jug', tag: 'Steamed milk', color: '#fbf5ea', h: 0.32, w: 10, to: orzo ? '#b8916c' : '#b27a4c', label: 'Steamed milk' });
      foam(0.3, 'A thick cap of foam');
      if (s.extra === 'cacao') st.push({ k: 'sprinkle', src: 'duster', pc: '#5b3420', tag: 'Cocoa', color: '#6a3d24', mix: false, h: 0.025, n: 30, spread: 60, label: 'A dusting of cocoa' });
      sugar();
    } else if (s.latte === 'latte') {
      esp({ h: 0.12 * shotK });
      st.push({ k: 'pour', src: 'jug', tag: 'Hot milk', color: '#fbf6ec', h: 0.6, w: 10, to: '#c79d74', label: 'Lots of hot milk' });
      foam(0.06, 'A little foam');
      sugar();
    } else if (s.latte === 'macchia' && s.extra === 'cacao') {
      st.push({ k: 'sprinkle', src: 'duster', pc: '#4b2a18', tag: 'Cocoa', color: '#4b2a18', at: 'bottom', h: 0.05, n: 26, label: 'Cocoa powder in the bottom of the glass' });
      esp({ h: 0.3 });
      foam(0.32, 'Milk foam');
      st.push({ k: 'sprinkle', src: 'duster', pc: '#5b3420', tag: 'Cocoa', color: '#6a3d24', mix: false, h: 0.025, n: 30, spread: 50, label: 'More cocoa on top' });
    } else {
      esp();
      if (s.estr === 'americano') st.push({ k: 'pour', src: 'kettle', tag: 'Hot water', color: '#d9e6ea', h: 0.5, to: '#3b200f', label: 'Topped up with hot water' });
      if (s.extra === 'grappa') st.push({ k: 'pour', src: 'bottle', gc: '#e3f0e6', lc: '#ffffff', tag: 'Grappa', color: '#efe5c8', h: 0.09, w: 4, to: shade(ESP, 0.1), label: 'A splash of grappa' });
      if (s.latte === 'macchia') foam(s.estr === 'americano' ? 0.1 : 0.14, 'A spoonful of milk foam');
      sugar();
      if (s.extra === 'panna') st.push({ k: 'dollop', tag: 'Panna', label: 'Whipped cream on top' });
      else if (s.zucchero !== 'senza' && s.latte === 'nessuno') st.push({ k: 'stir', label: 'Stir' });
    }
    if (s.dove === 'asporto') st.push({ k: 'lid', label: 'A lid to take away' });
    return { vessel, hot: s.temp === 'caldo' && s.dove !== 'asporto', steps: st };
  }

  const M = o => Object.assign({}, defaults, o);
  const menu = [
    { s: M({}), note: 'The default. Order “un caffè” and this is what comes.' },
    { s: M({ estr: 'ristretto' }), note: 'Shorter and stronger.' },
    { s: M({ estr: 'lungo' }), note: 'Longer and milder.' },
    { s: M({ caffe: 'doppio' }), note: 'Two shots.' },
    { s: M({ latte: 'macchia' }), note: 'An espresso with a spot of foam. Fine any time of day.' },
    { s: M({ latte: 'cappuccino' }), note: 'A morning drink. Italians rarely order one after about 11.' },
    { s: M({ latte: 'latte' }), note: 'Say caffè latte, or you just get milk.' },
    { s: M({ latte: 'lm' }), note: 'Milk first, then the espresso goes in: three layers in a tall glass.' },
    { s: M({ latte: 'macchia', extra: 'cacao' }), note: 'Espresso, cocoa and foam in a small glass, from Piedmont.' },
    { s: M({ extra: 'grappa' }), note: 'With a splash of grappa, often after a meal.' },
    { s: M({ estr: 'americano' }), note: 'Espresso lengthened with hot water.' },
    { s: M({ temp: 'shakerato', zucchero: 'normale' }), note: 'Summer: shaken with ice until foamy.' },
    { s: M({ extra: 'mandorla', temp: 'ghiaccio' }), note: 'Lecce’s iced coffee with almond syrup.' },
    { s: M({ extra: 'cioccolata' }), note: 'Turin’s layered chocolate coffee. Sip, don’t stir.' },
    { s: M({ caffe: 'orzo' }), note: 'Barley “coffee”, caffeine-free.' },
    { s: M({ extra: 'panna' }), note: 'Espresso under whipped cream.' },
    { s: M({ latte: 'cappuccino', dove: 'asporto' }), note: 'To go, in a paper cup.' }
  ];

  const tips = [
    { b: '“Un caffè, per favore.”', t: 'That gets you an espresso. Nobody says “espresso” at the bar.' },
    { b: 'Pay first, sometimes.', t: 'In busy bars you pay at the cassa, then put your receipt (scontrino) on the counter and order.' },
    { b: 'Stand at the banco.', t: 'Drinking at the counter is quick and cheaper; table service often costs more.' },
    { b: 'Milk is for mornings.', t: 'Cappuccino and caffè latte are breakfast drinks. After lunch, have a caffè or a macchiato.' },
    { b: '“Latte” means milk.', t: 'Ask for a caffè latte, or you’ll get a glass of hot milk.' }
  ];

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lc = n => n.charAt(0).toLowerCase() + n.slice(1);
  function random() {
    const s = Object.assign({}, pick(menu).s);
    if (Math.random() < 0.25) s.caffe = pick(['doppio', 'deca']);
    if (Math.random() < 0.15) s.dove = 'asporto';
    if (Math.random() < 0.15 && s.latte === 'nessuno' && s.extra === 'nessuno' && s.temp === 'caldo') s.estr = pick(['ristretto', 'lungo']);
    s.zucchero = pick(['senza', 'poco', 'normale']);
    return s;
  }

  function react(s) {
    const milky = ['cappuccino', 'latte', 'lm'].includes(s.latte);
    const d = new Date(), h = d.getHours();
    if (milky && h >= 11) {
      const t = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
      return `Un ${s.latte === 'cappuccino' ? 'cappuccino' : 'latte'} alle ${t}? Va bene… (Milky coffee after about 11 gets a raised eyebrow.)`;
    }
    return '';
  }

  C.italy = {
    id: 'italy',
    title: 'Al bar',
    sub: 'Italy · caffè',
    server: 'Barista',
    greet: 'Buongiorno! Cosa le preparo? (What can I make you?)',
    decor: '<path class="wire" d="M298 86L324 66L350 86"/><circle cx="324" cy="66" r="3" fill="#7b7068"/><rect x="284" y="84" width="80" height="98" rx="4" fill="#8a6a43"/><rect x="290" y="90" width="68" height="86" rx="2" fill="#2d3330"/><text class="dz c" x="324" y="114">Caffè</text><text class="dz c" x="324" y="136" style="font-size:12px">Cappuccino</text><text class="dz c" x="324" y="158">Cornetti</text>',
    wrongLine: n => `Mah… questo è: ${n}.`,
    groups, defaults, req, alt, msgs, find, name, gloss, recipe, menu, tips, random, react,
    menuLede: 'The board behind the bar. Tap a drink to see what goes in and watch it made.',
    tipsTitle: 'How to order at an Italian bar',
    full: parts => parts.map(p => p.w).join(' '),
    phonetic: parts => parts.map(p => p.say).join(' · '),
    speech: parts => ({ text: 'Un ' + lc(parts.map(p => p.w).join(' ')) + ', per favore.', lang: 'it-IT' }),
    orderLine: n => pick([`Un ${lc(n)}? Subito!`, `${n}, arriva!`, `Va bene, un ${lc(n)}.`]),
    serveLine: n => pick([`Ecco il suo ${lc(n)}. Prego!`, `${n}. Ecco a lei!`, `Prego, ${lc(n)}. Buona giornata!`]),
    avatar: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#1f4fa3"/><path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="#fff"/><path d="M20 64c1-10 5-16 12-17 7 1 11 7 12 17z" fill="#1b1b1b"/><path d="M26 47l6 5 6-5-6 3z" fill="#fff"/><path d="M26 50l-4-3v6zM38 50l4-3v6z" fill="#d7322b"/><circle cx="32" cy="50" r="2" fill="#d7322b"/><circle cx="32" cy="29" r="13" fill="#e8b48a"/><path d="M19 27c-1-10 5-14 13-14s14 4 13 14c-3-6-7-8-13-8s-10 2-13 8z" fill="#2b1d16"/><circle cx="27" cy="29" r="1.6" fill="#2a1a12"/><circle cx="37" cy="29" r="1.6" fill="#2a1a12"/><path d="M25 35q7 -3 14 0q-3 3 -7 2q-4 1 -7 -2z" fill="#2b1d16"/></svg>'
  };
})();
