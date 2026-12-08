# SECOND GUESS design

SECOND GUESS is a dark, timed design quiz. Players choose a category, answer until their first mistake or timeout, then get an explanation and a chance to retry. The game’s visual identity pairs a near-black canvas with a yellow primary action, large type, and a distinct accent for each category.

## Start here

| I’m working on | Reference |
| --- | --- |
| Colors, type, spacing, layout, or motion | [Design system foundations](docs/design-system/README.md) |
| Buttons, question states, results, or dialogs | [Component reference](docs/design-system/components.md) |
| Color or type values for a design tool or prototype | [Token reference in JSON](docs/design-system/tokens.json) |
| Screen hierarchy, responsive behavior, or accessibility | [Design guide](docs/design-guide/README.md) |
| Questions, answer explanations, or UI copy | [Content guide](docs/design-guide/content.md) |

## Design priorities

1. **Keep the next action obvious.** Start with one primary action on the home screen, then give the question and answers the most visual weight during play.
2. **Use color to orient the player.** Yellow signals primary actions and the countdown. Category accents identify the topic. Answer states pair color with an icon and a clear explanation.
3. **Make results worth reading.** Lead with the score and retry action, then show the submitted answer, correct answer, and reason.
4. **Design for the smallest screen.** Preserve reading space, large answer targets, and access to back, scoreboard, and sound controls at 320 px.
5. **Use motion as feedback.** Mark transitions, answers, and records. Keep the original scale-and-fade countdown on the game canvas and honor reduced-motion settings.

## Sources of truth

[Global styles](src/styles.css) define the active UI values. [Category data](src/data/categories.ts) owns category names and accents. [Motion helpers](src/lib/motion.ts) and the individual components specify animation, while [game state](src/store/game.ts) and [game effects](src/hooks/useGameEffects.ts) define the play rules and timing. Update the relevant reference when these files change.

[Play the current build](https://playsecondguess.vercel.app/)
