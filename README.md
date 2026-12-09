# Cross to the Mess

A tiny campus game for Channel i's 404 page. You're lost on campus, it's 9:10 pm, and the mess shuts at 9:30. Get from the lecture halls to your bhawan mess without being run over by a cycle, an e-rickshaw or a prof on a scooter, without walking into the joggers at LBS ground, and without waking the dogs or losing your ID card to a monkey.

- Real campus on the way: each day starts outside the APJ block, MGCL, the Gargi block or the Main Building (James Thomason Building), and those buildings stand in your way like trees do.
- Looks like Channel i: Lato, Semantic UI greys, and the visitor's own Channel i theme colour.
- Plain JavaScript and canvas, no libraries. The whole game is about 12 KB gzipped.
- Works with a keyboard, a mouse, or a phone (swipe, tap or the on-screen buttons).
- Every day is a different bhawan's mess, with faster traffic and less time.
- Everything is drawn in code. There are no image or sound files.

## Play it locally

You need Node.js 20 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:8080. The page rebuilds the game every time you reload.

## Put it on a 404 page

Build it once:

```sh
npm run build
```

Copy `dist/cross-to-the-mess.js` to the site and add two lines to its 404 page:

```html
<cross-to-the-mess></cross-to-the-mess>
<script src="/cross-to-the-mess.js"></script>
```

Keep a normal "Back to home" link on the page too; not everyone who lands there wants to play. `index.html` in this repo is a complete example 404 page.

The element takes two optional attributes:

- `seed`: the same seed always builds the same campus, which helps when you report or fix a bug.
- `theme`: one of Channel i's theme names (`violet`, `blue`, `teal`, `red`, ...). Leave it out and the game uses the theme the visitor picked in Channel i settings, or violet.

```html
<cross-to-the-mess seed="42" theme="blue"></cross-to-the-mess>
```

## How the code is laid out

```
src/
  index.js        the <cross-to-the-mess> element: wires everything together
  render.js       draws the board from the game state each frame
  engine/         game loop, input, canvas sizing, seeded random numbers
  game/
    config.js     board size, lives, timings and how each day gets harder
    kinds.js      everything that moves: speed, length, which lane, first day
    level.js      builds each day's lanes and moves things along them
    game.js       the rules: moving, getting hit, the clock, scoring
  sprites/        one file per thing on the board, drawn in code;
                  places.js has the landmarks and LBS ground
  data/           bhawans, mess menus, campus places and the game's messages
  ui/view.js      scores, messages, pause and game-over cards, d-pad
  ui/theme.js     Channel i theme colours
test/             tests for the rules and the level builder
```

The rules in `src/game/` never touch the page, so they can be tested with plain Node.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Serves the example page at http://localhost:8080 and rebuilds on reload |
| `npm test` | Runs the tests |
| `npm run build` | Builds the minified game into `dist/` |
| `npm run size` | Fails if the built game is over 30 KB gzipped |

## Contributing

This repo is part of MergeFest '26. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you pick an issue.

## Licence

MIT. See [LICENSE](LICENSE).
