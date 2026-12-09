# Contributing

Thanks for helping people get to the mess on time. This repo is part of MergeFest '26, so follow the event's rules for claiming issues first.

## Before you start

1. Pick an issue and claim it as the MergeFest rules say. Don't start work on an issue someone else holds.
2. Fork the repo and make a branch for the issue.
3. Run `npm install`, then `npm run dev`, and play a few rounds so you know how the game feels.

## Ground rules

- **Keep it small.** The game sits on 404 pages and has to load instantly. Don't add libraries, and keep the build under 30 KB gzipped (`npm run size` checks this).
- **Original art only.** Draw sprites in code, like the ones in `src/sprites/`, or use art you made yourself. Nothing copied from other games, and no official IITR logos or emblems. Landmarks should look like the real building; check a photo.
- **Rules stay testable.** Code in `src/game/` must not touch the DOM or the canvas. If you change how the game plays, add or update a test in `test/`.
- **Phones count.** Check your change on a narrow screen with touch, not only with a keyboard.

## Where things go

| You want to... | Look at |
| --- | --- |
| Add a bhawan, a menu item or a funny message | `src/data/` |
| Change the route or move a landmark | `src/data/route.js` |
| Add a campus landmark | `src/data/places.js`, a drawing in `src/sprites/places.js`, and a spot in `src/data/route.js` |
| Add something new that moves | `src/game/kinds.js`, a sprite in `src/sprites/`, and `src/sprites/index.js` |
| Change how hard a day is | `dayDifficulty` in `src/game/config.js` |
| Change how lanes are built | `src/game/level.js` |
| Change scoring, lives, or when the mess shuts | `CLOSES_IN` and `DINNER` in `src/game/config.js`, and `src/game/game.js` |
| Change the stopwatch, lives and score, or the messages | `src/ui/view.js` |
| Change the dinner scene at the mess | `src/sprites/meal.js` |
| Add or change a snack | `SNACKS` in `src/game/config.js`, `eatSnack` in `src/game/game.js`, and its drawing in `src/sprites/effects.js` |
| Change hit, hop, sparkle or text effects | `src/sprites/effects.js` |

## Opening a pull request

- Run `npm test`, `npm run build` and `npm run size`. CI runs the same checks.
- Keep one issue per pull request, and link it with `Closes #123`.
- For anything you can see, attach a screenshot or a short screen recording, on a phone-sized screen if it affects touch.
- Write commit titles as one short line in the imperative: "Add a dog pack lane", not "added dogs".

## Bugs

When you report a bug, say what you did, what you expected and what happened, plus your browser and device. If it happens on one particular campus, load it again with a fixed `seed` (see the README) and include that seed.
