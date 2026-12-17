# Order like a local

A small web game about ordering coffee the way locals do. Pick a country, step up to a counter styled like the real thing, and learn the words.

- **Singapore kopitiam:** kopi, teh, cham and Milo, with O, C, Po, Gao, Di Lo, Kosong, Siew Dai, Gah Dai, Peng, Tarik, Halia, Gu You, Dinosaur and Ta Pao.
- **Italian bar:** caffè, ristretto, lungo, doppio, macchiato, cappuccino, caffè latte, latte macchiato, marocchino, corretto, americano, shakerato, leccese, bicerin, orzo, con panna and da portare via.

## Three ways to play

1. **Make a drink.** Choose the drink, milk, strength, sweetness, ice and extras. The order's local name builds up as you choose, with a pronunciation guide, what each word means and which language it comes from. Press **Make it** to watch every ingredient go into a cup, glass, paper cup or takeaway bag, step by step. **Hear it** reads the order aloud where the browser has a voice for it.
2. **Menu.** The classics. Tap one to see it made.
3. **Challenge.** Eight orders. Some rounds give you a name to build, with the buttons in plain English, so you have to know what the words mean. Others show a drink being made and ask for its name. Streaks score extra; your best score is remembered in your browser.

Rules keep orders realistic: pick Kosong while the milk is condensed and Uncle switches you to C, because condensed milk is already sweet; pick a shakerato and the milk goes. A note under the ticket says what changed and why.

## Running it

It is a static site with no build step. Open `index.html` through any web server, for example:

```bash
python3 -m http.server 8000
```

then visit http://localhost:8000. To host it on GitHub Pages, enable Pages for this repository and point it at the branch and the root folder.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure, the home page shopfront illustrations |
| `css/style.css` | Layout and the themes: kopitiam red sign and tiles, Italian bar awning and marble, light and dark |
| `js/stage.js` | The drawing and animation engine: vessels, pour streams, layers, foam, ice, stirring, shaking, tying the bag |
| `js/sg.js`, `js/it.js` | One file per country: vocabulary, naming rules, recipes, menu, tips |
| `js/app.js` | Routing, the builder, the menu and the challenge |
| `js/audio.js` | Small synthesized sound effects |

## Adding a country

Add `js/<country>.js` that registers `window.COUNTRIES.<id>` with the same shape as `sg.js` or `it.js`:

- `groups`: the choices, each with an English `label`, the local `word` (empty when you say nothing), `say` (pronunciation) and `desc`.
- `defaults`, `req` (which choices need which), `alt` and `msgs`.
- `name(state)` returns the words of the order, `gloss(state)` an English description, `recipe(state)` the vessel and the animation steps.
- `menu`, `tips`, `random()`, and the server's lines and avatar.

Then load the script in `index.html`, add a door on the home page, a theme block in `style.css` keyed on `body[data-country=<id>]`, and the id to the route pattern in `app.js`.

Words and recipes vary from stall to stall and town to town; the app teaches the common versions.
