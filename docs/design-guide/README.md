# SECOND GUESS design guide

Use this guide when changing a screen or adding an interaction. For values and component states, see the [design system](../design-system/README.md).

## Screen hierarchy

1. **Home.** Keep the wordmark, scoreboard, speaker, and settings in the top bar. Make “Think you're a good designer?” the headline and **Prove it** the primary action. Place the live count next to the eyebrow when it is available, with the personal best below the action.
2. **Categories.** Keep the picker focused on the category cards. Use the caption line for difficulty or the Chaos Mode unlock requirement. Category and challenge links show a category-specific Play button on the landing screen and go straight to the countdown when pressed.
3. **Countdown.** Keep the category label above the yellow digits and “Pick an answer before the timer runs out.” below. Use a transparent countdown area and the original scale-and-fade motion. The timer sequence advances every 800 ms and starts the first question after roughly 2.65 seconds.
4. **Gameplay.** Put navigation and utilities above the timer, then show question number and tier, prompt, any required visual, and answers. Keep back, scoreboard, and sound accessible on mobile through icons. Show points and remaining time clearly. Bring the streak into the mobile header after the first correct answer.
5. **Results.** Make retry the primary action. Retry starts another run in the same category immediately and retains any challenge target. A score strictly above the target earns a victory scorecard and a distinct sound. Show the explanation and correct answer before the performance stats. Distinguish an unanswered question from a submitted wrong answer. On mobile, put retry on its own row above the secondary actions.
6. **Leaderboard and settings.** Open them in dialogs. Label global scores separately from browser-local history. Keep the live count separate from the number of scores on a category board.

[Landing and picker](../../src/components/Landing.tsx) · [Gameplay](../../src/features/game/Play.tsx) · [Results](../../src/features/game/Results.tsx) · [Dialogs](../../src/components/Sheets.tsx)

## Responsive behavior

| Condition | Expected layout |
| --- | --- |
| Up to 460 px | Leaderboard view buttons and category filter stack |
| Up to 540 px | Smaller top bar, compact vertical category cards, two-column result stats, and full-width retry |
| Up to 640 px | Full-width play area with side padding, icon-led quiz header, and one column of answer buttons |
| Coarse pointer in landscape, up to 520 px tall | Use the compact quiz header and restore two answer columns |
| Touch tablet in landscape | Place the prompt and visual on the left, with stacked answers and the hint on the right |
| Up to 720 px | Two-column category picker |
| Wider desktop | Center the layout, use three category columns and two answer columns, and limit line length |

When changing layout, check a narrow portrait phone at 320 px, a typical phone around 390 px, short landscape, and desktop. Try the longest category name, a longer visual question, and an answer that wraps to a second line.

## Accessibility and interaction checks

- Verify the flow using a keyboard. **Enter** and **Space** activate focused controls, **1–4** choose a displayed answer, **R** retries from results, and **Escape** closes dialogs or backs out where available.
- Keep a visible focus style on interactive controls. Move focus to the relevant heading when changing screens or questions, and restore focus when a dialog closes.
- Give icon-only controls text equivalents. Announce countdown and answer feedback without exposing decorative duplicates to assistive technology.
- Pair correct and wrong colors with check and cross icons and answer text. Pair the timer bar with numeric seconds. Check foreground and background contrast when adding colors or changing a surface.
- Try reduced motion through both the system preference and the in-game setting. Verify that the countdown, answer outcomes, and record badge still communicate their states.
- Check the audio controls separately. The speaker mutes or enables both types of audio. Music can begin after browser interaction when autoplay is blocked.
- Check the leaderboard offline or with global scores unavailable. Local history should remain useful. For presence, compare the home screen or leaderboard in one browser with active rounds in other browser sessions. The count tracks browsers with recent activity in a visible run, and the display refreshes about every 15 seconds.

## Review a design change

- Run `npm run dev` and review the affected screens in a browser. Check a fresh profile and one with a saved run when updating progress or results.
- Run `npm run build` when runtime code changes. Check the deployed site once the change ships.
- Update the [component reference](../design-system/components.md) and [token snapshot](../design-system/tokens.json) when the implementation changes. Add screenshots to the review when layout changes affect more than one screen size.

[Content guide](content.md) · [Design index](../../DESIGN.md)
