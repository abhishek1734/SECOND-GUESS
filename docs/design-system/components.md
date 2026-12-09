# Component reference

## Actions and navigation

| Component | Use and states | Implementation |
| --- | --- | --- |
| Primary button | Use the yellow pill for the main action. The title screen uses **Prove it**. Results use **Retry**. Render readable dark text on the fill and retain a visible focus indicator. | [Shared button styles](../../src/styles.css), [home](../../src/components/Landing.tsx), [results](../../src/features/game/Results.tsx) |
| Secondary button | Use a neutral panel and thin border for actions such as **Share score** and **Change category**. Keep openers and dismiss actions clearly labeled. | [Shared button styles](../../src/styles.css), [results](../../src/features/game/Results.tsx) |
| Icon button | Use a 44 px target for frequent icon-only actions. Give back, sound, scoreboard, and close controls accessible names. The speaker has a pressed state when both audio types are muted. | [Quiz controls](../../src/features/game/Play.tsx), [sound toggle](../../src/components/SoundToggle.tsx), [dialog](../../src/components/Dialog.tsx) |
| Category card | Use one filled surface with an illustration tile, category name, and a secondary line. Replace difficulty with the target on a matching challenge card. Keep locked Chaos Mode visible with a lock and an unlock instruction. | [Category picker](../../src/components/Landing.tsx), [category icons](../../src/components/Art.tsx) |
| Settings switch | Use a full-width row at least 52 px high. Keep the label beside its icon and place the switch at the trailing edge. Expose the on/off state through `aria-checked`. | [Settings](../../src/components/Sheets.tsx) |

## Quiz components

| Component | Design behavior | Implementation |
| --- | --- | --- |
| Countdown | Center the category, large digits, and timer instructions. Show `3 → 2 → 1 → GO` directly on the canvas. Keep the original scale-and-fade animation and let the live region announce the current value. | [Countdown](../../src/features/game/Play.tsx), [countdown timing](../../src/hooks/useGameEffects.ts) |
| Score and timer | Group points and a nonzero streak in the mobile status row. Put the remaining seconds at the trailing edge and the meter across the full width below. On desktop, the seconds sit alongside the meter. Keep numeric seconds visible as the meter changes color. | [Gameplay header](../../src/features/game/Play.tsx) |
| Answer option | Use a borderless panel, a numbered key, and wrapping text. On mouse hover, raise the fill. On selection, show a check or cross with state color and disable input during feedback. The answer number always follows the currently displayed order. | [Answer list](../../src/features/game/Play.tsx) |
| Visual exercise | Place the visual between the prompt and options. Use 18 px sample text on desktop and 16 px on mobile at the default browser font size. Keep A/B samples side by side and give their labels, focus rings, diagrams, and controls enough space to read. Reuse the visual as a read-only example in the results explanation. | [Question visuals](../../src/features/game/QuestionVisual.tsx), [results](../../src/features/game/Results.tsx) |
| Hint and confirmation | Place the hint below the answers and show its streak cost. When the confirmation dialog appears, keep the current answer and alternatives clear. If the confirmation times out, the current answer stands. | [Quiz controls](../../src/features/game/Play.tsx), [game effects](../../src/hooks/useGameEffects.ts) |

## Results, rankings, and overlays

| Component | Design behavior | Implementation |
| --- | --- | --- |
| Result summary | Start with the outcome and large score. Place record badges beside the score and actions below. Use **Time’s up.** or **Second-guessed.** to orient the player. | [Results](../../src/features/game/Results.tsx) |
| Explanation and stats | Use **You said** and **Answer** alongside the cross and check, then explain the design principle. Keep the four stats below the explanation. Use two columns on small screens. | [Results](../../src/features/game/Results.tsx) |
| Scoreboard trigger | Show the player’s place to the left of the trophy when available. Use the trophy alone for an unranked mobile run and retain an accessible label. | [Scoreboard trigger](../../src/features/game/Scoreboard.tsx), [app header](../../src/main.tsx) |
| Leaderboard | Separate **Your runs** and **Global scores**. Filter by category and show place, player or run, and right-aligned score. Highlight the player’s row where available. Provide a readable loading, empty, or unavailable state. | [Leaderboard](../../src/components/Sheets.tsx) |
| Live-player indicator | Pair a yellow dot with the count and the singular or plural label. Display 0 when the service reports 0. Hide the indicator when data is unavailable. | [Presence indicator](../../src/components/LivePlayers.tsx), [polling hook](../../src/hooks/useLivePlayers.ts) |
| Share card | Use a full-width tile with brand yellow for the score and its outline in the preview and PNG. Place the correct-answer count and best streak in two tiles below. Use the same secondary button style for LinkedIn, X, Copy score, and Save image. | [Share dialog](../../src/components/Sheets.tsx), [PNG export](../../src/lib/share.ts) |
| Dialog | Use the shared Radix dialog with a title, close button, keyboard focus management, and a scrollable panel. Keep the dialog responsive and return focus to its opener when possible. | [Dialog](../../src/components/Dialog.tsx) |

[Foundations](README.md) · [Design guide](../design-guide/README.md)
