# Design system foundations

The interface uses a dark theme with yellow actions, category-specific accents, and three type roles. This reference documents the shipped UI. [CSS is the implementation source](../../src/styles.css). [The JSON reference](tokens.json) is a portable snapshot of the core color, type, and interaction values.

## Color

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Canvas | `--bg` | `#0B0C13` | Page background and default text on bright actions |
| Panel | `--panel` | `#151620` | Cards, answers, and dialogs |
| Recessed surface | `--well` | `#101119` | Inputs, visual exercises, and segmented controls |
| Raised surface | `--raised` | `#232431` | Answer keys, the timer track, and hover surfaces |
| Border | `--line` | `#3A3B4C` | Panels, controls, and rules |
| Subtle border | `--line-faint` | `#292A37` | Quiet dividers |
| Primary text | `--text` | `#F7F7F4` | Prompts, answers, and final scores |
| Secondary text | `--muted` | `#C9C8D2` | Supporting text and secondary controls |
| Tertiary text | `--subtle` | `#A6A5B4` | Low-emphasis notes and separators |
| Brand yellow | `--yellow` | `#F6DF33` | Primary actions, countdown, default focus, and timer fill |
| Accent hover | `--accent-hover` | `#FFF273` | Primary button hover |
| Accent wash | `--accent-wash` | `#2F2C1C` | Highlighted leaderboard rows and hover surfaces |
| Correct | `--ok` | `#A8DFA1` | Correct answer and positive feedback |
| Incorrect | `--red` | `#FFA4A5` | Incorrect answer and answer review |
| Amber | `--amber` | `#F3CA81` | Available warm accent |
| Ivory | `--ivory` | `#F4F2E9` | Record celebration detail |

`--accent-ink` and `--accent-fill` default to brand yellow. `--button-ink` defaults to the canvas color. During a run, `--active-ink` takes the category color from `--accent`. Use category color for identity, including the category label and the subtle gradient on the run screens. The quiz timer currently uses `#FFC078` at its warning threshold and `#FF8590` for urgency.

| Category | Accent | Difficulty label |
| --- | --- | --- |
| Color Theory | `#FF9A73` | Medium |
| Design Principles | `#A5BE71` | Easy |
| UX Psychology | `#C2A8FF` | Hard |
| UX Design | `#76D0CB` | Medium |
| UI Design | `#91B7FF` | Medium |
| Animation & Motion | `#F3A1CB` | Hard |
| Chaos Mode | `#F6DF33` | Brutal |

[Category definitions](../../src/data/categories.ts)

## Typography

| Role | Family | Where to use it |
| --- | --- | --- |
| Display | Space Grotesk Variable | Wordmark, headlines, question prompts, countdown, and big scores |
| Interface | Inter Variable | Body copy, answers, labels, button text, and dialog descriptions |
| Monospace | System monospace, with SFMono-Regular and Consolas fallbacks | Question numbers, rank, timer, difficulty labels, and keyboard keys |

| Element | Current type treatment |
| --- | --- |
| Home headline | 750 weight, 42–106 px in the base rule, 32–54 px at widths up to 540 px, and 32–48 px in short touch-device landscape |
| Question prompt | 700 weight and 1.15 line height, 25–43 px in the base rule, 28–42 px in mobile portrait |
| Answer text | 550 weight and 1.37 line height, 14 px base and 16 px on mobile |
| Countdown | 700 weight and 71–119 px with tabular numerals |
| Final score | 700 weight and 66–107 px with tabular numerals |

Treat these sizes as ranges from the current responsive styles. Let long prompts and answer options wrap. Use sentence case for actions and body copy. Reserve uppercase for short labels, including categories, tiers, and badges.

## Layout, shape, and interaction

| Element | Current values |
| --- | --- |
| General content | Max width 1,120 px with responsive side gutters |
| Category picker | Max width 880 px, 12 px base grid gap, and 14 px card radius |
| Gameplay | Max width 776 px on desktop. Mobile uses the available width with 12–24 px horizontal padding |
| Countdown and results | Use the 720 px game content width with responsive gutters |
| Answer button | 10 px radius, 62 px minimum height in the base layout, 64 px minimum on mobile |
| Standard and icon buttons | 44 px minimum target in shared button styles. Main quiz controls retain that minimum on mobile |
| Dialog | 480 px maximum width, 22 px radius, and a viewport-limited scroll area. Leaderboard uses a 560 px maximum width |
| Keyboard focus | 2 px accent outline with a 4 px offset on interactive controls |

Keep space between the prompt and its answer list. Use borders around surfaces that need separation, such as dialogs and the results explanation. The active question and countdown sit directly on the canvas.

## Motion and sound

- Use the shared Framer Motion entry curve `[0.22, 1, 0.36, 1]` and exit curve `[0.4, 0, 1, 1]`. The shared spring uses stiffness `350` and damping `28`. [Motion helpers](../../src/lib/motion.ts)
- In the countdown, each character scales from `0.65` to `1` as it fades in and grows to `1.18` as it fades out. Each transition takes 210 ms. Keep the background transparent. With reduced motion, the digits fade at a fixed scale.
- When the next question arrives, reveal the question label, prompt, visual when present, and answers in that order. Stagger the answers by 30 ms. Keep the timer and score in place and skip the entrance motion with reduced motion enabled.
- Use a brief answer-state cue. The result screen displays a badge for a personal record and adds a score roll and burst when motion is enabled.
- Respect the operating system preference and the in-game **Reduce motion** setting. Keep result text and state icons readable regardless of motion.
- The speaker button controls music and sound effects together. Settings provide separate controls. Keep audio cues supplementary to the visible and announced state.

[Component reference](components.md) · [Design guide](../design-guide/README.md)
