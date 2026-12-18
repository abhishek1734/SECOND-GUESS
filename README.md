# SECOND GUESS

A sudden-death browser game for designers. Pick a category, beat the clock, and see how long you can trust your instincts. One wrong answer ends the run.

[Play SECOND GUESS](https://playsecondguess.vercel.app/) · [Design documentation](DESIGN.md)

## Play locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Press **Prove it** and choose a category to begin. Press **1–4** to answer, **Enter** or **Space** to activate focused controls, **R** to retry, and **Escape** to leave a run or close a menu. Background music starts on load where autoplay is allowed, or after the first interaction if the browser blocks it. The speaker button controls music and effects together. Settings also offer separate controls and a reduced-motion toggle. Finish a run to unlock Chaos Mode.

The game stores personal bests, recent runs, and badges in the current browser. The percentages displayed during a run are fictional and part of the game. Share a score as text or a PNG. The share dialog can copy a category link or a challenge link with a score to beat. Both links skip category selection when the recipient starts. A friend who beats the target gets a victory scorecard and a dedicated sound.

## Questions

The typed question bank lives in `src/data/questions.ts`. Append a row to a category with a difficulty, a trick type, a prompt, pipe-separated choices with the correct choice first, an explanation, and optionally a visual key and a hint. The game distributes correct choices across positions, shuffles distractors, and draws from the bank without repeats until it has exhausted the pool. The Chaos selection draws from the same banks.

## GitHub Pages

In the repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source. The included workflow builds and publishes `dist` on pushes to `main` and can also be run manually. The browser-local scores work without a database or production secrets.

## Live scoreboard on Vercel

Connect a PostgreSQL database to the Vercel project and expose its pooled connection string to the server as `DATABASE_URL` or `POSTGRES_URL`. Deploy the project with that environment variable. The scoreboard API creates the `second_guess_scores_v2`, `second_guess_presence`, and `second_guess_profiles` tables and their indexes on first use. The database role needs permission to create them. Scores from before the global leaderboard reset are retained in `second_guess_scores`. Only the current table is used for rankings.

The shared board refreshes approximately every six seconds and records each browser’s best score per category. Your live rank compares the current run with the other players’ best scores. Players enter a public display name before their first run and can choose an optional designation. Both can be edited under Settings → Player profile. Older entries display an automatically assigned name until the player sets a profile. Scoring takes place in the browser, so shared scores are suitable for casual play. When the API is unavailable, the in-game scoreboard switches to personal scores stored in the current browser.

The home screen and leaderboard show the total number of browsers actively in a run across all categories. The game sends a heartbeat every 15 seconds while a run is visible. A browser drops out of the count 45 seconds after its last heartbeat. The indicator appears when the live count is available.

### Optional player accounts

In the Second Guess Supabase project, enable Google and Email providers, enable Confirm Email, and use `{{ .Token }}` in the Confirm signup email template. Disable anonymous sign-ins and other providers. Set the site URL and allowed redirect URL to the game origin. Configure Google's OAuth client with the callback URL shown by Supabase. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel and redeploy. The scoreboard API also reads these two public settings at runtime. Registered scores use the verified account identity across browsers. Guest scores remain tied to the original browser.
