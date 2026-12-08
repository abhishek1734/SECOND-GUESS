# SECOND GUESS

A sudden-death browser game for designers. Pick a category, beat the clock, and see how long you can trust your instincts. One wrong answer ends the run.

## Play locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Choose a category to start. Press **1–4** to answer, **Enter** or **Space** to activate focused controls, **R** to retry, and **Escape** to leave a run or close a menu. Settings include sound, a light theme, and reduced motion. Finish a run to unlock Chaos Mode.

The game stores personal bests, recent runs, and badges in the current browser. The percentages displayed during a run are fictional and part of the game. Share a score as text or a PNG, or copy a challenge that preselects a category and a score to beat.

## Questions

The typed question bank lives in `src/data/questions.ts`. Append a row to a category with a difficulty, a trick type, a prompt, pipe-separated choices with the correct choice first, an explanation, and optionally a visual key and a hint. The game distributes correct choices across positions, shuffles distractors, and draws from the bank without repeats until it has exhausted the pool. The Chaos selection draws from the same banks.

## GitHub Pages

In the repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source. The included workflow builds and publishes `dist` on pushes to `main` and can also be run manually. No database or production secrets are required.
